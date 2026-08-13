import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/server/db";
import { getUserEmail } from "@/lib/server/security";
import {
  newTicketId,
  serializeTicket,
  TICKET_STRING_FIELDS,
  TICKET_DEFAULTS,
} from "@/lib/server/schemas";

export const runtime = "nodejs";

export async function GET(req: NextRequest) {
  try {
    const userEmail = getUserEmail(req);
    if (!userEmail) {
      return NextResponse.json({ detail: "Could not validate credentials" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const status = searchParams.get("status");
    const assignedTo = searchParams.get("assigned_to");
    const mod = searchParams.get("module");
    const type = searchParams.get("type");
    const q = searchParams.get("q");

    const query: Record<string, unknown> = {};
    if (status) query.status = { $in: status.split(",") };
    if (assignedTo) query.assigned_to = assignedTo;
    if (mod) query.module = mod;
    if (type) query.type = type;

    if (q) {
      const regex = { $regex: q, $options: "i" };
      query.$or = [
        { title: regex },
        { description: regex },
        { branch: regex },
        { module: regex },
        { screen_name: regex },
        { url: regex },
        { routing: regex },
        { assigned_to: regex },
        { assigned_by: regex },
        { pending_from: regex },
        { pending_reason: regex },
        { "commits.hash": regex },
        { "commits.message": regex },
      ];
    }

    const db = await connectToDatabase();
    const docs = await db.collection("tickets").find(query).sort({ updated_at: -1 }).toArray();

    return NextResponse.json(docs.map(serializeTicket));
  } catch (err) {
    console.error("Exception in GET /api/tickets:", err);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}

export async function POST(req: NextRequest) {
  try {
    const userEmail = getUserEmail(req);
    if (!userEmail) {
      return NextResponse.json({ detail: "Could not validate credentials" }, { status: 401 });
    }

    const body = await req.json().catch(() => ({}));
    if (!body.title || !String(body.title).trim()) {
      return NextResponse.json({ detail: "title is required" }, { status: 422 });
    }

    const now = new Date();
    const doc: Record<string, unknown> = { ...TICKET_DEFAULTS };
    for (const field of TICKET_STRING_FIELDS) {
      if (body[field] !== undefined) doc[field] = body[field];
    }
    doc.title = body.title;
    if (body.commits !== undefined) doc.commits = body.commits;
    if (body.milestone_dates !== undefined) doc.milestone_dates = body.milestone_dates;
    if (body.parent_id !== undefined) doc.parent_id = body.parent_id;

    doc._id = newTicketId();
    doc.created_by_email = userEmail;
    doc.created_at = now;
    doc.updated_at = now;

    const db = await connectToDatabase();
    await db.collection("tickets").insertOne(doc as never);

    return NextResponse.json(serializeTicket(doc));
  } catch (err) {
    console.error("Exception in POST /api/tickets:", err);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
