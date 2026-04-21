import type { Connection } from "mongoose";
import mongoose from "mongoose";

declare global {
  var _mongooseConnectionPromise: Promise<Connection> | undefined;
}

const sourceUri = process.env.MONGODB_URI_DIRECT ?? process.env.MONGODB_URI;
const dbName =
  process.env.MONGODB_DB_NAME ??
  (process.env.NODE_ENV === "development" ? "development" : "production");

if (!sourceUri) {
  throw new Error("MONGODB_URI is not defined");
}

const resolvedSourceUri = sourceUri;

async function resolveDnsJson(name: string, type: "SRV" | "TXT") {
  const response = await fetch(
    `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`,
    {
      cache: "no-store",
    },
  );

  if (!response.ok) {
    throw new Error(`DNS lookup failed for ${name}`);
  }

  const data = (await response.json()) as {
    Answer?: Array<{
      data?: string;
    }>;
  };

  return data.Answer ?? [];
}

async function buildDirectMongoUri(uri: string) {
  if (!uri.startsWith("mongodb+srv://")) {
    return uri;
  }

  const parsed = new URL(uri);
  const clusterHost = parsed.hostname;
  const srvName = `_mongodb._tcp.${clusterHost}`;
  const srvAnswers = await resolveDnsJson(srvName, "SRV");
  const txtAnswers = await resolveDnsJson(clusterHost, "TXT").catch(() => []);

  const hosts = srvAnswers
    .map((answer) => answer.data?.trim())
    .filter(Boolean)
    .map((record) => {
      const parts = record!.split(/\s+/);
      return `${parts[3].replace(/\.$/, "")}:${parts[2]}`;
    });

  if (hosts.length === 0) {
    throw new Error(`No MongoDB hosts found for ${clusterHost}`);
  }

  const query = new URLSearchParams(parsed.search);
  query.set("tls", "true");

  const txtValue = txtAnswers
    .map((answer) => answer.data?.replace(/^"|"$/g, ""))
    .filter(Boolean)
    .join("&");

  if (txtValue) {
    const txtQuery = new URLSearchParams(txtValue);
    txtQuery.forEach((value, key) => {
      if (!query.has(key)) {
        query.set(key, value);
      }
    });
  }

  const auth =
    parsed.username || parsed.password
      ? `${encodeURIComponent(parsed.username)}${
          parsed.password ? `:${encodeURIComponent(parsed.password)}` : ""
        }@`
      : "";
  const pathname = parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "";
  const suffix = query.toString() ? `?${query.toString()}` : "";

  return `mongodb://${auth}${hosts.join(",")}${pathname}${suffix}`;
}

async function createConnectionPromise() {
  const uri = await buildDirectMongoUri(resolvedSourceUri);
  return mongoose.connect(uri, { dbName }).then((instance) => instance.connection);
}

export async function connectToDatabase() {
  const connectionPromise =
    global._mongooseConnectionPromise ?? createConnectionPromise();

  if (process.env.NODE_ENV === "development") {
    global._mongooseConnectionPromise = connectionPromise;
  }

  const connection = await connectionPromise;

  if (!connection.db) {
    throw new Error("Mongoose connection did not initialize a database instance");
  }

  return connection;
}

export async function getDb() {
  const connection = await connectToDatabase();
  return connection.db!;
}

export async function getClient() {
  const connection = await connectToDatabase();
  return connection.getClient();
}

export { mongoose };
