// Gives the products in the database the specs from products.ts, by title.
//   node scripts/backfillSpecs.ts                         shows the changes, writes nothing
//   node scripts/backfillSpecs.ts --apply <backup file>   saves all products there, then writes

// Packages
import "dotenv/config";
import { writeFileSync } from "node:fs";
import mongoose from "mongoose";

// Seed data
import { products as samples } from "../products.ts";

const { BSON, MongoClient } = mongoose.mongo;

const [flag, backupFile] = process.argv.slice(2);
const isApplying = flag === "--apply";

if (flag && !(isApplying && backupFile)) {
  console.error("Use no option, or: --apply <new backup file>");
  process.exit(1);
}

const specsByTitle = new Map<unknown, { label: string; value: string }[]>();
for (const { title, specs } of samples) if (specs) specsByTitle.set(title, specs);

const withoutSpecs = ({ specs, ...rest }: Record<string, unknown>) =>
  BSON.EJSON.stringify(rest);

// Not through the Product model: it would create indexes, also in a dry run.
const client = new MongoClient(process.env.MONGO_URI || "");

try {
  const collection = client.db().collection("products");
  const read = () => collection.find().sort({ _id: 1 }).toArray();

  const before = await read();
  const empty = before.filter(
    ({ title, specs }) => specsByTitle.has(title) && !specs?.length,
  );

  console.log(`Database "${client.db().databaseName}", ${before.length} products\n`);
  for (const [title, specs] of specsByTitle) {
    const matches = before.filter((product) => product.title === title);
    if (matches.length === 0) console.log(`- ${title}: not found, skipped`);
    for (const match of matches) {
      const rows = specs.map(({ label, value }) => `${label}: ${value}`);
      console.log(
        empty.includes(match)
          ? `+ ${title}: ${rows.join(" | ")}`
          : `- ${title}: has specs, skipped`,
      );
    }
  }

  if (!isApplying) {
    const count = empty.reduce((sum, { title }) => sum + specsByTitle.get(title)!.length, 0);
    console.log(
      `\nDRY RUN: ${empty.length} products would get ${count} values. Nothing was written.`,
    );
  } else {
    if (empty.length > 0) {
      // "wx" never replaces an older backup.
      writeFileSync(backupFile, BSON.EJSON.stringify(before, undefined, 2), { flag: "wx" });
    }

    let written = 0;
    for (const { _id, title } of empty) {
      const { modifiedCount } = await collection.updateOne(
        { _id, title, "specs.0": { $exists: false } },
        { $set: { specs: specsByTitle.get(title) } },
      );
      written += modifiedCount;
    }

    const after = new Map((await read()).map((product) => [String(product._id), product]));
    const changed = before.filter((product) => {
      const now = after.get(String(product._id));
      return !now || withoutSpecs(now) !== withoutSpecs(product);
    });
    console.log(
      `\n${written} products got specs. ` +
        (changed.length === 0
          ? "No other field changed."
          : `Changed meanwhile, please check: ${changed.map(({ title }) => title).join(", ")}`),
    );
  }
} catch (error) {
  console.error((error as Error).message);
  process.exitCode = 1;
} finally {
  await client.close();
}
