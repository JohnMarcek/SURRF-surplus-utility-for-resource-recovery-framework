import { FileText, AlertTriangle } from "lucide-react";
import { GoldDivider } from "./GoldDivider";
import { StatusBadge } from "./StatusBadge";
import { ProcessingIndicator } from "./ProcessingIndicator";
import { EmptyState } from "./EmptyState";
import { ResultsDisplay } from "./ResultsDisplay";
import type { ResultData } from "@/engine/types";

interface ResultsPanelProps {
  result: ResultData | null;
  phase: "idle" | "processing" | "complete" | "error";
  showResult: boolean;
  error?: string | null;
}

export function ResultsPanel({ result, phase, showResult, error }: ResultsPanelProps) {
  return (
    <div className="glass-panel rounded-2xl border border-executive-border/50 p-5 sm:p-7 shadow-2xl shadow-black/40 min-h-[500px] sm:min-h-[600px] flex flex-col">
      {/* Panel header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-gold-400/10 flex items-center justify-center">
            <FileText className="w-4 h-4 text-gold-400" />
          </div>
          <div>
            <h3
              className="text-sm font-medium text-gold-100 tracking-wide"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Analysis Results
            </h3>
            <p className="text-[10px] text-gold-400/40 tracking-wider uppercase">
              SURF evaluation output
            </p>
          </div>
        </div>
        {result && showResult && <StatusBadge status={result.status} />}
      </div>

      <GoldDivider />

      {/* Results content */}
      <div className="flex-1">
        {phase === "processing" && <ProcessingIndicator />}
        {phase === "idle" && !result && <EmptyState />}
        {phase === "complete" && result && showResult && (
          <ResultsDisplay result={result} />
        )}
        {phase === "error" && (
          <div className="flex flex-col items-center justify-center h-full py-16 space-y-5">
            <div className="w-16 h-16 rounded-full bg-red-500/10 border border-red-500/30 flex items-center justify-center">
              <AlertTriangle className="w-7 h-7 text-red-400" />
            </div>
            <div className="text-center max-w-md space-y-2">
              <h4
                className="text-lg text-red-300 tracking-wide"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Connection Error
              </h4>
              <p className="text-xs text-gold-400/50 leading-relaxed">
                {error || "Unable to reach the SURF backend service. Please verify your connection and try again."}
              </p>
            </div>
            <div className="px-4 py-2 rounded-lg bg-red-500/5 border border-red-500/20">
              <code className="text-[10px] text-red-400/70 font-mono break-all">
                {error || "SURF_ERR_CONNECTION_REFUSED"}
              </code>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
