import { useState, FormEvent } from "react";

// ─── Types ────────────────────────────────────────────────────────────────────

export interface ClaimantFormData {
  claimantName: string;
  claimantAddress: string;
  claimantPhone: string;
  claimantEmail: string;
  parcelNumber: string;
  caseNumber: string;
}

interface ClaimantIntakeFormProps {
  onSubmit: (data: ClaimantFormData) => void;
}

// ─── Validation ───────────────────────────────────────────────────────────────

type FormErrors = Partial<Record<keyof ClaimantFormData, string>>;

function validate(data: ClaimantFormData): FormErrors {
  const errors: FormErrors = {};

  if (!data.claimantName.trim())
    errors.claimantName = "Claimant name is required.";

  if (!data.claimantAddress.trim())
    errors.claimantAddress = "Address is required.";

  if (!data.claimantPhone.trim()) {
    errors.claimantPhone = "Phone number is required.";
  } else if (!/^\+?[\d\s\-().]{7,20}$/.test(data.claimantPhone)) {
    errors.claimantPhone = "Enter a valid phone number.";
  }

  if (!data.claimantEmail.trim()) {
    errors.claimantEmail = "Email is required.";
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.claimantEmail)) {
    errors.claimantEmail = "Enter a valid email address.";
  }

  if (!data.parcelNumber.trim())
    errors.parcelNumber = "Parcel number is required.";

  if (!data.caseNumber.trim())
    errors.caseNumber = "Case number is required.";

  return errors;
}

// ─── Component ────────────────────────────────────────────────────────────────

const INITIAL_STATE: ClaimantFormData = {
  claimantName: "",
  claimantAddress: "",
  claimantPhone: "",
  claimantEmail: "",
  parcelNumber: "",
  caseNumber: "",
};

export default function ClaimantIntakeForm({ onSubmit }: ClaimantIntakeFormProps) {
  const [formData, setFormData] = useState<ClaimantFormData>(INITIAL_STATE);
  const [errors, setErrors] = useState<FormErrors>({});
  const [submitted, setSubmitted] = useState(false);

  // Controlled input handler
  function handleChange(
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    // Clear error for field as user types
    if (errors[name as keyof ClaimantFormData]) {
      setErrors((prev) => ({ ...prev, [name]: undefined }));
    }
  }

  function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const validationErrors = validate(formData);

    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    setSubmitted(true);
    onSubmit(formData);
  }

  function handleReset() {
    setFormData(INITIAL_STATE);
    setErrors({});
    setSubmitted(false);
  }

  // ─── Field config (DRY render) ──────────────────────────────────────────────

  const fields: {
    id: keyof ClaimantFormData;
    label: string;
    type?: string;
    placeholder: string;
    autoComplete?: string;
  }[] = [
    {
      id: "claimantName",
      label: "Claimant Name",
      type: "text",
      placeholder: "Full legal name",
      autoComplete: "name",
    },
    {
      id: "claimantAddress",
      label: "Claimant Address",
      type: "text",
      placeholder: "Street, City, State, ZIP",
      autoComplete: "street-address",
    },
    {
      id: "claimantPhone",
      label: "Phone Number",
      type: "tel",
      placeholder: "(555) 000-0000",
      autoComplete: "tel",
    },
    {
      id: "claimantEmail",
      label: "Email Address",
      type: "email",
      placeholder: "claimant@example.com",
      autoComplete: "email",
    },
    {
      id: "parcelNumber",
      label: "Parcel Number",
      type: "text",
      placeholder: "e.g. 12-34-567-890",
    },
    {
      id: "caseNumber",
      label: "Case Number",
      type: "text",
      placeholder: "e.g. CASE-2026-00001",
    },
  ];

  // ─── Success state ──────────────────────────────────────────────────────────

  if (submitted) {
    return (
      <div style={styles.card}>
        <div style={styles.successBanner}>
          <span style={styles.successIcon}>✓</span>
          <div>
            <p style={styles.successTitle}>Intake Form Submitted</p>
            <p style={styles.successSub}>
              Case <strong>{formData.caseNumber}</strong> has been recorded for{" "}
              <strong>{formData.claimantName}</strong>.
            </p>
          </div>
        </div>
        <button onClick={handleReset} style={styles.resetBtn}>
          Submit Another Claim
        </button>
      </div>
    );
  }

  // ─── Form ───────────────────────────────────────────────────────────────────

  return (
    <div style={styles.card}>
      {/* Header */}
      <div style={styles.header}>
        <div style={styles.headerAccent} />
        <div>
          <h2 style={styles.title}>Claimant Intake Form</h2>
          <p style={styles.subtitle}>
            Complete all required fields to open a new claim.
          </p>
        </div>
      </div>

      <form onSubmit={handleSubmit} noValidate>
        <div style={styles.grid}>
          {fields.map((field) => (
            <div
              key={field.id}
              style={
                field.id === "claimantAddress"
                  ? { ...styles.fieldGroup, ...styles.fullWidth }
                  : styles.fieldGroup
              }
            >
              <label htmlFor={field.id} style={styles.label}>
                {field.label}
                <span style={styles.required}> *</span>
              </label>
              <input
                id={field.id}
                name={field.id}
                type={field.type || "text"}
                value={formData[field.id]}
                onChange={handleChange}
                placeholder={field.placeholder}
                autoComplete={field.autoComplete}
                aria-invalid={!!errors[field.id]}
                aria-describedby={
                  errors[field.id] ? `${field.id}-error` : undefined
                }
                style={{
                  ...styles.input,
                  ...(errors[field.id] ? styles.inputError : {}),
                }}
              />
              {errors[field.id] && (
                <p id={`${field.id}-error`} style={styles.errorText} role="alert">
                  {errors[field.id]}
                </p>
              )}
            </div>
          ))}
        </div>

        {/* Actions */}
        <div style={styles.actions}>
          <button type="button" onClick={handleReset} style={styles.cancelBtn}>
            Clear
          </button>
          <button type="submit" style={styles.submitBtn}>
            Submit Claim
          </button>
        </div>
      </form>
    </div>
  );
}

