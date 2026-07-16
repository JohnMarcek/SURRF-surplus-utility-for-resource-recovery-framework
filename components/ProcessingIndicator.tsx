import { Shield } from "lucide-react";

export function ProcessingIndicator() {
  return (
    <div className="flex flex-col items-center justify-center h-full py-20">
      <div className="relative">
        <div className="w-20 h-20 rounded-full border-2 border-gold-400/20 border-t-gold-400 animate-spin" />
        <Shield className="w-7 h-7 text-gold-400/60 absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2" />
      </div>
      <p
        className="mt-6 text-gold-400/50 tracking-widest uppercase text-xs"
        style={{ fontFamily: "var(--font-accent)" }}
      >
        SURF Engine Processing...
      </p>
      <p className="mt-2 text-gold-400/25 tracking-wider uppercase text-[10px]">
        Evaluating case parameters
      </p>
      <div className="mt-5 w-56 h-1 bg-executive-border rounded-full overflow-hidden">
        <div
          className="h-full bg-gradient-to-r from-gold-400/40 via-gold-400 to-gold-400/40 rounded-full"
          style={{
            animation: "surfLoading 1.8s ease-in-out infinite",
          }}
        />
      </div>
      <style>{`
        @keyframes surfLoading {
          0% { width: 0%; margin-left: 0; }
          50% { width: 70%; margin-left: 15%; }
          100% { width: 0%; margin-left: 100%; }
        }
      `}</style>
    </div>
  );
}
