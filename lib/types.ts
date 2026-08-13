export type Commit = { hash: string; message: string };
export type MilestoneDate = { label: string; date: string };

export type Ticket = {
  id: string;
  title: string;
  description: string;
  status: string;
  type: string;
  assigned_by: string;
  assigned_to: string;
  pending_from: string;
  pending_reason: string;
  module: string;
  screen_name: string;
  url: string;
  routing: string;
  branch: string;
  commits: Commit[];
  milestone_dates: MilestoneDate[];
  parent_id: string | null;
  created_by_email: string;
  created_at: string;
  updated_at: string;
};

export const STATUSES = [
  { key: "discussion", label: "In Discussion", color: "#A78BFA" },
  { key: "assigned", label: "Assigned", color: "#8B93A7" },
  { key: "dev", label: "In Dev", color: "#60A5FA" },
  { key: "pending_manager", label: "Pending Manager", color: "#FBBF24" },
  { key: "qa", label: "In QA", color: "#FBBF24" },
  { key: "vapt", label: "In VAPT", color: "#F472B6" },
  { key: "pending_other", label: "Pending (Other)", color: "#F59E0B" },
  { key: "verified", label: "Verified", color: "#5EEAD4" },
  { key: "live", label: "Live", color: "#34D399" },
  { key: "blocked", label: "Blocked", color: "#F87171" },
];

export const statusLabel = (key: string) => STATUSES.find((s) => s.key === key)?.label || key;
export const statusColor = (key: string) => STATUSES.find((s) => s.key === key)?.color || "#8B93A7";
