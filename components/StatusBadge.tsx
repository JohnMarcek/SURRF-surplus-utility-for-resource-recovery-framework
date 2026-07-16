import { CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import type { CaseStatus } from "@/engine/types";

function StatusIcon({ status }: { status: CaseStatus }) {
  switch (status) {
    case "Eligible":
      return <CheckCircle2 className="w-4 h-4 text-emerald-400" />;
    case "Ineligible":
      return <XCircle className="w-4 h-4 text-red-400" />;
    case "Needs Review":
      return <AlertTriangle className="w-4 h-4 text-amber-400" />;
  }
}

const STATUS_COLORS: Record<CaseStatus, string> = {
  Eligible: "bg-emerald-500/10 text-emerald-400 border-emerald-500/20",
  Ineligible: "bg-red-500/10 text-red-400 border-red-500/20",
  "Needs Review": "bg-amber-500/10 text-amber-400 border-amber-500/20",
};

export function StatusBadge({ status }: { status: CaseStatus }) {
  return (
    <span
      className={`inline-flex items-center gap-2 px-4 py-1.5 rounded-full border text-sm font-medium ${STATUS_COLORS[status]}`}
    >
      <StatusIcon status={status} />
      {status.toUpperCase()}
    </span>
  );
}
