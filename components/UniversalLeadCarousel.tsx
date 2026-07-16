"use client";

/**
 * SURRF Universal Lead Carousel
 *
 * Displays UniversalLead cards from any state. Drop-in replacement for
 * LeadCarousel.tsx when multi-state leads are loaded.
 *
 * Shows: Owner Name, Surplus, County/State, APN (if available),
 * Sale Date, Parse Confidence badge.
 */

import { useState } from "react";
import type { UniversalLead } from "@/lib/universal";

interface UniversalLeadCarouselProps {
  leads: UniversalLead[];
  onSelectLead: (lead: UniversalLead, index: number) => void;
  selectedIndex?: number;
}

export default function UniversalLeadCarousel({
  leads,
  onSelectLead,
  selectedIndex,
}: UniversalLeadCarouselProps) {
  const [pageIndex, setPageIndex] = useState(0);
  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(leads.length / pageSize));
  const clamped = Math.min(pageIndex, totalPages - 1);
  const start = clamped * pageSize;
  const end = Math.min(start + pageSize, leads.length);
  const current = leads.slice(start, end);

  const fmt = (v: number) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", minimumFractionDigits: 2 }).format(v);

  const confColor = (c: string) =>
    c === 'HIGH' ? '#4ade80' : c === 'MEDIUM' ? '#fbbf24' : '#f87171';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 12, width: '100%', padding: '12px 0' }}>
      {/* Pagination top */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button
          onClick={() => setPageIndex(p => Math.max(0, p - 1))}
          disabled={clamped === 0}
          style={{
            padding: '8px 16px', fontSize: 12, fontWeight: 600, cursor: clamped === 0 ? 'not-allowed' : 'pointer',
            backgroundColor: clamped === 0 ? '#2a2a2a' : 'rgba(212,175,55,0.15)', color: clamped === 0 ? '#555' : '#d4af37',
            border: '1px solid', borderColor: clamped === 0 ? '#444' : 'rgba(212,175,55,0.3)', borderRadius: 6,
            fontFamily: "'Segoe UI', sans-serif", userSelect: 'none', transition: 'all 0.15s',
          }}
        >▲ Prev 10</button>
        <span style={{ fontSize: 11, color: '#888', fontFamily: "'Segoe UI', sans-serif", userSelect: 'none' }}>
          Page {clamped + 1} of {totalPages} · {leads.length === 0 ? 0 : start + 1}–{end} of {leads.length}
        </span>
        <button
          onClick={() => setPageIndex(p => Math.min(totalPages - 1, p + 1))}
          disabled={clamped >= totalPages - 1}
          style={{
            padding: '8px 16px', fontSize: 12, fontWeight: 600,
            cursor: clamped >= totalPages - 1 ? 'not-allowed' : 'pointer',
            backgroundColor: clamped >= totalPages - 1 ? '#2a2a2a' : 'rgba(212,175,55,0.15)',
            color: clamped >= totalPages - 1 ? '#555' : '#d4af37',
            border: '1px solid', borderColor: clamped >= totalPages - 1 ? '#444' : 'rgba(212,175,55,0.3)',
            borderRadius: 6, fontFamily: "'Segoe UI', sans-serif", userSelect: 'none', transition: 'all 0.15s',
          }}
        >▼ Next 10</button>
      </div>

      {/* Cards */}
      <div style={{ display: 'flex', flexWrap: 'wrap', gap: 10, justifyContent: 'center', width: '100%', minHeight: 160 }}>
        {current.length === 0 ? (
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '100%', minHeight: 140, color: '#666', fontSize: 13 }}>
            No leads loaded. Use the intake panel above to import a surplus list.
          </div>
        ) : (
          current.map((lead, idx) => {
            const globalIdx = start + idx;
            const isSelected = selectedIndex === globalIdx;
            return (
              <div
                key={`${lead.ownerName || lead.apn}-${globalIdx}`}
                onClick={() => onSelectLead(lead, globalIdx)}
                role="button"
                tabIndex={0}
                onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onSelectLead(lead, globalIdx); } }}
                style={{
                  display: 'flex', flexDirection: 'column', gap: 4,
                  padding: '12px 14px', minWidth: 200, maxWidth: 240, flex: '0 1 auto',
                  backgroundColor: isSelected ? '#1a2e1a' : '#222',
                  border: `1px solid ${isSelected ? '#4ade80' : '#3a3a3a'}`,
                  borderRadius: 8, cursor: 'pointer', transition: 'all 0.15s',
                  fontFamily: "'Segoe UI', sans-serif", userSelect: 'none',
                  boxShadow: isSelected ? '0 0 12px rgba(74,222,128,0.15)' : '0 1px 3px rgba(0,0,0,0.3)',
                }}
                onMouseEnter={(e) => { if (!isSelected) { e.currentTarget.style.borderColor = 'rgba(212,175,55,0.5)'; e.currentTarget.style.backgroundColor = '#2a2a2a'; }}}
                onMouseLeave={(e) => { if (!isSelected) { e.currentTarget.style.borderColor = '#3a3a3a'; e.currentTarget.style.backgroundColor = '#222'; }}}
              >
                {/* Owner Name */}
                <div style={{ fontSize: 10, color: '#777', textTransform: 'uppercase', letterSpacing: 0.5 }}>
                  {lead.ownerName ? 'Owner' : 'Property ID'}
                </div>
                <div style={{ fontSize: 13, fontWeight: 600, color: '#e0e0e0', overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                  {lead.ownerName || lead.apn || 'Unknown'}
                </div>

                {/* Surplus */}
                <div style={{ fontSize: 10, color: '#777', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 4 }}>Surplus</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: '#4ade80' }}>
                  {lead.surplus > 0 ? fmt(lead.surplus) : '—'}
                </div>

                {/* County / State */}
                <div style={{ fontSize: 10, color: '#777', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 4 }}>Jurisdiction</div>
                <div style={{ fontSize: 12, color: '#bbb' }}>
                  {[lead.county, lead.state].filter(Boolean).join(', ') || 'Unknown'}
                </div>

                {/* APN if available */}
                {lead.apn && lead.ownerName && (
                  <>
                    <div style={{ fontSize: 10, color: '#777', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 4 }}>
                      {lead.state === 'TX' ? 'Account' : lead.state === 'FL' ? 'Property ID' : 'APN'}
                    </div>
                    <div style={{ fontSize: 11, color: '#999', fontFamily: 'monospace' }}>{lead.apn}</div>
                  </>
                )}

                {/* Sale Date */}
                {lead.saleDate && (
                  <>
                    <div style={{ fontSize: 10, color: '#777', textTransform: 'uppercase', letterSpacing: 0.5, marginTop: 4 }}>Sale Date</div>
                    <div style={{ fontSize: 11, color: '#999' }}>{lead.saleDate}</div>
                  </>
                )}

                {/* Confidence dot */}
                <div style={{ marginTop: 6, display: 'flex', alignItems: 'center', gap: 4 }}>
                  <div style={{ width: 6, height: 6, borderRadius: '50%', backgroundColor: confColor(lead._parseConfidence) }} />
                  <span style={{ fontSize: 9, color: '#666', textTransform: 'uppercase', letterSpacing: 1 }}>
                    {lead._parseConfidence}
                  </span>
                  <span style={{ fontSize: 9, color: '#555', marginLeft: 'auto' }}>
                    {lead._sourceFormat.replace(/_/g, ' ')}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
