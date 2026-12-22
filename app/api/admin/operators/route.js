import { NextResponse } from "next/server";
import { headers } from "next/headers";
import { z } from "zod";
import { auth } from "@/lib/auth";
import { getDb } from "@/lib/mongo";

const schema = z.object({
  name: z.string().trim().min(2, "Full name is required"),
  email: z.string().trim().email("Valid email is required"),
  phone: z.string().regex(/^01\d{9}$/, "Valid BD phone required (01XXXXXXXXX)"),
  password: z.string().min(6, "Temporary password must be at least 6 characters"),
});

export async function POST(req) {
  // Only a logged-in admin can create operators
  const session = await auth.api.getSession({ headers: await headers() });
  if (session?.user?.role !== "admin") {
    return NextResponse.json({ message: "Forbidden" }, { status: 403 });
  }

  const parsed = schema.safeParse(await req.json());
  if (!parsed.success) {
    return NextResponse.json({ message: parsed.error.issues[0].message }, { status: 400 });
  }
  const { name, email, phone, password } = parsed.data;
  const mail = email.toLowerCase();

  const db = getDb();
  if (await db.collection("user").findOne({ email: mail })) {
    return NextResponse.json({ message: "Email already in use" }, { status: 409 });
  }

  try {
    await auth.api.signUpEmail({ body: { name, email: mail, password, phone } });
  } catch (e) {
    return NextResponse.json({ message: e.message || "Could not create operator" }, { status: 400 });
  }

  await db
    .collection("user")
    .updateOne({ email: mail }, { $set: { role: "operator", isActive: true, phone } });

  return NextResponse.json({ message: "Operator created" }, { status: 201 });
}