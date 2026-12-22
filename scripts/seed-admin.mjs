import { MongoClient } from "mongodb";
import { betterAuth } from "better-auth";
import { mongodbAdapter } from "better-auth/adapters/mongodb";

const client = new MongoClient(process.env.MONGODB_URI);
await client.connect();
const db = client.db(process.env.DB_NAME);

const auth = betterAuth({
  database: mongodbAdapter(db, { client }),
  emailAndPassword: { enabled: true },
  secret: process.env.BETTER_AUTH_SECRET,
  baseURL: process.env.BETTER_AUTH_URL,
});

const email = "admin@ecocollect.com";
const password = "Admin@123456";

const exists = await db.collection("user").findOne({ email });
if (!exists) {
  await auth.api.signUpEmail({
    body: { name: "Super Admin", email, password },
  });
  console.log("Admin account created");
}

await db.collection("user").updateOne(
  { email },
  { $set: { role: "admin", isActive: true, phone: "01700000000" } }
);

console.log("Admin ready:", email);
await client.close();
process.exit(0);