import { SURF_VERSION, SURF_BUILD } from '@/engine/constants';

export function Footer() {
  return (
    <footer className="mt-16 pb-8 text-center">
      <div className="flex items-center justify-center gap-4 mb-4">
        <div className="flex-1 h-px" style={{background:'linear-gradient(to right, transparent, rgba(201,160,80,0.15))'}} />
        <div className="w-1 h-1 rotate-45" style={{background:'rgba(201,160,80,0.3)'}} />
        <div className="flex-1 h-px" style={{background:'linear-gradient(to left, transparent, rgba(201,160,80,0.15))'}} />
      </div>
      <p className="text-xs tracking-widest uppercase" style={{color:'rgba(201,160,80,0.2)'}}>
        SURF Judicial Assessment Platform · v{SURF_VERSION} · {SURF_BUILD}
      </p>
      <p className="text-xs mt-1" style={{color:'rgba(201,160,80,0.12)'}}>
        State of California — Authorized Use Only
      </p>
    </footer>
  );
}
