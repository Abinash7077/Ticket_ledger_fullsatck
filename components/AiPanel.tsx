"use client";
import { useState } from "react";
import { X, Sparkles, Loader2 } from "lucide-react";
import { api } from "@/lib/api";

export default function AiPanel({ onClose }: { onClose: () => void }) {
  const [q, setQ] = useState("");
  const [busy, setBusy] = useState(false);
  const [answer, setAnswer] = useState<string | null>(null);
  const [err, setErr] = useState("");

  const ask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!q.trim()) return;
    setBusy(true); setErr(""); setAnswer(null);
    try {
      const res = await api.askAi(q);
      setAnswer(res.answer);
    } catch (e: any) {
      setErr(e.message || "Something went wrong reaching the AI.");
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/65 flex items-center justify-center z-[100] p-5" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div className="w-full max-w-[560px] bg-surface border border-border rounded-2xl overflow-hidden">
        <div className="flex justify-between items-center px-4 py-4 border-b border-[#1A1F2B]">
          <div className="font-display font-bold text-[14.5px] flex items-center gap-1.5"><Sparkles size={15} color="#5EEAD4" /> Ask your ticket history</div>
          <button onClick={onClose} className="w-7 h-7 flex items-center justify-center border border-border rounded-md text-muted"><X size={15} /></button>
        </div>
        <div className="p-4 flex flex-col gap-3">
          <form onSubmit={ask} className="flex gap-2">
            <input className="flex-1 bg-[#0F131B] border border-border rounded-lg px-2.5 py-2 text-[13px] outline-none" value={q} onChange={(e) => setQ(e.target.value)} placeholder="e.g. Did I already fix a bug on the invoice screen? What branch was it?" />
            <button disabled={busy} className="flex items-center gap-1.5 bg-accent text-bg font-semibold rounded-lg px-3.5 py-2 text-[12.5px]">{busy ? <Loader2 className="animate-spin" size={14} /> : "Ask"}</button>
          </form>
          {err && <div className="bg-[#2A1418] border border-[#5A2530] text-[#F87171] text-xs px-2.5 py-2 rounded-lg">{err}</div>}
          {answer && <div className="bg-[#0F131B] border border-border rounded-lg p-3.5 text-[13px] leading-relaxed whitespace-pre-wrap">{answer}</div>}
        </div>
      </div>
    </div>
  );
}
