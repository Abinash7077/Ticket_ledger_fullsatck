import crypto from "crypto";

export function newTicketId(): string {
  // Matches the original uuid.uuid4().hex[:10] (10 hex chars).
  return crypto.randomBytes(5).toString("hex");
}

export function isValidEmail(email: unknown): email is string {
  return typeof email === "string" && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

export const TICKET_STRING_FIELDS = [
  "title",
  "description",
  "status",
  "type",
  "assigned_by",
  "assigned_to",
  "pending_from",
  "pending_reason",
  "module",
  "screen_name",
  "url",
  "routing",
  "branch",
] as const;

export const TICKET_DEFAULTS = {
  description: "",
  status: "assigned",
  type: "Dev",
  assigned_by: "",
  assigned_to: "",
  pending_from: "",
  pending_reason: "",
  module: "",
  screen_name: "",
  url: "",
  routing: "",
  branch: "",
  commits: [] as unknown[],
  milestone_dates: [] as unknown[],
  parent_id: null as string | null,
};

export function serializeTicket(doc: Record<string, unknown>) {
  if (!doc) return doc;
  const { _id, ...rest } = doc;
  return { id: _id, ...rest };
}
