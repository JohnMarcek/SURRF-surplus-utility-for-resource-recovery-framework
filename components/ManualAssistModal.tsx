// src/components/ManualAssistModal.tsx
// SURF Manual Assist Modal — full spec implementation

"use client";

import React, { useEffect, useState, useRef, useCallback } from "react";

/* ────────────────────────────────────────────────────────────
   Types
──────────────────────────────────────────────────────────── */

export type LogSeverity = "DEBUG" | "INFO" | "WARN" | "ERROR" | "CRITICAL";

export interface SurfLogEvent {
  id: string;
  type: LogSeverity;
  message: string;
  timestamp: number;
  source: string;
  data?: Record<string, unknown>;
}

export interface ManualAssistPayload {
  challengeUrl: string;
  taskId: string;
  attemptNumber: number;
  context: string;
}

export interface ManualAssistResult {
  html: string;
  taskId: string;
  submittedAt: number;
  timeToSolveMs: number;
}

type AssistState = "idle" | "waiting" | "submitting" | "success" | "error";

interface Props {
  logEvent: SurfLogEvent | null;
  onContinue: (result: ManualAssistResult) => Promise<void> | void;
  onDismiss?: () => void;
  timeoutMs?: number;
}

/* ────────────────────────────────────────────────────────────
   Helpers
──────────────────────────────────────────────────────────── */

const TRIGGER_PHRASE = "Manual assist required";

function extractPayload(event: SurfLogEvent): ManualAssistPayload | null {
  if (event.type !== "WARN") return null;
  if (!event.message.includes(TRIGGER_PHRASE)) return null;

  const d = event.data || {};

  return {
    challengeUrl:
      (d.challengeUrl as string) ||
      (d.url as string) ||
      "",
    taskId:
      (d.taskId as string) ||
      event.id,
    attemptNumber:
      (d.attemptNumber as number) || 1,
    context:
      (d.context as string) ||
      event.message,
  };
}

function validateHtml(html: string): { valid: boolean; reason?: string } {
  const trimmed = html.trim();
  if (!trimmed) return { valid: false, reason: "HTML cannot be empty." };
  if (trimmed.length < 20) return { valid: false, reason: "HTML too short." };
  if (!/<[a-zA-Z]/.test(trimmed))
    return { valid: false, reason: "No HTML tags detected." };

  const lower = trimmed.toLowerCase();
  const blocked = [
    "cf-challenge",
    "g-recaptcha",
    "h-captcha",
    "turnstile",
    "just a moment",
  ];
  for (const marker of blocked) {
    if (lower.includes(marker)) {
      return { valid: false, reason: `Challenge still present: ${marker}` };
    }
  }

  return { valid: true };
}

/* ────────────────────────────────────────────────────────────
   Component
──────────────────────────────────────────────────────────── */

