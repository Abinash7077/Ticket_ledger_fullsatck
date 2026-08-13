"use client";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { api } from "@/lib/api";
import { setSession } from "@/lib/auth";
import { Loader2 } from "lucide-react";

export default function LoginPage() {
  const router = useRouter();
  const [mode, setMode] = useState<"login" | "register">("login");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [err, setErr] = useState("");
  const [busy, setBusy] = useState(false);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErr("");
    if (!email.includes("@") || password.length < 3) {
      setErr("Enter a valid email and a password (3+ characters).");
      return;
    }
    setBusy(true);
    try {
      const fn = mode === "login" ? api.login : api.register;
      const data = await fn(email.trim().toLowerCase(), password);
      setSession(data.access_token, data.email);
      router.push("/dashboard");
    } catch (e: any) {
      setErr(e.message || "Something went wrong.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-5" style={{ background: "radial-gradient(circle at 20% 20%, #131A24, #0B0E14 60%)" }}>
      <div className="w-full max-w-[380px] bg-surface border border-border rounded-2xl p-7">
        <div className="flex gap-3 items-start">
          <div className="w-9 h-9 rounded-lg flex items-center justify-center font-display font-bold text-lg shrink-0" style={{ background: "linear-gradient(135deg,#5EEAD4,#60A5FA)", color: "#0B0E14" }}>⌁</div>
          <div>
            <div className="font-display font-bold text-[17px]">Ticket Ledger</div>
            <div className="text-muted text-xs mt-1 leading-relaxed">Track every ticket, branch and commit — without the spreadsheet.</div>
          </div>
        </div>

        <form onSubmit={submit} className="flex flex-col gap-3 mt-6">
          <label className="flex flex-col gap-1.5 text-xs text-muted font-medium">
            Email
            <input className="bg-[#0F131B] border border-border rounded-lg px-3 py-2.5 text-[13px] text-white outline-none" type="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="you@team.com" autoFocus />
          </label>
          <label className="flex flex-col gap-1.5 text-xs text-muted font-medium">
            Password
            <input className="bg-[#0F131B] border border-border rounded-lg px-3 py-2.5 text-[13px] text-white outline-none" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
          </label>
          {err && <div className="bg-[#2A1418] border border-[#5A2530] text-[#F87171] text-xs px-2.5 py-2 rounded-lg">{err}</div>}
          <button type="submit" disabled={busy} className="flex items-center justify-center gap-2 bg-accent text-bg font-semibold text-[12.5px] rounded-lg py-2.5 mt-1">
            {busy ? <Loader2 className="animate-spin" size={15} /> : mode === "login" ? "Log in" : "Create account"}
          </button>
        </form>

        <div className="mt-4 text-xs text-muted text-center">
          {mode === "login" ? (
            <>New here? <span className="text-accent font-medium cursor-pointer" onClick={() => { setMode("register"); setErr(""); }}>Create an account</span></>
          ) : (
            <>Already have an account? <span className="text-accent font-medium cursor-pointer" onClick={() => { setMode("login"); setErr(""); }}>Log in</span></>
          )}
        </div>
      </div>
    </div>
  );
}
