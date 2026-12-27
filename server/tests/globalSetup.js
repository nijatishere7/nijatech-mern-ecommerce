import { MongoMemoryReplSet } from "mongodb-memory-server-core";

export default async function setup(project) {
  // Transactions need a replica set; one member is enough.
  const mongod = await MongoMemoryReplSet.create({ replSet: { count: 1 } });
  project.provide("mongoUri", mongod.getUri());

  return () => mongod.stop();
}
