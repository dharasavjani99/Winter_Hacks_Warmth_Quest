// Helpers to wait for DynamoDB (e.g. LocalStack still starting) and create the table if it is missing.
const {
  CreateTableCommand, DescribeTableCommand, ListTablesCommand, waitUntilTableExists,
} = require("@aws-sdk/client-dynamodb");

const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

// Resolves once the endpoint answers. Throws a readable error if it never does.
async function waitForDynamo(client, { seconds = 60, endpoint } = {}) {
  const until = Date.now() + seconds * 1000;
  let last;
  for (;;) {
    try { await client.send(new ListTablesCommand({ Limit: 1 })); return; }
    catch (e) {
      last = e;
      if (Date.now() >= until) break;
      await sleep(1000);
    }
  }
  const where = endpoint ? `at ${endpoint}` : "on AWS";
  throw new Error(`Can't reach DynamoDB ${where} (${last && (last.code || last.name)}: ${last && last.message}). ` +
    (endpoint ? "Is LocalStack running? Start it with:  npm run db:up" : "Check AWS_REGION and your credentials."));
}

// Creates the table if it does not exist. Safe to call every start and from several processes at once.
async function ensureTable(client, table) {
  try { await client.send(new DescribeTableCommand({ TableName: table })); return false; }
  catch (e) { if (e.name !== "ResourceNotFoundException") throw e; }
  try {
    await client.send(new CreateTableCommand({
      TableName: table,
      AttributeDefinitions: [{ AttributeName: "playerId", AttributeType: "S" }],
      KeySchema: [{ AttributeName: "playerId", KeyType: "HASH" }],
      BillingMode: "PAY_PER_REQUEST", // no capacity to manage, near-zero cost for a game
    }));
  } catch (e) { if (e.name !== "ResourceInUseException") throw e; }   // someone else just created it
  await waitUntilTableExists({ client, maxWaitTime: 60 }, { TableName: table });
  return true;
}

module.exports = { waitForDynamo, ensureTable };
