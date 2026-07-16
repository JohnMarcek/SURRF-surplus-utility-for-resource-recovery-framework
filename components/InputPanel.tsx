import { Activity, MapPin, Shield, FileText, Layers, Play, RotateCcw } from "lucide-react";
import { GoldDivider } from "./GoldDivider";
import { CALIFORNIA_COUNTIES } from "@/engine/types";
import { CASE_STATUSES, MODES } from "@/engine/types";
import type { CaseFormState, CaseStatus, Mode } from "@/engine/types";

interface InputPanelProps {
  form: CaseFormState;
  updateField: <K extends keyof CaseFormState>(field: K, value: CaseFormState[K]) => void;
  isFormValid: boolean;
  isProcessing: boolean;
  onExecute: () => void;
  onReset: () => void;
}

export function InputPanel({
  form,
  updateField,
  isFormValid,
  isProcessing,
  onExecute,
  onReset,
}: InputPanelProps) {
  const placeholderJson =
    form.mode === "Single Case" ? "{}" : "[]";

  return (
    <div className="glass-panel rounded-2xl border border-executive-border/50 p-5 sm:p-7 shadow-2xl shadow-black/40 animate-pulse-gold">
      {/* Panel header */}
      <div className="flex items-center gap-3 mb-6">
        <div className="w-8 h-8 rounded-lg bg-gold-400/10 flex items-center justify-center">
          <Layers className="w-4 h-4 text-gold-400" />
        </div>
        <div>
          <h3
            className="text-sm font-medium text-gold-100 tracking-wide"
            style={{ fontFamily: "var(--font-display)" }}
          >
            Input Parameters
          </h3>
          <p className="text-[10px] text-gold-400/40 tracking-wider uppercase">
            Configure SURF evaluation
          </p>
        </div>
      </div>

      <GoldDivider />

      {/* Mode selector */}
      <div className="mb-5">
        <label className="flex items-center gap-2 text-[11px] tracking-[0.15em] uppercase text-gold-400/60 mb-2.5 font-medium">
          <Activity className="w-3 h-3" />
          Processing Mode
        </label>
        <select
          value={form.mode}
          onChange={(e) => updateField("mode", e.target.value as Mode)}
          className="exec-focus w-full bg-executive-dark/80 border border-executive-border/70 rounded-xl px-4 py-3.5 text-sm text-cream/90 transition-all duration-300 hover:border-gold-400/30 cursor-pointer"
        >
          {MODES.map((m) => (
            <option key={m} value={m}>
              {m}
            </option>
          ))}
        </select>
      </div>

      {/* County selector */}
      <div className="mb-5">
        <label className="flex items-center gap-2 text-[11px] tracking-[0.15em] uppercase text-gold-400/60 mb-2.5 font-medium">
          <MapPin className="w-3 h-3" />
          County Jurisdiction
        </label>
        <select
          value={form.county}
          onChange={(e) => updateField("county", e.target.value)}
          className="exec-focus w-full bg-executive-dark/80 border border-executive-border/70 rounded-xl px-4 py-3.5 text-sm text-cream/90 transition-all duration-300 hover:border-gold-400/30 cursor-pointer"
        >
          <option value="">Select County...</option>
          {CALIFORNIA_COUNTIES.map((c) => (
            <option key={c} value={c}>
              {c} County
            </option>
          ))}
        </select>
      </div>

      {/* Case Status selector */}
      <div className="mb-5">
        <label className="flex items-center gap-2 text-[11px] tracking-[0.15em] uppercase text-gold-400/60 mb-2.5 font-medium">
          <Shield className="w-3 h-3" />
          Case Status
        </label>
        <select
          value={form.caseStatus}
          onChange={(e) => updateField("caseStatus", e.target.value as CaseStatus)}
          className="exec-focus w-full bg-executive-dark/80 border border-executive-border/70 rounded-xl px-4 py-3.5 text-sm text-cream/90 transition-all duration-300 hover:border-gold-400/30 cursor-pointer"
        >
          <option value="">Select Status...</option>
          {CASE_STATUSES.map((s) => (
            <option key={s} value={s}>
              {s}
            </option>
          ))}
        </select>
      </div>

      {/* Case Data JSON */}
      <div className="mb-6">
        <label className="flex items-center gap-2 text-[11px] tracking-[0.15em] uppercase text-gold-400/60 mb-2.5 font-medium">
          <FileText className="w-3 h-3" />
          Case Data (JSON)
        </label>
        <textarea
          value={form.caseData}
          onChange={(e) => updateField("caseData", e.target.value)}
          placeholder={placeholderJson}
          rows={8}
          className="exec-focus w-full bg-executive-dark/80 border border-executive-border/70 rounded-xl px-4 py-3.5 text-sm text-cream/90 font-mono leading-relaxed transition-all duration-300 hover:border-gold-400/30 resize-none placeholder:text-executive-highlight/80"
        />
      </div>

      <GoldDivider />

      {/* Action buttons */}
      <div className="flex gap-3">
        <button
          onClick={onExecute}
          disabled={!isFormValid || isProcessing}
          className={`flex-1 relative group overflow-hidden rounded-xl px-6 py-4 text-sm font-semibold tracking-[0.15em] uppercase transition-all duration-500 ${
            isFormValid && !isProcessing
              ? "bg-gradient-to-r from-gold-500 via-gold-400 to-gold-500 text-executive-black hover:shadow-lg hover:shadow-gold-400/20 hover:scale-[1.01] active:scale-[0.99]"
              : "bg-executive-highlight/50 text-cream/20 cursor-not-allowed"
          }`}
        >
          <span className="relative z-10 flex items-center justify-center gap-3">
            {isProcessing ? (
              <>
                <svg className="w-4 h-4 animate-spin" viewBox="0 0 24 24" fill="none">
                  <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="3" />
                  <path
                    className="opacity-75"
                    fill="currentColor"
                    d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                  />
                </svg>
                Processing...
              </>
            ) : (
              <>
                <Play className="w-4 h-4" />
                Run Case
              </>
            )}
          </span>
          {isFormValid && !isProcessing && (
            <div className="absolute inset-0 bg-gradient-to-r from-transparent via-white/10 to-transparent translate-x-[-100%] group-hover:translate-x-[100%] transition-transform duration-1000" />
          )}
        </button>

        <button
          onClick={onReset}
          disabled={isProcessing}
          className="px-4 py-4 rounded-xl border border-executive-border/50 text-gold-400/40 hover:text-gold-400/70 hover:border-gold-400/30 transition-all duration-300 disabled:opacity-30 disabled:cursor-not-allowed"
          title="Reset Results"
        >
          <RotateCcw className="w-4 h-4" />
        </button>
      </div>

      {/* Status bar */}
      <div className="mt-5 flex items-center justify-between text-[10px] text-gold-400/30 tracking-wider uppercase">
        <span>
          Engine Status:{" "}
          <span className="text-emerald-400/60">● Online</span>
        </span>
        <span>SURF Engine</span>
      </div>
    </div>
  );
}
