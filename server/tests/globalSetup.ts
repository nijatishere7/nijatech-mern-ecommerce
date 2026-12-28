import { MongoMemoryReplSet } from "mongodb-memory-server-core";
import type { TestProject } from "vitest/node";

declare module "vitest" {
  interface ProvidedContext {
    mongoUri: string;
  }
}

export default async function setup(project: TestProject) {
  // Transactions need a replica set; one member is enough.
  const mongod = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  project.provide("mongoUri", mongod.getUri());

  return () => mongod.stop();
}
