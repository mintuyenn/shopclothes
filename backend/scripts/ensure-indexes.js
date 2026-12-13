import dotenv from "dotenv";
import mongoose from "mongoose";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { getDatabaseName } from "./database-utils.js";
import { models } from "./model-registry.js";

dotenv.config({ quiet: true });

async function getIndexNames(model) {
  const collections = await model.db.db
    .listCollections({ name: model.collection.name }, { nameOnly: true })
    .toArray();

  if (collections.length === 0) {
    return [];
  }

  const indexes = await model.collection.indexes();
  return indexes.map(({ name }) => name);
}

export async function assertNoDuplicateCarts(cartModel) {
  const duplicates = await cartModel.aggregate([
    { $group: { _id: "$userId", count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $limit: 1 },
  ]);

  if (duplicates.length > 0) {
    throw new Error(
      "Cannot create Cart indexes: duplicate userId documents exist; resolve them before creating the unique index.",
    );
  }
}

export async function assertNoDuplicateUserPhones(userModel) {
  const duplicates = await userModel.aggregate([
    { $match: { phone: { $exists: true } } },
    { $group: { _id: "$phone", count: { $sum: 1 } } },
    { $match: { count: { $gt: 1 } } },
    { $limit: 1 },
  ]);

  if (duplicates.length > 0) {
    throw new Error(
      "Cannot create User indexes: duplicate phone documents exist; resolve them before creating the unique index.",
    );
  }
}

export async function ensureModelIndexes(indexModels = models) {
  const cartModel = indexModels.find((model) => model.modelName === "Cart");
  if (cartModel) {
    await assertNoDuplicateCarts(cartModel);
  }
  const userModel = indexModels.find((model) => model.modelName === "User");
  if (userModel) {
    await assertNoDuplicateUserPhones(userModel);
  }

  const results = [];
  for (const model of indexModels) {
    const before = await getIndexNames(model);
    await model.createIndexes();
    const after = await getIndexNames(model);

    results.push({
      model: model.modelName,
      created: after.filter((name) => !before.includes(name)),
    });
  }

  return results;
}

async function main() {
  const uri = process.env.INDEX_DB_URI;
  const databaseName = getDatabaseName(uri);
  if (!process.argv.includes("--confirm")) {
    throw new Error(
      `Target database is "${databaseName}". Re-run with --confirm to add indexes; existing indexes will not be dropped.`,
    );
  }

  await mongoose.connect(uri, { autoIndex: false });
  try {
    console.log(`Adding declared indexes to database "${databaseName}".`);
    const results = await ensureModelIndexes();
    for (const result of results) {
      console.log(
        `${result.model}: created [${result.created.join(", ") || "none"}]`,
      );
    }
  } finally {
    await mongoose.disconnect();
  }
}

if (
  process.argv[1] &&
  fileURLToPath(import.meta.url) === path.resolve(process.argv[1])
) {
  await main();
}
