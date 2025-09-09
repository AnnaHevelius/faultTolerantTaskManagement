import type { SQSBatchResponse, SQSHandler, SQSRecord } from 'aws-lambda';
import { SQSClient, ChangeMessageVisibilityCommand } from '@aws-sdk/client-sqs';

import { DynamoDBClient } from "@aws-sdk/client-dynamodb";
import { UpdateCommand } from "@aws-sdk/lib-dynamodb";

/**
 * Message shape (sent by submitTask to SQS)
 * {
 *   "taskId": "uuid",
 *   "payload": { "answer": "..." , "simulate"?: "retry" | "permanent" }
 * }
 */

// ---------- config (via env) ----------
const sqs = new SQSClient({});
const FAIL_RATE = Number(process.env.FAIL_RATE ?? '0'); // e.g., "0.3" for 30% random retryable failures
const BACKOFF_BASE_SEC = Number(process.env.BACKOFF_BASE_SEC ?? '5'); // base delay
const BACKOFF_MAX_SEC = Number(process.env.BACKOFF_MAX_SEC ?? '900'); // cap delay (15 min)
const BACKOFF_JITTER = String(process.env.BACKOFF_JITTER ?? 'full'); // 'none' | 'full'


const dynamo = new DynamoDBClient({});
const TABLE_NAME = process.env.TASKS_TABLE!;

// ---------- errors ----------
class RetryableError extends Error {}

// ---------- handler ----------
export const handler: SQSHandler = async (event): Promise<SQSBatchResponse> => {
    const failures: Array<{ itemIdentifier: string }> = [];

    for (const record of event.Records) {
        const msg = parseRecord(record);
        try {
            // --- error injection (for testing) ---
            const mode = String(msg.payload?.simulate ?? '');
            if (mode === 'retry') {
                await backoff(record); // apply attempt-aware delay before retry
                throw new RetryableError('Simulated retryable error');
            }
            if (FAIL_RATE > 0 && Math.random() < FAIL_RATE) {
                await backoff(record);
                throw new RetryableError('Random retryable error');
            }

            const answer = String(msg.payload?.answer ?? '').trim();
            const score = answer.length; // trivial example
            console.log(
                JSON.stringify({
                    level: 'info',
                    msg: 'Processed task',
                    taskId: msg.taskId,
                    score,
                    receiveCount: record.attributes?.ApproximateReceiveCount,
                    messageId: record.messageId,
                }),
            );

            // If you persist results (DynamoDB/RDS), do it here.

            // Success path: do nothing (message will be deleted automatically)

        } catch (err) {
            await incrementRetries(msg.taskId)
            // Retryable → keep the message by listing it in batchItemFailures
            // We already called backoff() above for simulated errors.
            // If the error happened after real work (e.g., network), we can backoff here:
            if (!(err instanceof RetryableError)) {
                // Only apply backoff if we haven't already (simulated errors call it before throwing)
                try {
                    await backoff(record);
                } catch (be) {
                    console.warn(
                        JSON.stringify({
                            level: 'warn',
                            msg: 'Backoff change-visibility failed; proceeding to retry anyway',
                            messageId: record.messageId,
                            error: String(be),
                        }),
                    );
                }
            }
            failures.push({ itemIdentifier: record.messageId });
            console.warn(
                JSON.stringify({
                    level: 'warn',
                    msg: 'Retryable error, will be retried by SQS',
                    messageId: record.messageId,
                    error: String(err),
                }),
            );
        }
    }

    // Only records listed here are retried; others are deleted.
    return { batchItemFailures: failures };
};

// ---------- helpers ----------

function parseRecord(record: SQSRecord): { taskId: string; payload: any; mode: string; answer: string } {
    let body: any;
    try {
        body = JSON.parse(record.body);
    } catch (e) {
        const err = new RetryableError('Invalid JSON body');
        (err as any).cause = e;
        throw err;
    }
    if (!body?.taskId || typeof body.taskId !== 'string') {
        throw new RetryableError('Missing or invalid taskId');
    }
    return body;
}


/**
 * Exponential backoff with optional jitter.
 * Uses ChangeMessageVisibility to delay the next delivery based on ApproximateReceiveCount.
 */
async function backoff(record: SQSRecord): Promise<void> {
    const attempt = clampInt(
        parseInt(record.attributes?.ApproximateReceiveCount ?? '1', 10),
        1,
        1000,
    ); // 1,2,3...
    const ideal = Math.min(BACKOFF_BASE_SEC * 2 ** (attempt - 1), BACKOFF_MAX_SEC);
    const delay =
        BACKOFF_JITTER === 'none' ? ideal : // no jitter
            Math.floor(Math.random() * ideal);  // "full" jitter

    const queueUrl = getQueueUrlFromArn(record.eventSourceARN);

    if (!queueUrl) {
        // Fallback: allow retry without backoff if we couldn't compute URL
        console.warn(
            JSON.stringify({
                level: 'warn',
                msg: 'Could not derive QueueUrl from ARN; skipping backoff',
                arn: record.eventSourceARN,
            }),
        );
        return;
    }

    await sqs.send(
        new ChangeMessageVisibilityCommand({
            QueueUrl: queueUrl,
            ReceiptHandle: record.receiptHandle,
            VisibilityTimeout: delay,
        }),
    );

    console.log(
        JSON.stringify({
            level: 'info',
            msg: 'Applied backoff',
            messageId: record.messageId,
            attempt,
            delaySec: delay,
        }),
    );
}

function clampInt(n: number, min: number, max: number): number {
    return Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));
}

/**
 * Build Queue URL from eventSourceARN so we don't need QUEUE_URL in env.
 * ARN:  arn:aws:sqs:<region>:<accountId>:<queueName>
 * URL: https://sqs.<region>.amazonaws.com/<accountId>/<queueName>
 */
function getQueueUrlFromArn(arn?: string): string | null {
    if (!arn) return null;
    // arn:partition:service:region:account-id:resource
    const parts = arn.split(':');
    if (parts.length < 6) return null;
    const region = parts[3];
    const accountId = parts[4];
    const queueName = parts.slice(5).join(':'); // just in case name contains ':'
    // Gov/China partitions would need different domains; adjust if you deploy there.
    return `https://sqs.${region}.amazonaws.com/${accountId}/${queueName}`;
}
export async function incrementRetries(taskId: string) {
    const cmd = new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { taskId },
        UpdateExpression: "SET retries = if_not_exists(retries, :zero) + :inc",
        ExpressionAttributeValues: {
            ":zero": 0,
            ":inc": 1,
        },
        ReturnValues: "UPDATED_NEW",
    });

    return await dynamo.send(cmd);
}