export default function ManualAssistModal({
  logEvent,
  onContinue,
  onDismiss,
  timeoutMs = 300000,
}: Props) {
  const [state, setState] = useState<AssistState>("idle");
  const [payload, setPayload] = useState<ManualAssistPayload | null>(null);
  const [html, setHtml] = useState("");
  const [error, setError] = useState("");
  const [openedAt, setOpenedAt] = useState<number>(0);
  const [elapsed, setElapsed] = useState(0);

  const timerRef = useRef<NodeJS.Timeout | null>(null);
  const timeoutRef = useRef<NodeJS.Timeout | null>(null);
  const textareaRef = useRef<HTMLTextAreaElement | null>(null);

  /* ── Trigger detection ── */

  useEffect(() => {
    if (!logEvent) return;
    if (state !== "idle") return;

    const extracted = extractPayload(logEvent);
    if (!extracted) return;

    setPayload(extracted);
    setHtml("");
    setError("");
    setOpenedAt(Date.now());
    setState("waiting");
  }, [logEvent, state]);

  /* ── Elapsed timer ── */

  useEffect(() => {
    if (state !== "waiting") return;

    timerRef.current = setInterval(() => {
      setElapsed(Date.now() - openedAt);
    }, 1000);

    return () => {
      if (timerRef.current) clearInterval(timerRef.current);
    };
  }, [state, openedAt]);

  /* ── Timeout ── */

  useEffect(() => {
    if (state !== "waiting") return;

    timeoutRef.current = setTimeout(() => {
      setError("Assist timed out. You may still submit.");
    }, timeoutMs);

    return () => {
      if (timeoutRef.current) clearTimeout(timeoutRef.current);
    };
  }, [state, timeoutMs]);

  /* ── Keyboard shortcuts ── */

  useEffect(() => {
    if (state === "idle") return;

    function handleKey(e: KeyboardEvent) {
      if (e.key === "Escape") handleDismiss();
      if ((e.ctrlKey || e.metaKey) && e.key === "Enter") handleSubmit();
    }

    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  });

  /* ── Submit handler ── */

  const handleSubmit = useCallback(async () => {
    if (!payload) return;

    const validation = validateHtml(html);
    if (!validation.valid) {
      setError(validation.reason || "Invalid HTML");
      setState("error");
      return;
    }

    setState("submitting");

    const result: ManualAssistResult = {
      html: html.trim(),
      taskId: payload.taskId,
      submittedAt: Date.now(),
      timeToSolveMs: Date.now() - openedAt,
    };

    try {
      await onContinue(result);
      setState("success");
      setTimeout(() => reset(), 1500);
    } catch (err: any) {
      setError(err?.message || "Submission failed");
      setState("error");
    }
  }, [html, payload, openedAt, onContinue]);

  const handleDismiss = useCallback(() => {
    reset();
    onDismiss?.();
  }, [onDismiss]);

  function reset() {
    setState("idle");
    setPayload(null);
    setHtml("");
    setError("");
    setElapsed(0);
  }

  if (state === "idle") return null;

  /* ── UI ── */

  return (
    <div style={overlay}>
      <div style={modal}>
        {state === "success" ? (
          <div style={successBox}>Verification Resuming...</div>
        ) : (
          <>
            <h3>Manual Assist Required</h3>
            <p>{payload?.context}</p>

            <div style={urlBox}>
              <a
                href={payload?.challengeUrl}
                target="_blank"
                rel="noopener noreferrer"
              >
                {payload?.challengeUrl}
              </a>
            </div>

            <textarea
              ref={textareaRef}
              value={html}
              onChange={(e) => {
                setHtml(e.target.value);
                if (state === "error") setState("waiting");
              }}
              placeholder="Paste unlocked HTML here..."
              style={textarea}
            />

            {error && <div style={errorBox}>{error}</div>}

            <div style={footer}>
              <span>{Math.floor(elapsed / 1000)}s elapsed</span>
              <div>
                <button onClick={handleDismiss}>Dismiss</button>
                <button onClick={handleSubmit} disabled={state === "submitting"}>
                  {state === "submitting" ? "Submitting..." : "Continue"}
                </button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );
}

/* ── Minimal styling ── */

const overlay: React.CSSProperties = {
  position: "fixed",
  inset: 0,
  background: "rgba(0,0,0,0.7)",
  display: "flex",
  justifyContent: "center",
  alignItems: "center",
  zIndex: 9999,
};

const modal: React.CSSProperties = {
  background: "#1e293b",
  padding: 24,
  width: 600,
  borderRadius: 8,
  color: "#e2e8f0",
};

const textarea: React.CSSProperties = {
  width: "100%",
  minHeight: 160,
  marginTop: 12,
  padding: 10,
  background: "#0f172a",
  color: "#fff",
  border: "1px solid #334155",
  borderRadius: 6,
};

const footer: React.CSSProperties = {
  marginTop: 16,
  display: "flex",
  justifyContent: "space-between",
  alignItems: "center",
};

const urlBox: React.CSSProperties = {
  background: "#0f172a",
  padding: 8,
  borderRadius: 6,
  marginBottom: 12,
};

const errorBox: React.CSSProperties = {
  marginTop: 8,
  color: "#f87171",
};

const successBox: React.CSSProperties = {
  textAlign: "center",
  padding: 40,
};