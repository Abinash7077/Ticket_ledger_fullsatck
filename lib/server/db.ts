import dns from "dns";
import { MongoClient, Db } from "mongodb";
import config from "./config";

// mongodb+srv:// URIs need a DNS SRV record lookup. On some networks
// (common on Windows, certain routers/ISPs, or VPNs) the default system
// resolver can't do SRV lookups and this fails with "querySrv ECONNREFUSED".
// Pointing Node at Google's public DNS resolver fixes it without touching
// OS network settings.
dns.setServers(["8.8.8.8", "8.8.4.4"]);

// Next.js API routes can stay "warm" between invocations on Vercel, so we
// cache the connection on the global object to avoid reconnecting (and
// re-creating indexes) on every request.
declare global {
  // eslint-disable-next-line no-var
  var _ticketLedgerDb: Db | undefined;
  // eslint-disable-next-line no-var
  var _ticketLedgerClient: MongoClient | undefined;
}

async function ensureIndexes(db: Db) {
  await db.collection("users").createIndex({ email: 1 }, { unique: true });
  await db.collection("tickets").createIndex({ status: 1 });
  await db.collection("tickets").createIndex({ assigned_to: 1 });
  await db.collection("tickets").createIndex({ module: 1 });
  await db
    .collection("tickets")
    .createIndex({ title: "text", description: "text", branch: "text" });
}

export async function connectToDatabase(): Promise<Db> {
  if (global._ticketLedgerDb) {
    return global._ticketLedgerDb;
  }

  const client = new MongoClient(config.mongodbUri);
  await client.connect();
  const db = client.db(config.mongodbDb);
  await ensureIndexes(db);

  global._ticketLedgerClient = client;
  global._ticketLedgerDb = db;
  return db;
}
