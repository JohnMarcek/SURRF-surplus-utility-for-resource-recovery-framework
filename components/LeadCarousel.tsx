"use client";

import { useState } from "react";

interface Lead {
  apn: string;
  item: string;
  purchasePrice: number;
  surplus: number;
  county: string;
  auctionDate: string | null;
}

interface LeadCarouselProps {
  leads: Lead[];
  onSelectLead: (lead: Lead) => void;
}

export default function LeadCarousel({ leads, onSelectLead }: LeadCarouselProps) {
  const [pageIndex, setPageIndex] = useState(0);

  const pageSize = 10;
  const totalPages = Math.max(1, Math.ceil(leads.length / pageSize));
  const clampedPageIndex = Math.min(pageIndex, totalPages - 1);
  const startIndex = clampedPageIndex * pageSize;
  const endIndex = Math.min(startIndex + pageSize, leads.length);
  const currentLeads = leads.slice(startIndex, endIndex);

  const formatCurrency = (value: number): string => {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency: "USD",
      minimumFractionDigits: 2,
      maximumFractionDigits: 2,
    }).format(value);
  };

  const handlePrevious = () => {
    setPageIndex((prev) => Math.max(0, prev - 1));
  };

  const handleNext = () => {
    setPageIndex((prev) => Math.min(totalPages - 1, prev + 1));
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "center",
        gap: "16px",
        width: "100%",
        padding: "16px 0",
      }}
    >
      {/* Previous 10 button (scroll up) */}
      <button
        onClick={handlePrevious}
        disabled={clampedPageIndex === 0}
        style={{
          padding: "10px 24px",
          fontSize: "14px",
          fontWeight: 600,
          cursor: clampedPageIndex === 0 ? "not-allowed" : "pointer",
          backgroundColor: clampedPageIndex === 0 ? "#3a3a3a" : "#0078d4",
          color: clampedPageIndex === 0 ? "#888" : "#fff",
          border: "1px solid",
          borderColor: clampedPageIndex === 0 ? "#555" : "#0078d4",
          borderRadius: "6px",
          transition: "background-color 0.15s ease, border-color 0.15s ease",
          fontFamily:
            "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif",
          userSelect: "none",
        }}
        aria-label="Previous 10 leads"
      >
        ▲ Previous 10
      </button>

      {/* Page indicator */}
      <div
        style={{
          fontSize: "13px",
          color: "#aaa",
          fontFamily:
            "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif",
          userSelect: "none",
        }}
      >
        Page {clampedPageIndex + 1} of {totalPages} &middot; Showing{" "}
        {leads.length === 0 ? 0 : startIndex + 1}–{endIndex} of {leads.length}
      </div>

      {/* Horizontal card row for the current page */}
      <div
        style={{
          display: "flex",
          flexDirection: "row",
          flexWrap: "wrap",
          gap: "12px",
          justifyContent: "center",
          width: "100%",
          minHeight: "160px",
          alignItems: "flex-start",
        }}
      >
        {currentLeads.length === 0 ? (
          <div
            style={{
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              width: "100%",
              minHeight: "140px",
              color: "#888",
              fontSize: "15px",
              fontFamily:
                "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif",
              userSelect: "none",
            }}
          >
            No leads to display
          </div>
        ) : (
          currentLeads.map((lead, idx) => (
            <div
              key={`${lead.apn}-${lead.item}-${startIndex + idx}`}
              onClick={() => onSelectLead(lead)}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  onSelectLead(lead);
                }
              }}
              aria-label={`Select lead APN ${lead.apn}, Item ${lead.item}`}
              style={{
                display: "flex",
                flexDirection: "column",
                gap: "6px",
                padding: "14px 16px",
                minWidth: "180px",
                maxWidth: "220px",
                flex: "0 1 auto",
                backgroundColor: "#2d2d2d",
                border: "1px solid #444",
                borderRadius: "8px",
                cursor: "pointer",
                transition:
                  "background-color 0.15s ease, border-color 0.15s ease, box-shadow 0.15s ease",
                fontFamily:
                  "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif",
                userSelect: "none",
                boxShadow: "0 1px 3px rgba(0,0,0,0.3)",
              }}
              onMouseEnter={(e) => {
                const el = e.currentTarget;
                el.style.backgroundColor = "#383838";
                el.style.borderColor = "#0078d4";
                el.style.boxShadow = "0 2px 8px rgba(0,120,212,0.3)";
              }}
              onMouseLeave={(e) => {
                const el = e.currentTarget;
                el.style.backgroundColor = "#2d2d2d";
                el.style.borderColor = "#444";
                el.style.boxShadow = "0 1px 3px rgba(0,0,0,0.3)";
              }}
              onFocus={(e) => {
                const el = e.currentTarget;
                el.style.backgroundColor = "#383838";
                el.style.borderColor = "#0078d4";
                el.style.boxShadow = "0 2px 8px rgba(0,120,212,0.3)";
              }}
              onBlur={(e) => {
                const el = e.currentTarget;
                el.style.backgroundColor = "#2d2d2d";
                el.style.borderColor = "#444";
                el.style.boxShadow = "0 1px 3px rgba(0,0,0,0.3)";
              }}
            >
              <div
                style={{
                  fontSize: "11px",
                  color: "#999",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                }}
              >
                APN
              </div>
              <div
                style={{
                  fontSize: "14px",
                  fontWeight: 600,
                  color: "#e0e0e0",
                  wordBreak: "break-all",
                }}
              >
                {lead.apn}
              </div>

              <div
                style={{
                  fontSize: "11px",
                  color: "#999",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  marginTop: "4px",
                }}
              >
                Item
              </div>
              <div
                style={{
                  fontSize: "13px",
                  color: "#ccc",
                }}
              >
                {lead.item}
              </div>

              <div
                style={{
                  fontSize: "11px",
                  color: "#999",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  marginTop: "4px",
                }}
              >
                Surplus
              </div>
              <div
                style={{
                  fontSize: "15px",
                  fontWeight: 700,
                  color: "#4caf50",
                }}
              >
                {formatCurrency(lead.surplus)}
              </div>

              <div
                style={{
                  fontSize: "11px",
                  color: "#999",
                  textTransform: "uppercase",
                  letterSpacing: "0.5px",
                  marginTop: "4px",
                }}
              >
                County
              </div>
              <div
                style={{
                  fontSize: "13px",
                  color: "#ccc",
                }}
              >
                {lead.county}
              </div>

              {lead.auctionDate !== null && (
                <>
                  <div
                    style={{
                      fontSize: "11px",
                      color: "#999",
                      textTransform: "uppercase",
                      letterSpacing: "0.5px",
                      marginTop: "4px",
                    }}
                  >
                    Auction Date
                  </div>
                  <div
                    style={{
                      fontSize: "13px",
                      color: "#ccc",
                    }}
                  >
                    {lead.auctionDate}
                  </div>
                </>
              )}
            </div>
          ))
        )}
      </div>

      {/* Next 10 button (scroll down) */}
      <button
        onClick={handleNext}
        disabled={clampedPageIndex >= totalPages - 1}
        style={{
          padding: "10px 24px",
          fontSize: "14px",
          fontWeight: 600,
          cursor:
            clampedPageIndex >= totalPages - 1 ? "not-allowed" : "pointer",
          backgroundColor:
            clampedPageIndex >= totalPages - 1 ? "#3a3a3a" : "#0078d4",
          color: clampedPageIndex >= totalPages - 1 ? "#888" : "#fff",
          border: "1px solid",
          borderColor:
            clampedPageIndex >= totalPages - 1 ? "#555" : "#0078d4",
          borderRadius: "6px",
          transition: "background-color 0.15s ease, border-color 0.15s ease",
          fontFamily:
            "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif",
          userSelect: "none",
        }}
        aria-label="Next 10 leads"
      >
        ▼ Next 10
      </button>
    </div>
  );
}
