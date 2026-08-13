import { NextRequest, NextResponse } from "next/server";
import { connectToDatabase } from "@/lib/server/db";
import { getUserEmail } from "@/lib/server/security";
import config from "@/lib/server/config";

export const runtime = "nodejs";

const GEMINI_URL =
  "https://generativelanguage.googleapis.com/v1beta/models/gemini-2.0-flash:generateContent";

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
    const tickets = await db
      .collection("tickets")
      .find(
        {},
        {
          projection: {
            title: 1,
            description: 1,
            status: 1,
            type: 1,
            module: 1,
            screen_name: 1,
            url: 1,
            routing: 1,
            branch: 1,
            commits: 1,
            assigned_to: 1,
            assigned_by: 1,
            updated_at: 1,
          },
        }
      )
      .toArray();

    const mappedTickets = tickets.map((t) => {
      const { _id, updated_at, ...rest } = t;
      return { ...rest, id: _id, updated_at: String(updated_at || "") };
    });

    const prompt =
      "You are helping a developer search their own ticket history. Below is a JSON array of " +
      "tickets they've logged. Answer the question using ONLY this data — reference ticket " +
      "titles, branch names, modules, screens and commit info exactly as given. If nothing " +
      "matches, say so plainly.\n\n" +
      `TICKETS:\n${JSON.stringify(mappedTickets)}\n\nQUESTION: ${question}`;

    const resp = await fetch(`${GEMINI_URL}?key=${config.geminiApiKey}`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ contents: [{ parts: [{ text: prompt }] }] }),
    });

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
