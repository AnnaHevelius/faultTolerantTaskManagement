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

// src/handlers/getTasks.ts
var getTasks_exports = {};
__export(getTasks_exports, {
  handler: () => handler
});
module.exports = __toCommonJS(getTasks_exports);
var import_client_dynamodb = require("@aws-sdk/client-dynamodb");
var import_util_dynamodb = require("@aws-sdk/util-dynamodb");
var ddb = new import_client_dynamodb.DynamoDBClient({});
var cors = {
  "Access-Control-Allow-Origin": "*",
  "Access-Control-Allow-Headers": "Content-Type,Authorization",
  "Access-Control-Allow-Methods": "GET,POST,OPTIONS"
};
var handler = async () => {
  try {
    const table = process.env.TASKS_TABLE;
    const result = await ddb.send(new import_client_dynamodb.ScanCommand({ TableName: table }));
    const items = (result.Items ?? []).map(
      (item) => (0, import_util_dynamodb.unmarshall)(item)
    );
    return {
      statusCode: 200,
      headers: cors,
      body: JSON.stringify(items)
    };
  } catch (err) {
    console.error("getTasks error", err);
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
//# sourceMappingURL=getTasks.js.map
