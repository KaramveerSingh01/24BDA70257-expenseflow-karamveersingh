import dns from "dns";
import { promisify } from "util";
import mongoose from "mongoose";
import { logger } from "./logger";

const MONGODB_URI = process.env.MONGODB_URI;

if (!MONGODB_URI) {
  throw new Error(
    "Please define the MONGODB_URI environment variable in .env.local"
  );
}

const placeholderPattern = /<\s*(db_password|password)\s*>/i;
if (placeholderPattern.test(MONGODB_URI)) {
  throw new Error(
    "MONGODB_URI contains a placeholder password. Replace <db_password> with your actual MongoDB password in .env.local. Example: mongodb+srv://admin:YOUR_PASSWORD@fs-project.txt52rs.mongodb.net/expenseflow?retryWrites=true&w=majority"
  );
}

async function resolveMongoSrvUri(uri: string): Promise<string> {
  if (!uri.startsWith("mongodb+srv://")) {
    return uri;
  }

  const url = new URL(uri);
  const resolver = new dns.Resolver();
  resolver.setServers(["1.1.1.1", "1.0.0.1", "8.8.8.8"]);

  const resolveSrv = promisify(resolver.resolveSrv.bind(resolver));
  const srvRecords = (await resolveSrv(`_mongodb._tcp.${url.hostname}`)) as Array<{
    name: string;
    port: number;
  }>;
  const hosts = srvRecords.map((record) => `${record.name}:${record.port}`).join(",");

  const params = new URLSearchParams(url.searchParams);
  if (!params.has("tls")) params.set("tls", "true");
  if (!params.has("retryWrites")) params.set("retryWrites", "true");
  if (!params.has("w")) params.set("w", "majority");
  if (url.username && !params.has("authSource")) params.set("authSource", "admin");

  const auth = url.username
    ? `${encodeURIComponent(url.username)}:${encodeURIComponent(url.password)}@`
    : "";
  const database = url.pathname || "/";
  const query = params.toString();

  return `mongodb://${auth}${hosts}${database}${query ? `?${query}` : ""}`;
}

interface MongooseCache {
  conn: typeof mongoose | null;
  promise: Promise<typeof mongoose> | null;
}

declare global {
  var mongoose: MongooseCache | undefined;
}

let cached: MongooseCache = global.mongoose ?? { conn: null, promise: null };

if (!global.mongoose) {
  global.mongoose = cached;
}

export async function connectDB(): Promise<typeof mongoose> {
  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
    };

    cached.promise = resolveMongoSrvUri(MONGODB_URI!)
      .then((uri) => mongoose.connect(uri, opts))
      .then((mongooseInstance) => {
        logger.info("✅ MongoDB connected successfully");
        return mongooseInstance;
      })
      .catch((error) => {
        logger.error("❌ MongoDB connection error:", error);
        throw error;
      });
  }

  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  return cached.conn;
}