// ─── Inline Styles (dashboard-compatible, dark-aware) ─────────────────────────

const styles: Record<string, React.CSSProperties> = {
  card: {
    background: "var(--card-bg, #1a1f2e)",
    border: "1px solid var(--border-color, #2d3348)",
    borderRadius: "12px",
    padding: "28px 32px",
    maxWidth: "780px",
    width: "100%",
    fontFamily: "'DM Sans', 'Segoe UI', sans-serif",
    color: "var(--text-primary, #e8eaf0)",
    boxShadow: "0 4px 24px rgba(0,0,0,0.3)",
  },
  header: {
    display: "flex",
    alignItems: "flex-start",
    gap: "14px",
    marginBottom: "28px",
  },
  headerAccent: {
    width: "4px",
    height: "48px",
    borderRadius: "4px",
    background: "linear-gradient(180deg, #c9a84c 0%, #8b6914 100%)",
    flexShrink: 0,
    marginTop: "2px",
  },
  title: {
    margin: 0,
    fontSize: "1.25rem",
    fontWeight: 600,
    letterSpacing: "-0.01em",
    color: "var(--text-primary, #e8eaf0)",
  },
  subtitle: {
    margin: "4px 0 0",
    fontSize: "0.85rem",
    color: "var(--text-muted, #7a8099)",
  },
  grid: {
    display: "grid",
    gridTemplateColumns: "repeat(2, 1fr)",
    gap: "18px 24px",
  },
  fullWidth: {
    gridColumn: "1 / -1",
  },
  fieldGroup: {
    display: "flex",
    flexDirection: "column",
    gap: "6px",
  },
  label: {
    fontSize: "0.8rem",
    fontWeight: 500,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    color: "var(--text-muted, #7a8099)",
  },
  required: {
    color: "#e05c5c",
  },
  input: {
    background: "var(--input-bg, #111523)",
    border: "1px solid var(--border-color, #2d3348)",
    borderRadius: "8px",
    padding: "10px 14px",
    fontSize: "0.93rem",
    color: "var(--text-primary, #e8eaf0)",
    outline: "none",
    transition: "border-color 0.15s ease",
    width: "100%",
    boxSizing: "border-box" as const,
  },
  inputError: {
    borderColor: "#e05c5c",
    background: "rgba(224, 92, 92, 0.05)",
  },
  errorText: {
    margin: 0,
    fontSize: "0.78rem",
    color: "#e05c5c",
    lineHeight: 1.4,
  },
  actions: {
    display: "flex",
    justifyContent: "flex-end",
    gap: "12px",
    marginTop: "28px",
    paddingTop: "20px",
    borderTop: "1px solid var(--border-color, #2d3348)",
  },
  cancelBtn: {
    padding: "10px 22px",
    borderRadius: "8px",
    border: "1px solid var(--border-color, #2d3348)",
    background: "transparent",
    color: "var(--text-muted, #7a8099)",
    fontSize: "0.9rem",
    cursor: "pointer",
    fontFamily: "inherit",
    transition: "all 0.15s ease",
  },
  submitBtn: {
    padding: "10px 28px",
    borderRadius: "8px",
    border: "none",
    background: "linear-gradient(135deg, #c9a84c 0%, #8b6914 100%)",
    color: "#fff",
    fontSize: "0.9rem",
    fontWeight: 600,
    cursor: "pointer",
    fontFamily: "inherit",
    letterSpacing: "0.02em",
    transition: "opacity 0.15s ease",
    boxShadow: "0 2px 12px rgba(201,168,76,0.3)",
  },
  successBanner: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
    background: "rgba(80, 200, 120, 0.08)",
    border: "1px solid rgba(80, 200, 120, 0.25)",
    borderRadius: "8px",
    padding: "16px 20px",
    marginBottom: "20px",
  },
  successIcon: {
    width: "36px",
    height: "36px",
    borderRadius: "50%",
    background: "rgba(80, 200, 120, 0.2)",
    color: "#50c878",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    fontSize: "1.1rem",
    fontWeight: 700,
    flexShrink: 0,
    lineHeight: "36px",
    textAlign: "center",
  },
  successTitle: {
    margin: 0,
    fontWeight: 600,
    fontSize: "0.95rem",
    color: "#50c878",
  },
  successSub: {
    margin: "4px 0 0",
    fontSize: "0.85rem",
    color: "var(--text-muted, #7a8099)",
  },
  resetBtn: {
    padding: "9px 22px",
    borderRadius: "8px",
    border: "1px solid var(--border-color, #2d3348)",
    background: "transparent",
    color: "var(--text-muted, #7a8099)",
    fontSize: "0.88rem",
    cursor: "pointer",
    fontFamily: "inherit",
  },
};
