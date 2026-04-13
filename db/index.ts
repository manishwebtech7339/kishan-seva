import { MongoClient } from 'mongodb'



declare global {
    var _mongoClientPromise: Promise<MongoClient> | undefined
}

const uri = process.env.MONGODB_URI
if (!uri) {
    throw new Error('MONGODB_URI environment variable is not defined')
}

let clientPromise: Promise<MongoClient>
 let client: MongoClient;

if (process.env.NODE_ENV === 'development') {
    // In development mode, use a global variable so that value is preserved across module reloads caused by HML (Hot Module Replacement)
    if (!global._mongoClientPromise) {
        client = new MongoClient(uri)
        global._mongoClientPromise = client.connect()
    }
    clientPromise = global._mongoClientPromise
} else {
    // In production mode, it's best to not use a global variable
    client = new MongoClient(uri)
    clientPromise = client.connect()
}

const connectedClient = await clientPromise
const db = connectedClient.db(process.env.NODE_ENV === "development" ? "development" : "production")

export {client}
export default db
