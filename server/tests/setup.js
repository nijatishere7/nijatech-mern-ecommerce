import mongoose from "mongoose";
import { afterAll, beforeAll, beforeEach, inject, vi } from "vitest";

// No test may send a real email.
vi.mock("nodemailer", () => {
  const sendMail = vi.fn(async () => ({}));
  return { default: { createTransport: vi.fn(() => ({ sendMail })) } };
});

beforeAll(async () => {
  // One database per worker, so test files can run in parallel.
  await mongoose.connect(inject("mongoUri"), {
    dbName: `nijatech_test_${process.env.VITEST_POOL_ID}`,
  });
});

beforeEach(async () => {
  // The request log would hide the test results.
  vi.spyOn(console, "log").mockImplementation(() => {});
  for (const model of Object.values(mongoose.models)) {
    await model.init(); // wait for the unique indexes
    await model.deleteMany({});
  }
});

afterAll(async () => {
  await mongoose.disconnect();
});
