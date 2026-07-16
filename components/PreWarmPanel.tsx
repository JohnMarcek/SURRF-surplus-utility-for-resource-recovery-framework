// src/components/PreWarmPanel.tsx
// SURF Pre-Warm Panel — Embedded iframe-based site warming
// Replaces the old window.open() popup system that got blocked by browsers.
// Each site loads in an iframe. If the site blocks iframes (X-Frame-Options),
// the slot auto-detects the failure and falls back to a user-click "Open" link.

"use client";

import React, { useState, useEffect, useRef, useCallback } from 'react';

/* ────────────────────────────────────────────────────────────
   Types
──────────────────────────────────────────────────────────── */

export interface PreWarmSite {
  name: string;
  url: string;
}

interface Props {
  sites: PreWarmSite[];
  ownerName: string;
  onContinue: () => void;
  onAudit?: (category: string, message: string) => void;
}

type SiteStatus = 'loading' | 'loaded' | 'blocked' | 'opened';

/* ────────────────────────────────────────────────────────────
   Component
──────────────────────────────────────────────────────────── */

export default function PreWarmPanel({ sites, ownerName, onContinue, onAudit }: Props) {
  // Track status per site by index
  const [statuses, setStatuses] = useState<SiteStatus[]>(() => sites.map(() => 'loading'));
  const [elapsedSec, setElapsedSec] = useState(0);
  const mountTime = useRef(Date.now());
  const timerRef = useRef<NodeJS.Timeout | null>(null);

  // Elapsed timer
  useEffect(() => {
    timerRef.current = setInterval(() => {
      setElapsedSec(Math.floor((Date.now() - mountTime.current) / 1000));
    }, 1000);
    return () => { if (timerRef.current) clearInterval(timerRef.current); };
  }, []);

  // After 6 seconds, any site still 'loading' is likely iframe-blocked
  useEffect(() => {
    const timeout = setTimeout(() => {
      setStatuses(prev => prev.map(s => s === 'loading' ? 'blocked' : s));
    }, 6000);
    return () => clearTimeout(timeout);
  }, []);

  const handleIframeLoad = useCallback((index: number) => {
    setStatuses(prev => {
      const next = [...prev];
      if (next[index] === 'loading') {
        next[index] = 'loaded';
        onAudit?.('ENGINE', `Pre-warm iframe loaded: ${sites[index].name}`);
      }
      return next;
    });
  }, [sites, onAudit]);

  const handleIframeError = useCallback((index: number) => {
    setStatuses(prev => {
      const next = [...prev];
      next[index] = 'blocked';
      onAudit?.('WARN', `Pre-warm iframe blocked (X-Frame-Options): ${sites[index].name}`);
      return next;
    });
  }, [sites, onAudit]);

  const handleManualOpen = useCallback((index: number) => {
    const site = sites[index];
    window.open(site.url, '_blank', 'noopener,noreferrer');
    setStatuses(prev => {
      const next = [...prev];
      next[index] = 'opened';
      return next;
    });
    onAudit?.('ENGINE', `Pre-warm manual open (user-click): ${site.name}`);
  }, [sites, onAudit]);

  const handleContinue = useCallback(() => {
    const elapsed = Date.now() - mountTime.current;
    const summary = sites.map((s, i) => `${s.name}:${statuses[i]}`).join(', ');
    onAudit?.('ENGINE', `Pre-warm complete (${Math.round(elapsed / 1000)}s) — ${summary}`);
    if (timerRef.current) clearInterval(timerRef.current);
    onContinue();
  }, [sites, statuses, onContinue, onAudit]);

  // Status indicator color
  const statusColor = (s: SiteStatus) => {
    switch (s) {
      case 'loading': return '#ffb84d';
      case 'loaded':  return '#34d399';
      case 'blocked': return '#f87171';
      case 'opened':  return '#60a5fa';
    }
  };

  const statusLabel = (s: SiteStatus) => {
    switch (s) {
      case 'loading': return 'LOADING…';
      case 'loaded':  return 'WARMED';
      case 'blocked': return 'BLOCKED — OPEN MANUALLY';
      case 'opened':  return 'OPENED IN TAB';
    }
  };

  const allReady = statuses.every(s => s !== 'loading');

  return (
    <div className="px-6 pb-4">
      <div className="rounded-xl overflow-hidden" style={{
        border: '1px solid rgba(212,175,55,0.35)',
        background: 'rgba(12,10,8,0.97)',
      }}>
        {/* ── Header ── */}
        <div className="flex items-center justify-between px-4 py-3" style={{
          background: 'rgba(212,175,55,0.06)',
          borderBottom: '1px solid rgba(212,175,55,0.18)',
        }}>
          <div className="flex items-center gap-3">
            <div className="w-2 h-2 rounded-full flex-shrink-0 animate-pulse" style={{
              background: allReady ? '#34d399' : '#ffb84d',
              boxShadow: `0 0 8px ${allReady ? 'rgba(52,211,153,0.5)' : 'rgba(255,184,77,0.5)'}`,
            }} />
            <p className="text-[10px] font-medium tracking-[0.3em] uppercase" style={{ color: '#d4af37' }}>
              Pre-Warm Sources — {ownerName}
            </p>
          </div>
          <span className="text-[9px] font-mono tabular-nums" style={{ color: 'rgba(212,175,55,0.5)' }}>
            {elapsedSec}s
          </span>
        </div>

        {/* ── Site Slots ── */}
        <div className="px-4 py-3 space-y-2">
          {sites.map((site, i) => (
            <div key={site.name} className="rounded-lg overflow-hidden" style={{
              border: `1px solid ${statuses[i] === 'blocked' ? 'rgba(248,113,113,0.3)' : 'rgba(212,175,55,0.15)'}`,
              background: 'rgba(15,12,8,0.9)',
            }}>
              {/* Site header row */}
              <div className="flex items-center justify-between px-3 py-2" style={{
                borderBottom: statuses[i] === 'loading' || statuses[i] === 'loaded'
                  ? '1px solid rgba(212,175,55,0.1)'
                  : 'none',
              }}>
                <div className="flex items-center gap-2">
                  <div className="w-1.5 h-1.5 rounded-full" style={{
                    background: statusColor(statuses[i]),
                    boxShadow: `0 0 6px ${statusColor(statuses[i])}40`,
                  }} />
                  <span className="text-[10px] font-medium" style={{ color: '#f5e6c8' }}>
                    {site.name}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[8px] tracking-[0.2em] uppercase" style={{ color: statusColor(statuses[i]) }}>
                    {statusLabel(statuses[i])}
                  </span>
                  {statuses[i] === 'blocked' && (
                    <button
                      onClick={() => handleManualOpen(i)}
                      className="px-2.5 py-1 rounded text-[9px] tracking-wider uppercase transition-all"
                      style={{
                        color: '#60a5fa',
                        border: '1px solid rgba(96,165,250,0.4)',
                        background: 'rgba(96,165,250,0.08)',
                        cursor: 'pointer',
                      }}
                    >
                      Open →
                    </button>
                  )}
                </div>
              </div>

              {/* Iframe — only shown for loading/loaded states */}
              {(statuses[i] === 'loading' || statuses[i] === 'loaded') && (
                <div style={{ position: 'relative', width: '100%', height: '220px', overflow: 'hidden' }}>
                  <iframe
                    src={site.url}
                    title={`Pre-warm: ${site.name}`}
                    onLoad={() => handleIframeLoad(i)}
                    onError={() => handleIframeError(i)}
                    sandbox="allow-scripts allow-same-origin allow-forms"
                    style={{
                      width: '100%',
                      height: '100%',
                      border: 'none',
                      borderRadius: '0 0 8px 8px',
                      background: '#0a0a0a',
                    }}
                  />
                  {statuses[i] === 'loading' && (
                    <div style={{
                      position: 'absolute',
                      inset: 0,
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      background: 'rgba(10,10,10,0.85)',
                      pointerEvents: 'none',
                    }}>
                      <span className="text-[10px] tracking-wider animate-pulse" style={{ color: '#ffb84d' }}>
                        Loading {site.name}…
                      </span>
                    </div>
                  )}
                </div>
              )}

              {/* URL display for blocked/opened */}
              {(statuses[i] === 'blocked' || statuses[i] === 'opened') && (
                <div className="px-3 py-1.5">
                  <span className="text-[8px] font-mono truncate block" style={{ color: 'rgba(245,230,200,0.35)' }}>
                    {site.url}
                  </span>
                </div>
              )}
            </div>
          ))}
        </div>

        {/* ── Footer: Continue Button ── */}
        <div className="px-4 py-3 flex items-center justify-between" style={{
          borderTop: '1px solid rgba(212,175,55,0.12)',
          background: 'rgba(212,175,55,0.03)',
        }}>
          <p className="text-[9px] leading-relaxed" style={{ color: 'rgba(245,230,200,0.45)' }}>
            {allReady
              ? 'All sites checked. Solve any CAPTCHAs above, then continue.'
              : 'Waiting for sites to load… blocked sites will show an "Open" button.'}
          </p>
          <button
            onClick={handleContinue}
            className="px-5 py-2 rounded-lg text-[10px] font-medium tracking-[0.25em] uppercase transition-all"
            style={{
              color: '#0a0a0a',
              background: 'linear-gradient(135deg, #d4af37, #b8941e)',
              boxShadow: '0 0 12px rgba(212,175,55,0.25)',
              cursor: 'pointer',
              border: 'none',
            }}
          >
            Sites Warmed — Continue
          </button>
        </div>
      </div>
    </div>
  );
}
