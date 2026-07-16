import type { ResultData } from "@/engine/types";
import { StatusBadge } from "./StatusBadge";

function RiskMeter({ score }: { score: number }) {
  const color =
    score < 30
      ? "from-emerald-500 to-emerald-400"
      : score < 60
        ? "from-amber-500 to-amber-400"
        : "from-red-500 to-red-400";

  const labelColor =
    score < 30
      ? "text-emerald-400"
      : score < 60
        ? "text-amber-400"
        : "text-red-400";

  return (
    <div>
      <p className="text-[10px] tracking-[0.2em] uppercase text-gold-400/40 mb-1.5">
        Risk Score
      </p>
      <div className="flex items-center gap-3">
        <div className="flex-1 h-2 bg-executive-border/50 rounded-full overflow-hidden">
          <div
            className={`h-full bg-gradient-to-r ${color} rounded-full transition-all duration-1000 ease-out`}
            style={{ width: `${score}%` }}
          />
        </div>
        <span className={`text-sm font-mono font-semibold ${labelColor}`}>
          {score}
        </span>
      </div>
    </div>
  );
}

export function ResultsDisplay({ result }: { result: ResultData }) {
  return (
    <div className="animate-fade-in-up space-y-6">
      {/* Case header card */}
      <div className="bg-executive-dark/50 rounded-xl border border-executive-border/30 p-5">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-gold-400/40 mb-1">
              SURF Case Identifier
            </p>
            <p className="text-xl text-gold-100 tracking-wide font-mono">
              {result.caseId}
            </p>
          </div>
          <div className="text-right">
            <p className="text-[10px] tracking-[0.2em] uppercase text-gold-400/40 mb-1">
              Timestamp
            </p>
            <p className="text-xs text-cream/50">{result.timestamp}</p>
          </div>
        </div>

        <div className="stitch-line mb-4" />

        <div className="grid grid-cols-2 sm:grid-cols-3 gap-4 mb-4">
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-gold-400/40 mb-1">
              Jurisdiction
            </p>
            <p className="text-sm text-cream/80">{result.county} County</p>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-gold-400/40 mb-1">
              Mode
            </p>
            <p className="text-sm text-cream/80">{result.mode}</p>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-gold-400/40 mb-1">
              Determination
            </p>
            <StatusBadge status={result.status} />
          </div>
        </div>

        <div className="stitch-line mb-4" />

        {/* SURF-specific metadata row */}
        <div className="grid grid-cols-3 gap-4">
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-gold-400/40 mb-1">
              Processing Time
            </p>
            <p className="text-sm text-cream/60 font-mono">
              {result.processingTime}
            </p>
          </div>
          <div>
            <p className="text-[10px] tracking-[0.2em] uppercase text-gold-400/40 mb-1">
              Analyst Module
            </p>
            <p className="text-xs text-cream/50">{result.analyst}</p>
          </div>
          <div>
            <RiskMeter score={result.riskScore} />
          </div>
        </div>
      </div>

      {/* Executive Summary */}
      <div>
        <h4
          className="text-xs tracking-[0.2em] uppercase text-gold-400/50 mb-3 flex items-center gap-2"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <div className="w-1 h-4 bg-gold-400/40 rounded-full" />
          Executive Summary
        </h4>
        <p
          className="text-sm leading-relaxed text-cream/70 pl-3 border-l border-gold-400/10"
          style={{ fontFamily: "var(--font-accent)", fontSize: "15px" }}
        >
          {result.summary}
        </p>
      </div>

      {/* Detailed Findings */}
      <div>
        <h4
          className="text-xs tracking-[0.2em] uppercase text-gold-400/50 mb-3 flex items-center gap-2"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <div className="w-1 h-4 bg-gold-400/40 rounded-full" />
          Detailed Findings
        </h4>
        <div className="space-y-2 pl-3">
          {result.details.map((detail, i) => (
            <div
              key={i}
              className="flex items-start gap-3 text-sm text-cream/60"
              style={{
                animation: `fadeInUp 0.4s ease-out ${i * 0.1}s forwards`,
                opacity: 0,
              }}
            >
              <div className="w-1 h-1 rounded-full bg-gold-400/40 mt-2 shrink-0" />
              <span>{detail}</span>
            </div>
          ))}
        </div>
      </div>

      {/* Recommendation */}
      <div className="bg-executive-dark/50 rounded-xl border border-executive-border/30 p-5">
        <h4
          className="text-xs tracking-[0.2em] uppercase text-gold-400/50 mb-3 flex items-center gap-2"
          style={{ fontFamily: "var(--font-display)" }}
        >
          <div className="w-1 h-4 bg-gold-400/40 rounded-full" />
          Recommendation
        </h4>
        <p
          className="text-sm text-cream/70 leading-relaxed italic"
          style={{ fontFamily: "var(--font-accent)", fontSize: "15px" }}
        >
          &ldquo;{result.recommendation}&rdquo;
        </p>
      </div>
    </div>
  );
}
