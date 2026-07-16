"use client";

import { useState, useEffect, useCallback } from "react";

interface Lead {
  apn: string;
  item: string;
  purchasePrice: number;
  surplus: number;
  county: string;
  auctionDate: string | null;
}

interface DateEntryProps {
  selectedLead: Lead | null;
  onDateConfirmed: (date: string) => void;
  lastEnteredDate: string | null;
}

export default function DateEntry({
  selectedLead,
  onDateConfirmed,
  lastEnteredDate,
}: DateEntryProps) {
  const [inputValue, setInputValue] = useState<string>("");
  const [warning, setWarning] = useState<string>("");
  const [hasInteracted, setHasInteracted] = useState<boolean>(false);

  // Auto-populate with lastEnteredDate when it changes or on mount
  useEffect(() => {
    if (lastEnteredDate !== null && lastEnteredDate.length > 0) {
      setInputValue(lastEnteredDate);
      setWarning("");
      setHasInteracted(false);
    }
  }, [lastEnteredDate]);

  // Reset input when selectedLead changes
  useEffect(() => {
    if (lastEnteredDate !== null && lastEnteredDate.length > 0) {
      setInputValue(lastEnteredDate);
    } else {
      setInputValue("");
    }
    setWarning("");
    setHasInteracted(false);
  }, [selectedLead, lastEnteredDate]);

  const isDigitsOnly = (value: string): boolean => {
    return /^\d*$/.test(value);
  };

  const validateDate = useCallback((value: string): { valid: boolean; message: string } => {
    if (value.length === 0) {
      return { valid: false, message: "" };
    }

    if (!isDigitsOnly(value)) {
      return { valid: false, message: "Only numeric digits (0–9) are allowed." };
    }

    if (value.length < 8) {
      return { valid: false, message: `Enter exactly 8 digits (MMDDYYYY). Currently ${value.length} digit${value.length === 1 ? "" : "s"}.` };
    }

    if (value.length > 8) {
      return { valid: false, message: "Too many digits. Enter exactly 8 digits (MMDDYYYY)." };
    }

    // Parse MMDDYYYY
    const monthStr = value.substring(0, 2);
    const dayStr = value.substring(2, 4);
    const yearStr = value.substring(4, 8);

    const month = parseInt(monthStr, 10);
    const day = parseInt(dayStr, 10);
    const year = parseInt(yearStr, 10);

    if (month < 1 || month > 12) {
      return { valid: false, message: `Invalid month "${monthStr}". Month must be 01–12.` };
    }

    if (year < 1900 || year > 2099) {
      return { valid: false, message: `Invalid year "${yearStr}". Year must be 1900–2099.` };
    }

    // Days in month validation
    const daysInMonth = [31, 28, 31, 30, 31, 30, 31, 31, 30, 31, 30, 31];
    const isLeapYear = (year % 4 === 0 && year % 100 !== 0) || year % 400 === 0;
    if (isLeapYear) {
      daysInMonth[1] = 29;
    }

    const maxDay = daysInMonth[month - 1];
    if (day < 1 || day > maxDay) {
      return {
        valid: false,
        message: `Invalid day "${dayStr}" for month ${monthStr}. Must be 01–${String(maxDay).padStart(2, "0")}.`,
      };
    }

    return { valid: true, message: "" };
  }, []);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const raw = e.target.value;

    // Strip any non-digit characters silently
    const digitsOnly = raw.replace(/\D/g, "");

    // Cap at 8 digits
    const capped = digitsOnly.substring(0, 8);

    setInputValue(capped);
    setHasInteracted(true);

    if (capped.length === 0) {
      setWarning("");
    } else if (capped.length === 8) {
      const validation = validateDate(capped);
      setWarning(validation.valid ? "" : validation.message);
    } else {
      // While typing, only show a soft hint, not a hard warning
      setWarning("");
    }
  };

  const handleBlur = () => {
    if (!hasInteracted) return;

    if (inputValue.length === 0) {
      setWarning("");
      return;
    }

    const validation = validateDate(inputValue);
    if (!validation.valid && validation.message.length > 0) {
      setWarning(validation.message);
    } else {
      setWarning("");
    }
  };

  const handleConfirm = () => {
    const validation = validateDate(inputValue);
    if (validation.valid) {
      onDateConfirmed(inputValue);
    } else {
      setWarning(validation.message || "Please enter a valid 8-digit date (MMDDYYYY).");
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleConfirm();
    }
  };

  const isReady = inputValue.length === 8 && validateDate(inputValue).valid;

  const formatDisplayPreview = (value: string): string => {
    if (value.length === 0) return "";
    const parts: string[] = [];
    if (value.length >= 2) {
      parts.push(value.substring(0, 2));
    } else {
      parts.push(value.substring(0, value.length));
      return parts.join("");
    }
    if (value.length >= 4) {
      parts.push(value.substring(2, 4));
    } else {
      parts.push(value.substring(2, value.length));
      return parts.join("/");
    }
    if (value.length > 4) {
      parts.push(value.substring(4, value.length));
    }
    return parts.join("/");
  };

  return (
    <div
      style={{
        display: "flex",
        flexDirection: "column",
        gap: "12px",
        padding: "20px",
        backgroundColor: "#2d2d2d",
        border: "1px solid #444",
        borderRadius: "8px",
        fontFamily:
          "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif",
        maxWidth: "400px",
        width: "100%",
        boxShadow: "0 2px 8px rgba(0,0,0,0.3)",
      }}
    >
      {/* Header */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "4px",
        }}
      >
        <div
          style={{
            fontSize: "15px",
            fontWeight: 600,
            color: "#e0e0e0",
          }}
        >
          Enter Date
        </div>
        <div
          style={{
            fontSize: "12px",
            color: "#999",
          }}
        >
          Format: MMDDYYYY (8 digits, no slashes)
        </div>
      </div>

      {/* Selected lead context */}
      {selectedLead !== null && (
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            gap: "2px",
            padding: "8px 10px",
            backgroundColor: "#252525",
            borderRadius: "6px",
            border: "1px solid #3a3a3a",
          }}
        >
          <div
            style={{
              fontSize: "11px",
              color: "#888",
              textTransform: "uppercase",
              letterSpacing: "0.5px",
            }}
          >
            Selected Lead
          </div>
          <div
            style={{
              fontSize: "13px",
              color: "#ccc",
            }}
          >
            APN: {selectedLead.apn} &middot; Item: {selectedLead.item} &middot;{" "}
            {selectedLead.county}
          </div>
        </div>
      )}

      {/* Input field */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: "6px",
        }}
      >
        <label
          htmlFor="date-entry-input"
          style={{
            fontSize: "12px",
            fontWeight: 500,
            color: "#bbb",
          }}
        >
          Date (MMDDYYYY)
        </label>
        <input
          id="date-entry-input"
          type="text"
          inputMode="numeric"
          autoComplete="off"
          placeholder="MMDDYYYY"
          value={inputValue}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          maxLength={8}
          style={{
            padding: "10px 12px",
            fontSize: "18px",
            fontWeight: 600,
            fontFamily: "'Segoe UI', 'Consolas', monospace",
            letterSpacing: "2px",
            backgroundColor: "#1e1e1e",
            color: warning.length > 0 ? "#ff6b6b" : "#e0e0e0",
            border: "1px solid",
            borderColor:
              warning.length > 0
                ? "#ff4444"
                : isReady
                ? "#4caf50"
                : "#555",
            borderRadius: "6px",
            outline: "none",
            transition: "border-color 0.15s ease, color 0.15s ease",
            width: "100%",
            boxSizing: "border-box",
          }}
          onFocus={(e) => {
            if (warning.length === 0) {
              e.currentTarget.style.borderColor = "#0078d4";
            }
          }}
          aria-describedby={
            warning.length > 0 ? "date-entry-warning" : undefined
          }
          aria-invalid={warning.length > 0}
        />

        {/* Preview formatted date */}
        {inputValue.length > 0 && (
          <div
            style={{
              fontSize: "13px",
              color: isReady ? "#4caf50" : "#888",
              fontFamily: "'Segoe UI', sans-serif",
              letterSpacing: "0.5px",
            }}
          >
            {isReady ? "✓ " : ""}
            {formatDisplayPreview(inputValue)}
            {inputValue.length < 8 && (
              <span style={{ color: "#666", marginLeft: "6px" }}>
                ({8 - inputValue.length} digit{8 - inputValue.length === 1 ? "" : "s"} remaining)
              </span>
            )}
          </div>
        )}

        {/* Warning message */}
        {warning.length > 0 && (
          <div
            id="date-entry-warning"
            role="alert"
            style={{
              display: "flex",
              alignItems: "flex-start",
              gap: "6px",
              padding: "8px 10px",
              backgroundColor: "rgba(255, 68, 68, 0.1)",
              border: "1px solid rgba(255, 68, 68, 0.3)",
              borderRadius: "6px",
              fontSize: "12px",
              color: "#ff6b6b",
              lineHeight: "1.4",
            }}
          >
            <span
              style={{
                flexShrink: 0,
                fontSize: "14px",
                lineHeight: "1.2",
              }}
            >
              ⚠
            </span>
            <span>{warning}</span>
          </div>
        )}
      </div>

      {/* Confirm button */}
      <button
        onClick={handleConfirm}
        disabled={!isReady}
        style={{
          padding: "10px 20px",
          fontSize: "14px",
          fontWeight: 600,
          fontFamily:
            "'Segoe UI', -apple-system, BlinkMacSystemFont, 'Roboto', sans-serif",
          cursor: isReady ? "pointer" : "not-allowed",
          backgroundColor: isReady ? "#0078d4" : "#3a3a3a",
          color: isReady ? "#fff" : "#888",
          border: "1px solid",
          borderColor: isReady ? "#0078d4" : "#555",
          borderRadius: "6px",
          transition:
            "background-color 0.15s ease, border-color 0.15s ease, opacity 0.15s ease",
          userSelect: "none",
          width: "100%",
        }}
        onMouseEnter={(e) => {
          if (isReady) {
            e.currentTarget.style.backgroundColor = "#1a86d9";
          }
        }}
        onMouseLeave={(e) => {
          if (isReady) {
            e.currentTarget.style.backgroundColor = "#0078d4";
          }
        }}
        aria-label="Confirm date entry"
      >
        Confirm Date
      </button>

      {/* Last entered date reference */}
      {lastEnteredDate !== null && lastEnteredDate.length === 8 && (
        <div
          style={{
            fontSize: "11px",
            color: "#777",
            textAlign: "center",
          }}
        >
          Last entered: {formatDisplayPreview(lastEnteredDate)}
        </div>
      )}
    </div>
  );
}
