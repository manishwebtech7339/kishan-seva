import mongoose from "mongoose";

declare global {
  var mongoose: {
    conn: mongoose.Mongoose | null;
    promise: Promise<mongoose.Mongoose> | null;
  };
}

let cached = global.mongoose;

if (!cached) {
  cached = global.mongoose = { conn: null, promise: null };
}

export async function dbConnect() {
  console.time("dbConnect");
  const uri = process.env.MONGODB_URI!;

  if (!uri) {
    throw new Error("Add mongo URI to env");
  }

  if (cached.conn) {
    return cached.conn;
  }

  if (!cached.promise) {
    const opts = {
      bufferCommands: false,
      dbName: process.env.MONGODB_NAME,
      serverSelectionTimeoutMS: 5000,
    };
    cached.promise = mongoose.connect(uri, opts).then((mongoose) => {
      return mongoose;
    });
  }
  try {
    cached.conn = await cached.promise;
  } catch (e) {
    cached.promise = null;
    throw e;
  }

  console.timeEnd("dbConnect");
  return cached.conn;
}


// import mongoose from "mongoose";

// declare global {
//   var mongoose: {
//     conn: mongoose.Mongoose | null;
//     promise: Promise<mongoose.Mongoose> | null;
//   };
// }

// let cached = global.mongoose;

// if (!cached) {
//   cached = global.mongoose = { conn: null, promise: null };
// }

// // ---------- DNS RESOLVER ----------
// async function resolveDnsJson(name: string, type: "SRV" | "TXT") {
//   const res = await fetch(
//     `https://dns.google/resolve?name=${encodeURIComponent(name)}&type=${type}`,
//     { cache: "no-store" }
//   );

//   if (!res.ok) {
//     throw new Error(`DNS lookup failed for ${name}`);
//   }

//   const data = (await res.json()) as {
//     Answer?: { data?: string }[];
//   };

//   return data.Answer ?? [];
// }

// // ---------- BUILD DIRECT URI ----------
// async function buildDirectMongoUri(uri: string) {
//   if (!uri.startsWith("mongodb+srv://")) return uri;

//   const parsed = new URL(uri);
//   const clusterHost = parsed.hostname;

//   const srvRecords = await resolveDnsJson(
//     `_mongodb._tcp.${clusterHost}`,
//     "SRV"
//   );

//   const txtRecords = await resolveDnsJson(clusterHost, "TXT").catch(
//     () => []
//   );

//   const hosts = srvRecords
//     .map((r) => r.data?.trim())
//     .filter(Boolean)
//     .map((record) => {
//       const parts = record!.split(/\s+/);
//       return `${parts[3].replace(/\.$/, "")}:${parts[2]}`;
//     });

//   if (!hosts.length) {
//     throw new Error(`No MongoDB hosts found for ${clusterHost}`);
//   }

//   const query = new URLSearchParams(parsed.search);
//   query.set("tls", "true");

//   const txtValue = txtRecords
//     .map((r) => r.data?.replace(/^"|"$/g, ""))
//     .filter(Boolean)
//     .join("&");

//   if (txtValue) {
//     const txtQuery = new URLSearchParams(txtValue);
//     txtQuery.forEach((value, key) => {
//       if (!query.has(key)) query.set(key, value);
//     });
//   }

//   const auth =
//     parsed.username || parsed.password
//       ? `${encodeURIComponent(parsed.username)}${
//           parsed.password
//             ? `:${encodeURIComponent(parsed.password)}`
//             : ""
//         }@`
//       : "";

//   const pathname =
//     parsed.pathname && parsed.pathname !== "/" ? parsed.pathname : "";

//   const suffix = query.toString() ? `?${query.toString()}` : "";

//   return `mongodb://${auth}${hosts.join(",")}${pathname}${suffix}`;
// }

// // ---------- MAIN FUNCTION ----------
// export async function dbConnect() {
//   const uri = process.env.MONGODB_URI!;

//   if (!uri) {
//     throw new Error("Add mongo URI to env");
//   }

//   if (cached.conn) return cached.conn;

//   if (!cached.promise) {
//     const opts = {
//       bufferCommands: false,
//       dbName: process.env.MONGODB_NAME,
//       serverSelectionTimeoutMS: 5000,
//     };

//     cached.promise = (async () => {
//       try {
//         // 🔹 Try normal SRV connection first
//         const conn = await mongoose.connect(uri, opts);
//         console.log("✅ Mongo connected (SRV)");
//         return conn;
//       } catch {
//         console.warn("⚠️ SRV failed, resolving manually...");

//         const directUri = await buildDirectMongoUri(uri);
//         const conn = await mongoose.connect(directUri, opts);

//         console.log("✅ Mongo connected (direct)");
//         return conn;
//       }
//     })();
//   }

//   try {
//     cached.conn = await cached.promise;
//   } catch (e) {
//     cached.promise = null;
//     throw e;
//   }

//   return cached.conn;
// }
