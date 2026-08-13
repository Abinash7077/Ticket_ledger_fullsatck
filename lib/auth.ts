// Token kept in memory + a cookie-free simple approach using sessionStorage
// (client only; fine for an internal tool).
const KEY = "ticket_ledger_token";
const EMAIL_KEY = "ticket_ledger_email";

export function getToken(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(KEY);
}
export function getEmail(): string | null {
  if (typeof window === "undefined") return null;
  return window.sessionStorage.getItem(EMAIL_KEY);
}
export function setSession(token: string, email: string) {
  window.sessionStorage.setItem(KEY, token);
  window.sessionStorage.setItem(EMAIL_KEY, email);
}
export function clearSession() {
  window.sessionStorage.removeItem(KEY);
  window.sessionStorage.removeItem(EMAIL_KEY);
}
