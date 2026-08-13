"use client";
import { useEffect, useRef, useState } from "react";
import { ChevronsUpDown, Check } from "lucide-react";
import { STATUSES, statusColor, statusLabel } from "@/lib/types";

export default function StatusPill({ status, onChange }: { status: string; onChange: (s: string) => void }) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);
  useEffect(() => {
    const h = (e: MouseEvent) => { if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false); };
    document.addEventListener("mousedown", h);
    return () => document.removeEventListener("mousedown", h);
  }, []);
  return (
    <div className="relative" ref={ref}>
      <button
        type="button"
        className="flex items-center gap-1.5 bg-[#0F131B] border rounded-full px-2.5 py-1 text-[11.5px] font-medium"
        style={{ borderColor: statusColor(status) + "55", color: statusColor(status) }}
        onClick={() => setOpen((o) => !o)}
      >
        <span className="w-1.5 h-1.5 rounded-full" style={{ background: statusColor(status) }} />
        {statusLabel(status)}
        <ChevronsUpDown size={11} />
      </button>
      {open && (
        <div className="absolute top-[calc(100%+4px)] left-0 bg-surface2 border border-border rounded-lg p-1 z-40 w-[175px] shadow-xl">
          {STATUSES.map((s) => (
            <div key={s.key} className="flex items-center gap-2 px-2 py-1.5 rounded-md text-[12.5px] cursor-pointer hover:bg-white/5" onClick={() => { onChange(s.key); setOpen(false); }}>
              <span className="w-1.5 h-1.5 rounded-full" style={{ background: s.color }} />
              {s.label}
              {s.key === status && <Check size={12} className="ml-auto" />}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
