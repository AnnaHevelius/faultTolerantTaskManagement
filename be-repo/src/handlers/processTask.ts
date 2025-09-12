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
const QUEUE_URL = String(process.env.QUEUE_URL ?? 'full'); // 'none' | 'full'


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
            const randomNumber = Math.random();

            if (FAIL_RATE > 0 && randomNumber < FAIL_RATE) {
                await backoff(record);
                throw new RetryableError('Random retryable error');
            }
            const answer = String(msg.payload?.answer ?? '').trim();
            const score = answer.length; // trivial example
            await updateToProcessed(msg.taskId);
        } catch (err) {
            const attempt = getAttemptNumber(record);
            await incrementRetries(msg.taskId);
            if(attempt >= 2) {
                await updateToFailed(msg.taskId);
            }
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

    return { batchItemFailures: failures };
};

// ---------- helpers ----------

function parseRecord(record: SQSRecord): { taskId: string; payload: any; answer: string } {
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
    const attempt = getAttemptNumber(record);
    const ideal = Math.min(BACKOFF_BASE_SEC * 2 ** (attempt - 1), BACKOFF_MAX_SEC);
    const delay =
        BACKOFF_JITTER === 'none' ? ideal : // no jitter
            Math.floor(Math.random() * ideal);  // "full" jitter

    const queueUrl = QUEUE_URL;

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

function getAttemptNumber(record: SQSRecord) {
    return clampInt(
        parseInt(record.attributes?.ApproximateReceiveCount ?? '1', 10),
        1,
        1000,
    );
}

 async function incrementRetries(taskId: string) {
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

async function updateToProcessed(taskId: string) {
    const cmd = new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { taskId },
        UpdateExpression: "SET #status = :processed",
        ExpressionAttributeNames: {
            "#status": "status",
        },
        ExpressionAttributeValues: {
            ":processed": "Processed",
        },
        ReturnValues: "UPDATED_NEW",
    });
    return await dynamo.send(cmd);
}

async function updateToFailed(taskId: string) {
    const cmd = new UpdateCommand({
        TableName: TABLE_NAME,
        Key: { taskId },
        UpdateExpression: "SET #status = :failed, #errorMessage = :msg",
        ExpressionAttributeNames: {
            "#status": "status",
            "#errorMessage": "errorMessage",
        },
        ExpressionAttributeValues: {
            ":failed": "Failed",
            ":msg": "Task processing failed.",
        },
        ReturnValues: "UPDATED_NEW",
    });
    return await dynamo.send(cmd);
}
