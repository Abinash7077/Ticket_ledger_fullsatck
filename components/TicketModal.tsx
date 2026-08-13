"use client";
import { useState } from "react";
import { X, Plus, Save } from "lucide-react";
import type { Ticket } from "@/lib/types";
import { STATUSES } from "@/lib/types";

const TYPES = ["Dev", "QA Clone", "VAPT Clone", "Hotfix"];

export default function TicketModal({ ticket, onClose, onSave }: {
  ticket: Partial<Ticket>; onClose: () => void; onSave: (t: Partial<Ticket>) => void;
}) {
  const [form, setForm] = useState<Partial<Ticket>>({ commits: [], milestone_dates: [], ...ticket });
  const set = (k: keyof Ticket, v: any) => setForm((f) => ({ ...f, [k]: v }));

  const addCommit = () => set("commits", [...(form.commits || []), { hash: "", message: "" }]);
  const updateCommit = (i: number, k: "hash" | "message", v: string) => {
    const next = [...(form.commits || [])];
    next[i] = { ...next[i], [k]: v };
    set("commits", next);
  };
  const removeCommit = (i: number) => set("commits", (form.commits || []).filter((_, idx) => idx !== i));

  const addMilestoneDate = () => set("milestone_dates", [...(form.milestone_dates || []), { label: "", date: "" }]);
  const updateMilestoneDate = (i: number, key: "label" | "date", v: string) => {
    const next = [...(form.milestone_dates || [])];
    next[i] = { ...next[i], [key]: v };
    set("milestone_dates", next);
  };
  const removeMilestoneDate = (i: number) => set("milestone_dates", (form.milestone_dates || []).filter((_, idx) => idx !== i));

  const submit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.title?.trim()) return;
    onSave(form);
  };

  const inputCls = "bg-[#0F131B] border border-border rounded-lg px-2.5 py-2 text-[13px] text-white outline-none w-full";
  const labelCls = "flex flex-col gap-1.5 text-xs text-muted font-medium";

  return (
    <div className="fixed inset-0 bg-black/65 flex items-center justify-center z-[100] p-5" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <form onSubmit={submit} className="w-full max-w-[620px] max-h-[88vh] flex flex-col bg-surface border border-border rounded-2xl overflow-hidden">
        <div className="flex justify-between items-center px-4 py-4 border-b border-[#1A1F2B]">
          <div className="font-display font-bold text-[14.5px]">{ticket.title ? "Edit ticket" : "New ticket"}</div>
          <button type="button" onClick={onClose} className="w-7 h-7 flex items-center justify-center border border-border rounded-md text-muted"><X size={15} /></button>
        </div>

        <div className="p-4 grid gap-3.5 overflow-y-auto">
          <label className={labelCls}>Title
            <input className={inputCls} value={form.title || ""} onChange={(e) => set("title", e.target.value)} placeholder="e.g. Fix invoice PDF export on Safari" autoFocus />
          </label>
          <label className={labelCls}>Description
            <textarea className={inputCls + " min-h-[70px]"} value={form.description || ""} onChange={(e) => set("description", e.target.value)} placeholder="What changed, and why" />
          </label>

          <div className="grid grid-cols-2 gap-3">
            <label className={labelCls}>Status
              <select className={inputCls} value={form.status || "assigned"} onChange={(e) => set("status", e.target.value)}>
                {STATUSES.map((s) => <option key={s.key} value={s.key}>{s.label}</option>)}
              </select>
            </label>
            <label className={labelCls}>Type
              <select className={inputCls} value={form.type || "Dev"} onChange={(e) => set("type", e.target.value)}>
                {TYPES.map((t) => <option key={t} value={t}>{t}</option>)}
              </select>
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className={labelCls}>Assigned by (manager)
              <input className={inputCls} value={form.assigned_by || ""} onChange={(e) => set("assigned_by", e.target.value)} placeholder="manager@team.com" />
            </label>
            <label className={labelCls}>Assigned to
              <input className={inputCls} value={form.assigned_to || ""} onChange={(e) => set("assigned_to", e.target.value)} placeholder="you@team.com" />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className={labelCls}>Pending from
              <input className={inputCls} value={form.pending_from || ""} onChange={(e) => set("pending_from", e.target.value)} placeholder="Manager / QA / Vendor" />
            </label>
            <label className={labelCls}>Reason for pending
              <textarea className={inputCls + " min-h-[70px]"} value={form.pending_reason || ""} onChange={(e) => set("pending_reason", e.target.value)} placeholder="Waiting on approval, dependency, or external confirmation" />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className={labelCls}>Module
              <input className={inputCls} value={form.module || ""} onChange={(e) => set("module", e.target.value)} placeholder="Billing" />
            </label>
            <label className={labelCls}>Screen name
              <input className={inputCls} value={form.screen_name || ""} onChange={(e) => set("screen_name", e.target.value)} placeholder="Invoice detail" />
            </label>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <label className={labelCls}>URL
              <input className={inputCls} value={form.url || ""} onChange={(e) => set("url", e.target.value)} placeholder="https://app.example.com/invoices/1" />
            </label>
            <label className={labelCls}>Routing path
              <input className={inputCls} value={form.routing || ""} onChange={(e) => set("routing", e.target.value)} placeholder="/invoices/:id" />
            </label>
          </div>

          <label className={labelCls}>Branch
            <input className={inputCls + " font-mono"} value={form.branch || ""} onChange={(e) => set("branch", e.target.value)} placeholder="feature/invoice-pdf-safari-fix" />
          </label>

          <label className={labelCls}>Milestone dates
            <div className="flex flex-col gap-2">
              {(form.milestone_dates || []).map((m, i) => (
                <div key={i} className="flex gap-2">
                  <input className={inputCls} value={m.label} onChange={(e) => updateMilestoneDate(i, "label", e.target.value)} placeholder="Assigned date" />
                  <input className={inputCls + " max-w-[170px]"} type="date" value={m.date} onChange={(e) => updateMilestoneDate(i, "date", e.target.value)} />
                  <button type="button" className="w-7 h-7 shrink-0 flex items-center justify-center border border-border rounded-md text-muted" onClick={() => removeMilestoneDate(i)}><X size={13} /></button>
                </div>
              ))}
              <button type="button" className="flex items-center gap-1.5 bg-surface2 border border-border rounded-md px-2.5 py-1.5 text-xs w-fit" onClick={addMilestoneDate}><Plus size={12} /> Add milestone date</button>
            </div>
          </label>

          <label className={labelCls}>Commits
            <div className="flex flex-col gap-2">
              {(form.commits || []).map((c, i) => (
                <div key={i} className="flex gap-2">
                  <input className={inputCls + " w-[110px] font-mono"} value={c.hash} onChange={(e) => updateCommit(i, "hash", e.target.value)} placeholder="a1b2c3d" />
                  <input className={inputCls} value={c.message} onChange={(e) => updateCommit(i, "message", e.target.value)} placeholder="commit message" />
                  <button type="button" className="w-7 h-7 shrink-0 flex items-center justify-center border border-border rounded-md text-muted" onClick={() => removeCommit(i)}><X size={13} /></button>
                </div>
              ))}
              <button type="button" className="flex items-center gap-1.5 bg-surface2 border border-border rounded-md px-2.5 py-1.5 text-xs w-fit" onClick={addCommit}><Plus size={12} /> Add commit</button>
            </div>
          </label>
        </div>

        <div className="flex justify-end gap-2 px-4 py-3.5 border-t border-[#1A1F2B]">
          <button type="button" onClick={onClose} className="border border-border rounded-lg px-3 py-2 text-[12.5px]">Cancel</button>
          <button type="submit" className="flex items-center gap-1.5 bg-accent text-bg font-semibold rounded-lg px-3.5 py-2 text-[12.5px]"><Save size={14} /> Save ticket</button>
        </div>
      </form>
    </div>
  );
}
