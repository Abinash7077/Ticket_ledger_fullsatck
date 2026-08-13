import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/server/db";
import { getUserEmail } from "@/lib/server/security";
import { serializeTicket, TICKET_STRING_FIELDS } from "@/lib/server/schemas";

export const runtime = "nodejs";

type Params = { params: { id: string } };

export async function PATCH(req: NextRequest, { params }: Params) {
  try {
    const userEmail = getUserEmail(req);
    if (!userEmail) {
      return NextResponse.json({ detail: "Could not validate credentials" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    const updates: Record<string, unknown> = {};
    const allowedFields = [...TICKET_STRING_FIELDS, "commits", "milestone_dates"];
    for (const field of allowedFields) {
      if (body[field] !== undefined) updates[field] = body[field];
    }

    if (Object.keys(updates).length === 0) {
      return NextResponse.json({ detail: "No fields to update." }, { status: 400 });
    }
    updates.updated_at = new Date();

    const db = await connectToDatabase();
    const result: unknown = await db
      .collection("tickets")
      .findOneAndUpdate(
        { _id: params.id } as never,
        { $set: updates },
        { returnDocument: "after" }
      );

    // Driver versions differ on whether the doc is nested under `.value`.
    const hasValueField =
      result !== null && typeof result === "object" && "value" in (result as object);
    const doc = (hasValueField ? (result as { value: unknown }).value : result) as
      | Record<string, unknown>
      | null;

    if (!doc) {
      return NextResponse.json({ detail: "Ticket not found." }, { status: 404 });
    }
    return NextResponse.json(serializeTicket(doc));
  } catch (err) {
    console.error("Exception in PATCH /api/tickets/[id]:", err);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}

export async function DELETE(req: NextRequest, { params }: Params) {
  try {
    const userEmail = getUserEmail(req);
    if (!userEmail) {
      return NextResponse.json({ detail: "Could not validate credentials" }, { status: 401 });
    }

    const db = await connectToDatabase();
    const result = await db.collection("tickets").deleteOne({ _id: params.id } as never);
    if (result.deletedCount === 0) {
      return NextResponse.json({ detail: "Ticket not found." }, { status: 404 });
    }
    return NextResponse.json({ deleted: true });
  } catch (err) {
    console.error("Exception in DELETE /api/tickets/[id]:", err);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
