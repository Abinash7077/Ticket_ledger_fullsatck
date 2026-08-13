import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/server/db";
import { getUserEmail } from "@/lib/server/security";
import config from "@/lib/server/config";

export const runtime = "nodejs";

const GEMINI_BASE = "https://generativelanguage.googleapis.com/v1beta/models";
const MODEL_PRIMARY = "gemini-3.5-flash";
const MODEL_FALLBACK = "gemini-2.5-flash";

export async function POST(req: NextRequest) {
  try {
    const userEmail = getUserEmail(req);
    if (!userEmail) {
      return NextResponse.json({ detail: "Could not validate credentials" }, { status: 401 });
    }

    if (!config.geminiApiKey) {
      return NextResponse.json(
        { detail: "GEMINI_API_KEY is not configured on the server." },
        { status: 400 }
      );
    }

    const body = await req.json().catch(() => ({}));
    const question = body.question || "";

    const db = await connectToDatabase();
    // No projection — send every field so the model can answer questions about
    // pending reasons, milestones, parent/clone relationships, etc., not just
    // the handful of fields it happened to have before.
    const tickets = await db.collection("tickets").find({}).sort({ updated_at: -1 }).toArray();

    const mappedTickets = tickets.map((t) => {
      const { _id, created_at, updated_at, ...rest } = t;
      return {
        id: _id,
        ...rest,
        created_at: String(created_at || ""),
        updated_at: String(updated_at || ""),
      };
    });

    const prompt =
      "You are helping a developer search their own ticket history. Below is a JSON array of " +
      "every ticket they've logged, with all fields: id, title, description, status, type, " +
      "assigned_by, assigned_to, pending_from, pending_reason, module, screen_name, url, " +
      "routing, branch, commits, milestone_dates, parent_id, created_by_email, created_at, " +
      "updated_at.\n\n" +
      "Answer the question using ONLY this data. Search across ALL fields — title, " +
      "description, module, screen_name, branch, commit messages, pending_reason, routing, " +
      "etc. — not just the title. When you reference a ticket, always include its id " +
      "(e.g. \"Report tab issue (id: 9850661448)\") so the user can look it up. If multiple " +
      "tickets match, list each with its id. If nothing matches, say so plainly instead of " +
      "guessing.\n\n" +
      `TICKETS:\n${JSON.stringify(mappedTickets)}\n\nQUESTION: ${question}`;

    async function callGemini(model: string) {
      return fetch(`${GEMINI_BASE}/${model}:generateContent`, {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "x-goog-api-key": config.geminiApiKey,
        },
        body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
      });
    }

    let resp = await callGemini(MODEL_PRIMARY);
    if (!resp.ok && (resp.status === 404 || resp.status === 400)) {
      // Primary model unavailable/retired — retry once with the fallback model.
      resp = await callGemini(MODEL_FALLBACK);
    }

    if (!resp.ok) {
      const errText = await resp.text();
      return NextResponse.json({ detail: `Gemini error: ${errText}` }, { status: 502 });
    }

    const data = await resp.json();
    let text = "";
    try {
      text = data.candidates[0].content.parts.map((p: { text?: string }) => p.text || "").join("");
    } catch {
      text = "No answer returned.";
    }

    return NextResponse.json({ answer: text || "No answer returned." });
  } catch (err) {
    console.error("Exception in /api/ai/ask:", err);
    return NextResponse.json({ detail: "Internal server error" }, { status: 500 });
  }
}
