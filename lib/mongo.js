import { MongoClient } from "mongodb";

const g = globalThis;
if (!g._mongoClient) g._mongoClient = new MongoClient(process.env.MONGODB_URI);

export const getDb = () => g._mongoClient.db(process.env.DB_NAME);