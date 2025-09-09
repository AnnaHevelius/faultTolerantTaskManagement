import { DynamoDBClient, ScanCommand, AttributeValue } from "@aws-sdk/client-dynamodb";
import { unmarshall } from "@aws-sdk/util-dynamodb";

const ddb = new DynamoDBClient({});
const cors = {
    "Access-Control-Allow-Origin": "*",
    "Access-Control-Allow-Headers": "Content-Type,Authorization",
    "Access-Control-Allow-Methods": "GET,POST,OPTIONS",
};

export const handler = async () => {
    try {
        const table = process.env.TASKS_TABLE!;
        const result = await ddb.send(new ScanCommand({ TableName: table }));
        const items = (result.Items ?? []).map((item) =>
            unmarshall(item as Record<string, AttributeValue>)
        );

        return {
            statusCode: 200,
            headers: cors,
            body: JSON.stringify(items),
        };
    } catch (err: any) {
        console.error("getTasks error", err);
        return {
            statusCode: 500,
            headers: cors,
            body: JSON.stringify({ message: "Internal server error", detail: err?.message }),
        };
    }
};
