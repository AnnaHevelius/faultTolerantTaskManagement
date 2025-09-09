"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// src/handlers/processTask.ts
var processTask_exports = {};
__export(processTask_exports, {
  handler: () => handler,
  incrementRetries: () => incrementRetries
});
module.exports = __toCommonJS(processTask_exports);
var import_client_sqs = require("@aws-sdk/client-sqs");
var import_client_dynamodb = require("@aws-sdk/client-dynamodb");
var import_lib_dynamodb = require("@aws-sdk/lib-dynamodb");
var sqs = new import_client_sqs.SQSClient({});
var FAIL_RATE = Number(process.env.FAIL_RATE ?? "0");
var BACKOFF_BASE_SEC = Number(process.env.BACKOFF_BASE_SEC ?? "5");
var BACKOFF_MAX_SEC = Number(process.env.BACKOFF_MAX_SEC ?? "900");
var BACKOFF_JITTER = String(process.env.BACKOFF_JITTER ?? "full");
var dynamo = new import_client_dynamodb.DynamoDBClient({});
var TABLE_NAME = process.env.TASKS_TABLE;
var RetryableError = class extends Error {
};
var handler = async (event) => {
  const failures = [];
  for (const record of event.Records) {
    const msg = parseRecord(record);
    try {
      const mode = String(msg.payload?.simulate ?? "");
      if (mode === "retry") {
        await backoff(record);
        throw new RetryableError("Simulated retryable error");
      }
      if (FAIL_RATE > 0 && Math.random() < FAIL_RATE) {
        await backoff(record);
        throw new RetryableError("Random retryable error");
      }
      const answer = String(msg.payload?.answer ?? "").trim();
      const score = answer.length;
      console.log(
        JSON.stringify({
          level: "info",
          msg: "Processed task",
          taskId: msg.taskId,
          score,
          receiveCount: record.attributes?.ApproximateReceiveCount,
          messageId: record.messageId
        })
      );
    } catch (err) {
      await incrementRetries(msg.taskId);
      if (!(err instanceof RetryableError)) {
        try {
          await backoff(record);
        } catch (be) {
          console.warn(
            JSON.stringify({
              level: "warn",
              msg: "Backoff change-visibility failed; proceeding to retry anyway",
              messageId: record.messageId,
              error: String(be)
            })
          );
        }
      }
      failures.push({ itemIdentifier: record.messageId });
      console.warn(
        JSON.stringify({
          level: "warn",
          msg: "Retryable error, will be retried by SQS",
          messageId: record.messageId,
          error: String(err)
        })
      );
    }
  }
  return { batchItemFailures: failures };
};
function parseRecord(record) {
  let body;
  try {
    body = JSON.parse(record.body);
  } catch (e) {
    const err = new RetryableError("Invalid JSON body");
    err.cause = e;
    throw err;
  }
  if (!body?.taskId || typeof body.taskId !== "string") {
    throw new RetryableError("Missing or invalid taskId");
  }
  return body;
}
async function backoff(record) {
  const attempt = clampInt(
    parseInt(record.attributes?.ApproximateReceiveCount ?? "1", 10),
    1,
    1e3
  );
  const ideal = Math.min(BACKOFF_BASE_SEC * 2 ** (attempt - 1), BACKOFF_MAX_SEC);
  const delay = BACKOFF_JITTER === "none" ? ideal : (
    // no jitter
    Math.floor(Math.random() * ideal)
  );
  const queueUrl = getQueueUrlFromArn(record.eventSourceARN);
  if (!queueUrl) {
    console.warn(
      JSON.stringify({
        level: "warn",
        msg: "Could not derive QueueUrl from ARN; skipping backoff",
        arn: record.eventSourceARN
      })
    );
    return;
  }
  await sqs.send(
    new import_client_sqs.ChangeMessageVisibilityCommand({
      QueueUrl: queueUrl,
      ReceiptHandle: record.receiptHandle,
      VisibilityTimeout: delay
    })
  );
  console.log(
    JSON.stringify({
      level: "info",
      msg: "Applied backoff",
      messageId: record.messageId,
      attempt,
      delaySec: delay
    })
  );
}
function clampInt(n, min, max) {
  return Math.max(min, Math.min(max, Number.isFinite(n) ? n : min));
}
function getQueueUrlFromArn(arn) {
  if (!arn) return null;
  const parts = arn.split(":");
  if (parts.length < 6) return null;
  const region = parts[3];
  const accountId = parts[4];
  const queueName = parts.slice(5).join(":");
  return `https://sqs.${region}.amazonaws.com/${accountId}/${queueName}`;
}
async function incrementRetries(taskId) {
  const cmd = new import_lib_dynamodb.UpdateCommand({
    TableName: TABLE_NAME,
    Key: { taskId },
    UpdateExpression: "SET retries = if_not_exists(retries, :zero) + :inc",
    ExpressionAttributeValues: {
      ":zero": 0,
      ":inc": 1
    },
    ReturnValues: "UPDATED_NEW"
  });
  return await dynamo.send(cmd);
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  handler,
  incrementRetries
});
//# sourceMappingURL=processTask.js.map
