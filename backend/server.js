// Warmth Quest backend entry point.
const config = require("./src/config");
const { createStore } = require("./src/db");
const { createApp } = require("./src/app");

(async () => {
  const db = createStore();
  const info = await db.init();   // DynamoDB: waits for LocalStack/AWS, creates the table if missing
  const app = createApp(db);
  app.listen(config.port, () => {
    const where = db.kind === "dynamo" ? `DynamoDB table ${info.table} @ ${info.endpoint}` : `file ${info.file}`;
    console.log(`Warmth Quest running at http://localhost:${config.port}  (storage: ${db.kind}, ${where})`);
  });
})().catch((e) => { console.error("\n" + e.message + "\n"); process.exit(1); });
