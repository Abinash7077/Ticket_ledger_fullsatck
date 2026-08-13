import { getToken, clearSession } from "@/lib/auth";
import type { Ticket } from "@/lib/types";

// Same Next.js app now serves these under /api — no separate backend URL needed.
const BASE = "/api";

async function request(path: string, options: RequestInit = {}) {
  const token = getToken();
  const headers: Record<string, string> = {
    "Content-Type": "application/json",
    ...(options.headers as Record<string, string>),
  };
  if (token) headers["Authorization"] = `Bearer ${token}`;

  const res = await fetch(`${BASE}${path}`, { ...options, headers });
  if (res.status === 401) {
    clearSession();
    window.location.href = "/login";
    throw new Error("Session expired");
  }
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error(body.detail || `Request failed (${res.status})`);
  }
  return res.status === 204 ? null : res.json();
}

export const api = {
  register: (email: string, password: string) =>
    request("/auth/register", { method: "POST", body: JSON.stringify({ email, password }) }),
  login: (email: string, password: string) =>
    request("/auth/login", { method: "POST", body: JSON.stringify({ email, password }) }),

  listTickets: (params: Record<string, string> = {}): Promise<Ticket[]> => {
    const qs = new URLSearchParams(Object.entries(params).filter(([, v]) => v)).toString();
    return request(`/tickets${qs ? `?${qs}` : ""}`);
  },
  createTicket: (data: Partial<Ticket>): Promise<Ticket> =>
    request("/tickets", { method: "POST", body: JSON.stringify(data) }),
  updateTicket: (id: string, data: Partial<Ticket>): Promise<Ticket> =>
    request(`/tickets/${id}`, { method: "PATCH", body: JSON.stringify(data) }),
  deleteTicket: (id: string) => request(`/tickets/${id}`, { method: "DELETE" }),
  cloneTicket: (id: string, cloneType: string): Promise<Ticket> =>
    request(`/tickets/${id}/clone?clone_type=${encodeURIComponent(cloneType)}`, { method: "POST" }),

  askAi: (question: string): Promise<{ answer: string }> =>
    request("/ai/ask", { method: "POST", body: JSON.stringify({ question }) }),
};
