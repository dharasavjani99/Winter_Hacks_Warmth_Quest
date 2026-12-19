// DynamoDB store. One table, partition key: playerId (String).
const { DynamoDBClient } = require("@aws-sdk/client-dynamodb");
const {
  DynamoDBDocumentClient, PutCommand, GetCommand, UpdateCommand, DeleteCommand,
} = require("@aws-sdk/lib-dynamodb");
const { NotFoundError, VersionConflictError } = require("../errors");

module.exports = function createDynamoStore({ region, table, endpoint }) {
  const client = new DynamoDBClient({ region, ...(endpoint ? { endpoint } : {}) });
  const doc = DynamoDBDocumentClient.from(client, {
    marshallOptions: { removeUndefinedValues: true },
  });
  const isCondFail = (e) => e && e.name === "ConditionalCheckFailedException";

  const getPlayer = async (id) => {
    const r = await doc.send(new GetCommand({ TableName: table, Key: { playerId: id } }));
    return r.Item || null;
  };

  return {
    kind: "dynamo",
    getPlayer,
    async createPlayer(item) {
      await doc.send(new PutCommand({
        TableName: table,
        Item: item,
        ConditionExpression: "attribute_not_exists(playerId)",
      }));
    },
    async saveState(id, { state, summary, expectedVersion }) {
      const hasExpected = expectedVersion !== undefined;
      try {
        const r = await doc.send(new UpdateCommand({
          TableName: table,
          Key: { playerId: id },
          UpdateExpression:
            "SET #state = :state, #day = :day, coins = :coins, updatedAt = :now, #ver = #ver + :one",
          ConditionExpression: hasExpected
            ? "attribute_exists(playerId) AND #ver = :expected"
            : "attribute_exists(playerId)",
          ExpressionAttributeNames: { "#state": "state", "#day": "day", "#ver": "version" },
          ExpressionAttributeValues: {
            ":state": state, ":day": summary.day, ":coins": summary.coins,
            ":now": new Date().toISOString(), ":one": 1,
            ...(hasExpected ? { ":expected": expectedVersion } : {}),
          },
          ReturnValues: "ALL_NEW",
        }));
        return r.Attributes;
      } catch (e) {
        if (!isCondFail(e)) throw e;
        const cur = await getPlayer(id);
        if (!cur) throw new NotFoundError();
        throw new VersionConflictError(cur.version);
      }
    },
    async deletePlayer(id) {
      await doc.send(new DeleteCommand({ TableName: table, Key: { playerId: id } }));
    },
  };
};
