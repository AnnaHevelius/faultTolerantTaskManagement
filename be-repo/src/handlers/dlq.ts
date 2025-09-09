import type { SQSBatchResponse, SQSHandler, SQSRecord } from 'aws-lambda';
import { SNSClient, PublishCommand } from '@aws-sdk/client-sns';

const sns = new SNSClient({});
const ALERTS_TOPIC_ARN = process.env.ALERTS_TOPIC_ARN || ''; // optional

export const handler: SQSHandler = async (event): Promise<SQSBatchResponse> => {
    const failures: Array<{ itemIdentifier: string }> = [];

    for (const record of event.Records) {
        try {
            const item = parseRecord(record);
            console.error(
                JSON.stringify({
                    level: 'error',
                    msg: 'Task moved to DLQ',
                    taskId: item.taskId ?? null,
                    originalQueueArn: item.originalQueueArn ?? record.eventSourceARN,
                    messageId: record.messageId,
                    receiveCount: record.attributes?.ApproximateReceiveCount,
                    sentTimestamp: record.attributes?.SentTimestamp,
                    bodySample: truncate(record.body, 2000),
                }),
            );

            if (ALERTS_TOPIC_ARN) {
                await sns.send(
                    new PublishCommand({
                        TopicArn: ALERTS_TOPIC_ARN,
                        Subject: 'DLQ alert: task failed permanently',
                        Message: buildAlertMessage(record, item),
                    }),
                );
            }

        } catch (err) {
            failures.push({ itemIdentifier: record.messageId });
            console.warn(
                JSON.stringify({
                    level: 'warn',
                    msg: 'DLQ handler failed; message will remain in DLQ for retry',
                    messageId: record.messageId,
                    error: String(err),
                }),
            );
        }
    }

    return { batchItemFailures: failures };
};

// ---- helpers ----

type DlqItem = {
    taskId?: string;
    payload?: any;
    originalQueueArn?: string;
    originalMessageId?: string;
    lastError?: string;
};

function parseRecord(record: SQSRecord): DlqItem {
    try {
        const body = JSON.parse(record.body);
        if (body && typeof body === 'object') {
            return {
                taskId: body.taskId ?? body?.message?.taskId,
                payload: body.payload ?? body?.message?.payload,
                originalQueueArn: body.originalQueueArn ?? body?.messageAttributes?.originalQueueArn,
                originalMessageId: body.originalMessageId,
                lastError: body.lastError,
            };
        }
    } catch {
        // Body wasn't JSON; fall through with an empty object
    }
    return {};
}

function buildAlertMessage(record: SQSRecord, item: DlqItem): string {
    const lines = [
        `A message was moved to the DLQ.`,
        ``,
        `MessageId: ${record.messageId}`,
        `TaskId: ${item.taskId ?? '-'}`,
        `OriginalQueueArn: ${item.originalQueueArn ?? record.eventSourceARN}`,
        `ApproximateReceiveCount: ${record.attributes?.ApproximateReceiveCount}`,
        `SentTimestamp: ${record.attributes?.SentTimestamp}`,
        item.lastError ? `LastError: ${item.lastError}` : undefined,
        ``,
        `Body:`,
        truncate(record.body, 4000),
    ].filter(Boolean) as string[];
    return lines.join('\n');
}

function truncate(s: string, max: number) {
    if (!s) return '';
    return s.length > max ? s.slice(0, max) + '…(truncated)' : s;
}