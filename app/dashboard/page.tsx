"use client";
import { Fragment, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { Plus, Sparkles, LogOut, Settings, Trash2, GitBranch, GitCommit, User, ChevronDown, ChevronRight, Copy, Link2 } from "lucide-react";
import { getToken, getEmail, clearSession } from "@/lib/auth";
import { api } from "@/lib/api";
import type { Ticket } from "@/lib/types";
import { statusLabel } from "@/lib/types";
import StatusPill from "@/components/StatusPill";
import FilterBar from "@/components/FilterBar";
import TicketModal from "@/components/TicketModal";
import AiPanel from "@/components/AiPanel";

const fmtDate = (iso: string) => {
  if (!iso) return "—";
  const d = new Date(iso);
  return d.toLocaleDateString(undefined, { day: "2-digit", month: "short" }) + " " + d.toLocaleTimeString(undefined, { hour: "2-digit", minute: "2-digit" });
};

export default function Dashboard() {
  const router = useRouter();
  const [email, setEmail] = useState<string | null>(null);
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);

  const [query, setQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<string[]>([]);
  const [assigneeFilter, setAssigneeFilter] = useState("");
  const [moduleFilter, setModuleFilter] = useState("");

  const [editing, setEditing] = useState<Partial<Ticket> | null>(null);
  const [showNew, setShowNew] = useState(false);
  const [aiOpen, setAiOpen] = useState(false);
  const [expandedRow, setExpandedRow] = useState<string | null>(null);

  useEffect(() => {
    if (!getToken()) { router.replace("/login"); return; }
    setEmail(getEmail());
    refresh();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refresh = async () => {
    setLoading(true);
    try {
      const data = await api.listTickets();
      setTickets(data);
    } finally {
      setLoading(false);
    }
  };

  // client-side filtering (server also supports query params — see lib/api.ts)
  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    return tickets.filter((t) => {
      if (statusFilter.length && !statusFilter.includes(t.status)) return false;
      if (assigneeFilter && t.assigned_to !== assigneeFilter) return false;
      if (moduleFilter && t.module !== moduleFilter) return false;
      if (!q) return true;
      const hay = [t.title, t.description, t.branch, t.module, t.screen_name, t.url, t.routing, t.assigned_to, t.assigned_by,
        ...(t.commits || []).map((c) => c.hash + " " + c.message)].join(" ").toLowerCase();
      return hay.includes(q);
    });
  }, [tickets, query, statusFilter, assigneeFilter, moduleFilter]);

  const assignees = useMemo(() => Array.from(new Set(tickets.map((t) => t.assigned_to).filter(Boolean))), [tickets]);
  const modules = useMemo(() => Array.from(new Set(tickets.map((t) => t.module).filter(Boolean))), [tickets]);

  const saveTicket = async (form: Partial<Ticket>) => {
    if (form.id) await api.updateTicket(form.id, form);
    else await api.createTicket({ ...form, assigned_by: form.assigned_by || email || "" });
    setEditing(null); setShowNew(false);
    refresh();
  };

  const deleteTicket = async (id: string) => {
    if (!confirm("Delete this ticket?")) return;
    await api.deleteTicket(id);
    refresh();
  };

  const cloneTicket = async (t: Ticket, type: string) => {
    const clone = await api.cloneTicket(t.id, type);
    setEditing(clone);
    refresh();
  };

  const quickSetStatus = async (id: string, status: string) => {
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, status } : t)));
    await api.updateTicket(id, { status });
  };

  const logout = () => { clearSession(); router.replace("/login"); };
  const activeFilterCount = (statusFilter.length ? 1 : 0) + (assigneeFilter ? 1 : 0) + (moduleFilter ? 1 : 0) + (query ? 1 : 0);

  return (
    <div className="min-h-screen flex flex-col text-[13.5px]">
      <div className="flex justify-between items-center px-[22px] py-4 border-b border-[#1A1F2B]">
        <div className="flex gap-3 items-center">
          <div className="w-[34px] h-[34px] rounded-lg flex items-center justify-center font-display font-bold text-lg" style={{ background: "linear-gradient(135deg,#5EEAD4,#60A5FA)", color: "#0B0E14" }}>⌁</div>
          <div>
            <div className="font-display font-bold text-[15.5px]">Ticket Ledger</div>
            <div className="text-faint text-[11.5px] mt-0.5">{tickets.length} tickets · {email}</div>
          </div>
        </div>
        <div className="flex gap-2 items-center">
          <button className="flex items-center gap-1.5 border border-border rounded-lg px-3 py-2 text-[12.5px]" onClick={() => setAiOpen(true)}><Sparkles size={14} /> Ask AI</button>
          <button className="flex items-center gap-1.5 bg-accent text-bg font-semibold rounded-lg px-3.5 py-2 text-[12.5px]" onClick={() => setShowNew(true)}><Plus size={15} /> New ticket</button>
          <button className="w-7 h-7 flex items-center justify-center border border-border rounded-md text-muted" onClick={logout} title="Log out"><LogOut size={14} /></button>
        </div>
      </div>

      <FilterBar query={query} setQuery={setQuery} statusFilter={statusFilter} setStatusFilter={setStatusFilter}
        assigneeFilter={assigneeFilter} setAssigneeFilter={setAssigneeFilter} moduleFilter={moduleFilter} setModuleFilter={setModuleFilter}
        assignees={assignees} modules={modules} />

      <div className="flex-1 overflow-auto px-[22px] pb-[22px]">
        {loading ? (
          <div className="text-faint text-sm py-16 text-center">Loading tickets…</div>
        ) : filtered.length === 0 ? (
          <div className="flex flex-col items-center justify-center gap-2 py-[70px] text-center">
            <div className="text-2xl">{tickets.length ? "🔍" : "⌁"}</div>
            <div className="font-display font-semibold text-[15px] mt-1.5">{tickets.length ? "No tickets match these filters" : "No tickets yet"}</div>
            <div className="text-faint text-[12.5px] mb-3">{tickets.length ? "Try clearing a filter or search term." : "Add your first ticket to start replacing the spreadsheet."}</div>
            {!tickets.length && <button className="flex items-center gap-1.5 bg-accent text-bg font-semibold rounded-lg px-3.5 py-2 text-[12.5px]" onClick={() => setShowNew(true)}><Plus size={14} /> New ticket</button>}
          </div>
        ) : (
          <div className="overflow-hidden rounded-2xl border border-[#1A1F2B] bg-[#0D1017]/80 shadow-[0_18px_45px_rgba(0,0,0,0.18)]">
            <table className="w-full border-collapse text-[12.5px]">
              <thead>
                <tr>
                  {["", "Ticket", "Status", "Module / Screen", "Assigned", "Branch", "Commits", "Updated", ""].map((h, i) => (
                    <th key={i} className="text-left text-faint font-semibold text-[10.5px] uppercase tracking-wide px-2.5 py-2.5 border-b border-[#1A1F2B] sticky top-0 bg-[#0B0F16]">{h}</th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {filtered.map((t) => (
                  <Fragment key={t.id}>
                    <tr className={`cursor-pointer border-b border-[#161B26] transition-all duration-200 ${expandedRow === t.id ? "bg-white/[0.04]" : "hover:bg-white/[0.03]"}`} onClick={() => setExpandedRow(expandedRow === t.id ? null : t.id)}>
                    <td className="px-2.5 py-2.5 align-top">{expandedRow === t.id ? <ChevronDown size={14} className="text-muted" /> : <ChevronRight size={14} className="text-muted" />}</td>
                    <td className="px-2.5 py-2.5 align-top">
                      <div className="text-white font-medium">{t.title || <span className="text-faint">Untitled ticket</span>}</div>
                      <div className="mt-1 flex flex-wrap items-center gap-2 text-[11px]">
                        <span className="text-faint">{t.type}{t.parent_id ? " · clone" : ""}</span>
                        {(t.pending_from || t.pending_reason) && <span className="rounded-full border border-amber-400/30 bg-amber-400/10 px-2 py-0.5 text-[10.5px] font-medium text-amber-300">Pending</span>}
                      </div>
                    </td>
                    <td className="px-2.5 py-2.5 align-top" onClick={(e) => e.stopPropagation()}>
                      <StatusPill status={t.status} onChange={(s) => quickSetStatus(t.id, s)} />
                    </td>
                    <td className="px-2.5 py-2.5 align-top">
                      <div>{t.module || "—"}</div>
                      <div className="text-faint text-[11px] mt-0.5">{t.screen_name}</div>
                    </td>
                    <td className="px-2.5 py-2.5 align-top">
                      <div className="flex items-center gap-1.5"><User size={11} className="text-muted" />{t.assigned_to || "—"}</div>
                      <div className="text-faint text-[11px] mt-0.5">by {t.assigned_by || "—"}</div>
                    </td>
                    <td className="px-2.5 py-2.5 align-top">
                      {t.branch ? <span className="font-mono text-[11.5px] text-[#9CA8C9]"><GitBranch size={11} className="inline -mt-0.5 mr-1" />{t.branch}</span> : "—"}
                    </td>
                    <td className="px-2.5 py-2.5 align-top">
                      <span className="inline-flex items-center gap-1 bg-surface2 border border-border rounded-full px-2 py-0.5 text-[11px] text-[#9CA8C9]"><GitCommit size={11} />{t.commits?.length || 0}</span>
                    </td>
                    <td className="px-2.5 py-2.5 align-top"><span className="text-faint text-[11px]">{fmtDate(t.updated_at)}</span></td>
                    <td className="px-2.5 py-2.5 align-top" onClick={(e) => e.stopPropagation()}>
                      <div className="flex gap-1.5 justify-end">
                        <button className="w-7 h-7 flex items-center justify-center border border-border rounded-md text-muted" onClick={() => setEditing(t)}><Settings size={12} /></button>
                        <button className="w-7 h-7 flex items-center justify-center border border-border rounded-md text-muted" onClick={() => deleteTicket(t.id)}><Trash2 size={12} /></button>
                      </div>
                    </td>
                  </tr>
                  {expandedRow === t.id && (
                    <tr>
                      <td colSpan={9} className="px-2.5 pb-4 bg-[#0D1017]">
                        <div className="flex gap-6 p-4 bg-[#101520] border border-[#1A1F2B] rounded-xl">
                          <div className="flex-1 min-w-0">
                            <div className="text-faint text-[10.5px] uppercase tracking-wide font-semibold mb-1.5">Description</div>
                            <div className="text-[#C7CCDA] text-[12.5px] leading-relaxed">{t.description || "No description added."}</div>
                            {(t.pending_from || t.pending_reason) && (
                              <div className="mt-3 rounded-lg border border-[#243043] bg-[#131824] p-3">
                                <div className="text-faint text-[10.5px] uppercase tracking-wide font-semibold mb-2">Pending details</div>
                                <div className="flex flex-col gap-1.5 text-[12px] text-[#DCE3F2]">
                                  {t.pending_from && <div><span className="text-faint">Pending from:</span> {t.pending_from}</div>}
                                  {t.pending_reason && <div><span className="text-faint">Reason:</span> {t.pending_reason}</div>}
                                </div>
                              </div>
                            )}
                            {t.url && <div className="mt-2.5"><div className="text-faint text-[10.5px] uppercase tracking-wide font-semibold mb-1.5">URL</div><a href={t.url} target="_blank" rel="noreferrer" className="font-mono text-[11.5px] text-accent inline-flex gap-1 items-center"><Link2 size={11} />{t.url}</a></div>}
                            {t.routing && <div className="mt-2.5"><div className="text-faint text-[10.5px] uppercase tracking-wide font-semibold mb-1.5">Routing</div><div className="font-mono text-[11.5px] text-[#9CA8C9]">{t.routing}</div></div>}
                          </div>
                          <div className="flex-1 min-w-0">
                            <div className="text-faint text-[10.5px] uppercase tracking-wide font-semibold mb-1.5">Milestones ({t.milestone_dates?.length || 0})</div>
                            {t.milestone_dates?.length ? t.milestone_dates.map((m, i) => (
                              <div key={i} className="flex items-center justify-between gap-2.5 rounded-md border border-[#243043] bg-[#131824] px-2.5 py-1.5 text-[12px] mb-2">
                                <span className="text-[#DCE3F2]">{m.label || "Milestone"}</span>
                                <span className="text-[#9CA8C9]">{m.date || "—"}</span>
                              </div>
                            )) : <div className="text-[#C7CCDA] text-[12.5px]">No milestone dates logged yet.</div>}
                            <div className="mt-4 text-faint text-[10.5px] uppercase tracking-wide font-semibold mb-1.5">Commits ({t.commits?.length || 0})</div>
                            {t.commits?.length ? t.commits.map((c, i) => (
                              <div key={i} className="flex gap-2.5 items-baseline"><span className="font-mono text-[11.5px] text-[#9CA8C9]">{c.hash || "—"}</span><span className="text-[#C7CCDA] text-xs">{c.message}</span></div>
                            )) : <div className="text-[#C7CCDA] text-[12.5px]">No commits logged yet.</div>}
                          </div>
                          <div className="flex flex-col gap-2 min-w-[150px]">
                            <button className="flex items-center gap-1.5 bg-surface2 border border-border rounded-md px-2.5 py-1.5 text-xs transition hover:bg-white/[0.06]" onClick={() => setEditing(t)}>Edit ticket</button>
                            <button className="flex items-center gap-1.5 bg-surface2 border border-border rounded-md px-2.5 py-1.5 text-xs transition hover:bg-white/[0.06]" onClick={() => cloneTicket(t, "QA Clone")}><Copy size={12} /> Clone for QA</button>
                            <button className="flex items-center gap-1.5 bg-surface2 border border-border rounded-md px-2.5 py-1.5 text-xs transition hover:bg-white/[0.06]" onClick={() => cloneTicket(t, "VAPT Clone")}><Copy size={12} /> Clone for VAPT</button>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                  </Fragment>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {(editing || showNew) && (
        <TicketModal ticket={editing || { assigned_by: email || "" }} onClose={() => { setEditing(null); setShowNew(false); }} onSave={saveTicket} />
      )}
      {aiOpen && <AiPanel onClose={() => setAiOpen(false)} />}
    </div>
  );
}
