export function GoldDivider() {
  return (
    <div className="flex items-center gap-4 my-6">
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gold-400/30 to-transparent" />
      <div className="w-1.5 h-1.5 rotate-45 bg-gold-400/40" />
      <div className="flex-1 h-px bg-gradient-to-r from-transparent via-gold-400/30 to-transparent" />
    </div>
  );
}
