// Every test file gets its own, separate test database.
// - If MONGO_URI_TEST is set, a uniquely named DB on that server is used.
// - Otherwise an in-memory MongoDB (mongodb-memory-server) is started.
// The real MONGO_URI (Atlas) is never touched by tests.
const mongoose = require("mongoose");
const { MongoMemoryServer } = require("mongodb-memory-server");

process.env.JWT_SECRET = "test-secret";
process.env.JWT_EXPIRES_IN = "1h";

let memoryServer;

beforeAll(async () => {
  let uri;
  if (process.env.MONGO_URI_TEST) {
    const base = process.env.MONGO_URI_TEST.replace(/\/[^/?]*(\?|$)/, "/$1");
    const dbName = `fittrack_test_${process.pid}_${Date.now()}`;
    uri = base.replace(/\/(\?|$)/, `/${dbName}$1`);
  } else {
    memoryServer = await MongoMemoryServer.create();
    uri = memoryServer.getUri("fittrack_test");
  }
  await mongoose.connect(uri);
});

afterEach(async () => {
  const { collections } = mongoose.connection;
  await Promise.all(Object.values(collections).map((c) => c.deleteMany({})));
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
  if (memoryServer) await memoryServer.stop();
});
