require("dotenv").config();

const storage = (process.env.STORAGE || "local").toLowerCase();
const dynamoEndpoint = process.env.DYNAMO_ENDPOINT || undefined;

// LocalStack (or any local DynamoDB) accepts any credentials, but the AWS SDK insists on having some.
// Only fill them in when talking to a local endpoint and none are set; real AWS keeps using your real credentials.
if (storage === "dynamo" && dynamoEndpoint) {
  process.env.AWS_ACCESS_KEY_ID = process.env.AWS_ACCESS_KEY_ID || "test";
  process.env.AWS_SECRET_ACCESS_KEY = process.env.AWS_SECRET_ACCESS_KEY || "test";
}

const list = (v) => (v || "").split(",").map((s) => s.trim()).filter(Boolean);

module.exports = {
  port: Number(process.env.PORT) || 3000,
  storage,
  localDbFile: process.env.LOCAL_DB_FILE || "./data/local-db.json",
  region: process.env.AWS_REGION || "us-east-1",
  table: process.env.DYNAMO_TABLE || "WarmthQuestPlayers",
  dynamoEndpoint,
  dynamoWaitSeconds: Number(process.env.DYNAMO_WAIT_SECONDS) || 60,   // how long to wait for the database to come up at start
  corsOrigins: list(process.env.CORS_ORIGINS),
  maxSaveBytes: 50_000,
  gameName: "Warmth Quest: 7 Day Survival",
};
