import { randomUUID } from "crypto";
import { DynamoDBClient, PutItemCommand } from "@aws-sdk/client-dynamodb";
import { SQSClient, SendMessageCommand } from "@aws-sdk/client-sqs";

const ddb = new DynamoDBClient({});
const sqs = new SQSClient({});

// CORS headers for API Gateway
const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};

export const handler = async (event: any) => {
    try {
        // Parse body safely
        const body = typeof event.body === "string" ? JSON.parse(event.body) : event.body || {};
        const answer: string = body.answer;
        const taskId: string = body.taskId;
        const mode: string = body.mode ?? '';

        if (!answer) {
            return {
                statusCode: 400,
                headers: cors,
                body: JSON.stringify({ message: "answer is required" }),
            };
        }

        const table = process.env.TASKS_TABLE!;
        const queueUrl = process.env.QUEUE_URL!;

        console.log('1111111', answer, taskId, mode);
        // Save task to DynamoDB
        await ddb.send(
            new PutItemCommand({
                TableName: table,
                Item: {
                    taskId: { S: taskId },
                    answer: { S: answer },
                    status: { S: "Pending" },
                    retries: { N: "0" },
                    mode: {S: mode},
                },
            })
        );

        console.log('1111111')
        // Send task to SQS for async processing
        await sqs.send(
            new SendMessageCommand({
                QueueUrl: queueUrl,
                MessageBody: JSON.stringify({ taskId, answer,mode }),
            })
        );

        // Return success response
        return {
            statusCode: 201,
            headers: cors,
            body: JSON.stringify({ taskId }),
        };
    } catch (err: any) {
        console.error("submitTask error", err);
        return {
            statusCode: 500,
            headers: cors,
            body: JSON.stringify({ message: "Internal server error", detail: err?.message }),
        };
    }
};