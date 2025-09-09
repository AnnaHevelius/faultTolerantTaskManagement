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

// src/handlers/dlq.ts
var dlq_exports = {};
__export(dlq_exports, {
  handler: () => handler
});
module.exports = __toCommonJS(dlq_exports);
var import_client_sns = require("@aws-sdk/client-sns");
var sns = new import_client_sns.SNSClient({});
var ALERTS_TOPIC_ARN = process.env.ALERTS_TOPIC_ARN || "";
var handler = async (event) => {
  const failures = [];
  for (const record of event.Records) {
    try {
      const item = parseRecord(record);
      console.error(
        JSON.stringify({
          level: "error",
          msg: "Task moved to DLQ",
          taskId: item.taskId ?? null,
          originalQueueArn: item.originalQueueArn ?? record.eventSourceARN,
          messageId: record.messageId,
          receiveCount: record.attributes?.ApproximateReceiveCount,
          sentTimestamp: record.attributes?.SentTimestamp,
          bodySample: truncate(record.body, 2e3)
        })
      );
      if (ALERTS_TOPIC_ARN) {
        await sns.send(
          new import_client_sns.PublishCommand({
            TopicArn: ALERTS_TOPIC_ARN,
            Subject: "DLQ alert: task failed permanently",
            Message: buildAlertMessage(record, item)
          })
        );
      }
    } catch (err) {
      failures.push({ itemIdentifier: record.messageId });
      console.warn(
        JSON.stringify({
          level: "warn",
          msg: "DLQ handler failed; message will remain in DLQ for retry",
          messageId: record.messageId,
          error: String(err)
        })
      );
    }
  }
  return { batchItemFailures: failures };
};
function parseRecord(record) {
  try {
    const body = JSON.parse(record.body);
    if (body && typeof body === "object") {
      return {
        taskId: body.taskId ?? body?.message?.taskId,
        payload: body.payload ?? body?.message?.payload,
        originalQueueArn: body.originalQueueArn ?? body?.messageAttributes?.originalQueueArn,
        originalMessageId: body.originalMessageId,
        lastError: body.lastError
      };
    }
  } catch {
  }
  return {};
}
function buildAlertMessage(record, item) {
  const lines = [
    `A message was moved to the DLQ.`,
    ``,
    `MessageId: ${record.messageId}`,
    `TaskId: ${item.taskId ?? "-"}`,
    `OriginalQueueArn: ${item.originalQueueArn ?? record.eventSourceARN}`,
    `ApproximateReceiveCount: ${record.attributes?.ApproximateReceiveCount}`,
    `SentTimestamp: ${record.attributes?.SentTimestamp}`,
    item.lastError ? `LastError: ${item.lastError}` : void 0,
    ``,
    `Body:`,
    truncate(record.body, 4e3)
  ].filter(Boolean);
  return lines.join("\n");
}
function truncate(s, max) {
  if (!s) return "";
  return s.length > max ? s.slice(0, max) + "\u2026(truncated)" : s;
}
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  handler
});
//# sourceMappingURL=dlq.js.map
