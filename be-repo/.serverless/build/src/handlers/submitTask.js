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

// src/handlers/submitTask.ts
var submitTask_exports = {};
__export(submitTask_exports, {
  handler: () => handler
});
module.exports = __toCommonJS(submitTask_exports);
var import_client_dynamodb = require("@aws-sdk/client-dynamodb");
var import_client_sqs = require("@aws-sdk/client-sqs");
var ddb = new import_client_dynamodb.DynamoDBClient({});
var sqs = new import_client_sqs.SQSClient({});
var cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
};
var handler = async (event) => {
  try {
    const body = typeof event.body === "string" ? JSON.parse(event.body) : event.body || {};
    const answer = body.answer;
    const taskId = body.taskId;
    const mode = body.mode ?? "";
    if (!answer) {
      return {
        statusCode: 400,
        headers: cors,
        body: JSON.stringify({ message: "answer is required" })
      };
    }
    const table = process.env.TASKS_TABLE;
    const queueUrl = process.env.QUEUE_URL;
    console.log("1111111", answer, taskId, mode);
    await ddb.send(
      new import_client_dynamodb.PutItemCommand({
        TableName: table,
        Item: {
          taskId: { S: taskId },
          answer: { S: answer },
          status: { S: "Pending" },
          retries: { N: "0" },
          mode: { S: mode }
        }
      })
    );
    console.log("1111111");
    await sqs.send(
      new import_client_sqs.SendMessageCommand({
        QueueUrl: queueUrl,
        MessageBody: JSON.stringify({ taskId, answer, mode })
      })
    );
    return {
      statusCode: 201,
      headers: cors,
      body: JSON.stringify({ taskId })
    };
  } catch (err) {
    console.error("submitTask error", err);
    return {
      statusCode: 500,
      headers: cors,
      body: JSON.stringify({ message: "Internal server error", detail: err?.message })
    };
  }
};
// Annotate the CommonJS export names for ESM import in node:
0 && (module.exports = {
  handler
});
//# sourceMappingURL=submitTask.js.map
