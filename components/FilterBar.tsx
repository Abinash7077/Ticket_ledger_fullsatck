"use client";
import { useEffect, useRef, useState } from "react";
import { Search, Filter, X, Check } from "lucide-react";
import { STATUSES } from "@/lib/types";

export default function FilterBar({
  query, setQuery, statusFilter, setStatusFilter,
  assigneeFilter, setAssigneeFilter, moduleFilter, setModuleFilter,
  assignees, modules,
}: {
  query: string; setQuery: (v: string) => void;
  statusFilter: string[]; setStatusFilter: (v: string[]) => void;
  assigneeFilter: string; setAssigneeFilter: (v: string) => void;
  moduleFilter: string; setModuleFilter: (v: string) => void;
  assignees: string[]; modules: string[];
}) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  const toggle = (key: string) => setStatusFilter(statusFilter.includes(key) ? statusFilter.filter((k) => k !== key) : [...statusFilter, key]);
  const activeCount = (statusFilter.length ? 1 : 0) + (assigneeFilter ? 1 : 0) + (moduleFilter ? 1 : 0) + (query ? 1 : 0);

  return (
    <div className="flex gap-2 px-[22px] py-3 border-b border-[#1A1F2B] flex-wrap items-center">
      <div className="flex items-center gap-2 bg-[#0F131B] border border-border rounded-lg px-2.5 py-1.5 min-w-[260px] flex-1">
        <Search size={14} className="text-muted" />
        <input className="bg-transparent outline-none text-[12.5px] w-full" placeholder="Search title, description, branch, commit, screen, url…" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>

      <div className="relative" ref={ref}>
        <button className="flex items-center bg-[#0F131B] border border-border rounded-lg text-[12px] text-[#C7CCDA] px-2.5 py-1.5" onClick={() => setOpen((o) => !o)}>
          <Filter size={12} className="mr-1.5" />
          {statusFilter.length ? `${statusFilter.length} status filter${statusFilter.length > 1 ? "s" : ""}` : "All statuses"}
        </button>
        {open && (
          <div className="absolute top-[calc(100%+4px)] left-0 bg-surface2 border border-border rounded-lg p-1 z-40 w-[200px] shadow-xl">
            {STATUSES.map((s) => (
              <div key={s.key} className="flex items-center gap-2 px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer hover:bg-white/5" onClick={() => toggle(s.key)}>
                <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
                {s.label}
                {statusFilter.includes(s.key) && <Check size={12} className="ml-auto" />}
              </div>
            ))}
          </div>
        )}
      </div>

      <select className="bg-[#0F131B] border border-border rounded-lg text-[#C7CCDA] text-xs px-2.5 py-1.5" value={assigneeFilter} onChange={(e) => setAssigneeFilter(e.target.value)}>
        <option value="">All assignees</option>
        {assignees.map((a) => <option key={a} value={a}>{a}</option>)}
      </select>

      <select className="bg-[#0F131B] border border-border rounded-lg text-[#C7CCDA] text-xs px-2.5 py-1.5" value={moduleFilter} onChange={(e) => setModuleFilter(e.target.value)}>
        <option value="">All modules</option>
        {modules.map((m) => <option key={m} value={m}>{m}</option>)}
      </select>

      {activeCount > 0 && (
        <button className="flex items-center gap-1 text-[#F87171] text-xs" onClick={() => { setQuery(""); setStatusFilter([]); setAssigneeFilter(""); setModuleFilter(""); }}>
          <X size={12} /> Clear ({activeCount})
        </button>
      )}
    </div>
  );
}
