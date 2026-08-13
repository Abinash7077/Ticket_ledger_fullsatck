import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/server/db";
import { verifyPassword, createAccessToken } from "@/lib/server/security";

export const runtime = "nodejs";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json().catch(() => ({}));
    const { email, password } = body || {};

    const db = await connectToDatabase();
    const users = db.collection("users");
    const user = await users.findOne({ email });

    if (!user || !verifyPassword(password, user.password_hash)) {
      return NextResponse.json({ detail: "Invalid email or password." }, { status: 401 });
    }

    const token = createAccessToken(email);
    return NextResponse.json({ access_token: token, token_type: "bearer", email });
  } catch (err) {
    console.error("Exception in /api/auth/login:", err);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
