import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/server/db";
import { hashPassword, createAccessToken } from "@/lib/server/security";
import { isValidEmail } from "@/lib/server/schemas";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, password, name } = body || {};

    if (!isValidEmail(email)) {
      return NextResponse.json({ detail: "Please provide a valid email address." }, { status: 422 });
    }
    if (!password || String(password).length < 3) {
      return NextResponse.json({ detail: "Password must be at least 3 characters." }, { status: 422 });
    }

    const db = await connectToDatabase();
    const users = db.collection("users");
    const existing = await users.findOne({ email });
    if (existing) {
      return NextResponse.json(
        { detail: "An account with this email already exists." },
        { status: 400 }
      );
    }

    const doc = {
      email,
      name: name || email.split("@")[0],
      password_hash: hashPassword(password),
    };
    await users.insertOne(doc);

    const token = createAccessToken(email);
    return NextResponse.json({ access_token: token, token_type: "bearer", email });
  } catch (err) {
    console.error("Exception in /api/auth/register:", err);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
