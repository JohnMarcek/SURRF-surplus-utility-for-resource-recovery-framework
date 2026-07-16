"use client";

import { useCallback } from "react";

interface LeadOnlyToggleProps {
  leadOnlyMode: boolean;
  onToggle: (value: boolean) => void;
}

export default function LeadOnlyToggle({
  leadOnlyMode,
  onToggle,
}: LeadOnlyToggleProps) {
  const handleToggle = useCallback(() => {
    onToggle(!leadOnlyMode);
  }, [leadOnlyMode, onToggle]);

  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent<HTMLDivElement>) => {
      if (e.key === "Enter" || e.key === " ") {
        e.preventDefault();
        onToggle(!leadOnlyMode);
      }
    },
    [leadOnlyMode, onToggle]
  );

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "row",
        alignItems: "center",
        gap: "14px",
        padding: "16px 20px",
        backgroundColor: leadOnlyMode ? "rgba(255, 171, 0, 0.08)" : "#2d2d2d",
        border: "1px solid",
        borderColor: leadOnlyMode ? "rgba(255, 171, 0, 0.35)" : "#444",
        borderRadius: "8px",
        fontFamily:
          "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif",
        transition:
          "background-color 0.2s ease, border-color 0.2s ease",
        maxWidth: "480px",
        width: "100%",
        boxSizing: "border-box",
        userSelect: "none",
        boxShadow: "0 1px 4px rgba(0,0,0,0.25)",
      }}
    >
      {/* Toggle track + thumb */}
      <div
        role="switch"
        aria-checked={leadOnlyMode}
        aria-label="Lead-Only Mode toggle"
        tabIndex={0}
        onClick={handleToggle}
        onKeyDown={handleKeyDown}
        style={{
          position: "relative",
          width: "48px",
          height: "26px",
          minWidth: "48px",
          borderRadius: "13px",
          backgroundColor: leadOnlyMode ? "#ffab00" : "#555",
          cursor: "pointer",
          transition: "background-color 0.2s ease",
          boxShadow: leadOnlyMode
            ? "0 0 8px rgba(255, 171, 0, 0.3)"
            : "inset 0 1px 3px rgba(0,0,0,0.4)",
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.opacity = "0.85";
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.opacity = "1";
        }}
        onFocus={(e) => {
          e.currentTarget.style.outline = "2px solid #0078d4";
          e.currentTarget.style.outlineOffset = "2px";
        }}
        onBlur={(e) => {
          e.currentTarget.style.outline = "none";
          e.currentTarget.style.outlineOffset = "0px";
        }}
      >
        {/* Thumb */}
        <div
          style={{
            position: "absolute",
            top: "3px",
            left: leadOnlyMode ? "24px" : "3px",
            width: "20px",
            height: "20px",
            borderRadius: "50%",
            backgroundColor: "#fff",
            transition: "left 0.2s ease",
            boxShadow: "0 1px 3px rgba(0,0,0,0.4)",
          }}
        />
      </div>

      {/* Labels */}
      <div
        onClick={handleToggle}
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "3px",
          cursor: "pointer",
          flex: 1,
        }}
      >
        <div
          style={{
            display: "flex",
            flexDirection: "row",
            alignItems: "center",
            gap: "8px",
          }}
        >
          <span
            style={{
              fontSize: "14px",
              fontWeight: 600,
              color: leadOnlyMode ? "#ffab00" : "#e0e0e0",
              transition: "color 0.2s ease",
            }}
          >
            Lead-Only Mode
          </span>

          {/* Status badge */}
          <span
            style={{
              fontSize: "10px",
              fontWeight: 700,
              letterSpacing: "0.5px",
              textTransform: "uppercase",
              padding: "2px 7px",
              borderRadius: "4px",
              backgroundColor: leadOnlyMode
                ? "rgba(255, 171, 0, 0.2)"
                : "rgba(255, 255, 255, 0.08)",
              color: leadOnlyMode ? "#ffab00" : "#888",
              border: "1px solid",
              borderColor: leadOnlyMode
                ? "rgba(255, 171, 0, 0.3)"
                : "rgba(255, 255, 255, 0.1)",
              transition:
                "background-color 0.2s ease, color 0.2s ease, border-color 0.2s ease",
            }}
          >
            {leadOnlyMode ? "ON" : "OFF"}
          </span>
        </div>

        <span
          style={{
            fontSize: "12px",
            color: "#999",
            lineHeight: "1.4",
          }}
        >
          Disable case-build, outreach, and packet generation
        </span>

        {/* Active warning when ON */}
        {leadOnlyMode && (
          <span
            style={{
              fontSize: "11px",
              color: "#cc8800",
              lineHeight: "1.4",
              marginTop: "2px",
              display: "flex",
              alignItems: "center",
              gap: "4px",
            }}
          >
            <span style={{ fontSize: "13px" }}>⚠</span>
            Automation pipelines are suspended while this mode is active
          </span>
        )}
      </div>
    </div>
  );
}
