import { Shield, Clock, Waves } from "lucide-react";
import { useClock } from "@/hooks/useClock";
import { SURF_VERSION } from "@/engine/constants";

export function Header() {
  const { formatted, dateFormatted } = useClock();

  return (
    <header className="relative z-10 border-b border-executive-border/60">
      <div className="max-w-7xl mx-auto px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="relative">
            <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-gold-400 to-gold-600 flex items-center justify-center shadow-lg shadow-gold-400/15">
              <Shield className="w-6 h-6 text-executive-black" strokeWidth={2.5} />
            </div>
            <div className="absolute -top-0.5 -right-0.5 w-3 h-3 bg-emerald-500 rounded-full border-2 border-executive-black animate-pulse" />
          </div>
          <div>
            <h1
              className="text-2xl tracking-[0.15em] text-gold-100"
              style={{ fontFamily: "var(--font-display)" }}
            >
              SURF
            </h1>
            <p className="text-[10px] tracking-[0.35em] uppercase text-gold-400/60 -mt-0.5">
              Case Command Console
            </p>
          </div>
        </div>

        <div className="flex items-center gap-6">
          <div className="hidden md:flex items-center gap-2 text-gold-400/40">
            <Waves className="w-3.5 h-3.5" />
            <span className="text-[10px] tracking-[0.2em] uppercase">
              Executive Division
            </span>
          </div>
          <div className="h-4 w-px bg-executive-border hidden md:block" />
          <div className="hidden sm:flex items-center gap-2 text-gold-400/35 text-[10px] tracking-wider uppercase">
            <span>{dateFormatted}</span>
          </div>
          <div className="h-4 w-px bg-executive-border hidden sm:block" />
          <div className="flex items-center gap-2 text-gold-400/50">
            <Clock className="w-3.5 h-3.5" />
            <span className="text-xs font-light tracking-wide font-mono">
              {formatted}
            </span>
          </div>
          <div className="h-4 w-px bg-executive-border hidden md:block" />
          <div className="hidden md:block text-[9px] text-gold-400/25 tracking-widest uppercase">
            v{SURF_VERSION}
          </div>
        </div>
      </div>
      <div className="stitch-line" />
    </header>
  );
}
