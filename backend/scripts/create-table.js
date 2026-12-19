// Creates the DynamoDB table (the server also does this on start):  npm run create-table
const config = require("../src/config");
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const { waitForDynamo, ensureTable } = require("../src/db/table");

(async () => {
  const client = new DynamoDBClient({ region: config.region, ...(config.dynamoEndpoint ? { endpoint: config.dynamoEndpoint } : {}) });
  await waitForDynamo(client, { seconds: config.dynamoWaitSeconds, endpoint: config.dynamoEndpoint });
  const created = await ensureTable(client, config.table);
  console.log(created ? `Created table "${config.table}" in ${config.region}.` : `Table "${config.table}" already exists in ${config.region}. Nothing to do.`);
})().catch((e) => { console.error(e.message); process.exit(1); });
