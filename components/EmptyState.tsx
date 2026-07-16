import { ChevronDown } from "lucide-react";

export function EmptyState() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-20 text-center">
      <div className="w-20 h-20 rounded-2xl bg-executive-dark/60 border border-executive-border/40 flex items-center justify-center mb-6">
        <ChevronDown className="w-8 h-8 text-gold-400/20" />
      </div>
      <p
        className="text-lg text-gold-400/30 mb-2"
        style={{ fontFamily: "var(--font-display)" }}
      >
        Awaiting Case Submission
      </p>
      <p className="text-xs text-gold-400/20 max-w-xs leading-relaxed">
        Complete all input parameters and execute the SURF analysis engine to
        view results in this panel.
      </p>
    </div>
  );
}
