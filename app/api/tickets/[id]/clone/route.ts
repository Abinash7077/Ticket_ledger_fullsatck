import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/server/db";
import { getUserEmail } from "@/lib/server/security";
import { newTicketId, serializeTicket } from "@/lib/server/schemas";

export const runtime = "nodejs";

type Params = { params: { id: string } };

export async function POST(req: NextRequest, { params }: Params) {
  try {
    const userEmail = getUserEmail(req);
    if (!userEmail) {
      return NextResponse.json({ detail: "Could not validate credentials" }, { status: 401 });
    }

    const { searchParams } = new URL(req.url);
    const cloneType = searchParams.get("clone_type") || "QA Clone";

    const db = await connectToDatabase();
    const original = await db.collection("tickets").findOne({ _id: params.id } as never);
    if (!original) {
      return NextResponse.json({ detail: "Ticket not found." }, { status: 404 });
    }

    const now = new Date();
    const statusMap: Record<string, string> = { "QA Clone": "qa", "VAPT Clone": "vapt", Hotfix: "dev" };
    const clone = {
      _id: newTicketId(),
      title: `${original.title} — ${cloneType}`,
      description: original.description || "",
      status: statusMap[cloneType] || "dev",
      type: cloneType,
      assigned_by: userEmail,
      assigned_to: "",
      pending_from: original.pending_from || "",
      pending_reason: original.pending_reason || "",
      module: original.module || "",
      screen_name: original.screen_name || "",
      url: original.url || "",
      routing: original.routing || "",
      branch: original.branch || "",
      commits: original.commits || [],
      milestone_dates: [],
      parent_id: params.id,
      created_by_email: userEmail,
      created_at: now,
      updated_at: now,
    };

    await db.collection("tickets").insertOne(clone as never);
    return NextResponse.json(serializeTicket(clone));
  } catch (err) {
    console.error("Exception in POST /api/tickets/[id]/clone:", err);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
