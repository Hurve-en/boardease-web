import type { ComponentPropsWithRef, ReactNode } from "react";

type FieldProps = {
  /** Id of the control. The error and hint ids derive from it. */
  id: string;
  label: ReactNode;
  error?: string;
  hint?: ReactNode;
  /** Show the "*" marker. The control still needs `required` itself. */
  requiredMark?: boolean;
  /** Applied to the wrapper, for spacing and grid placement. */
  className?: string;
};

/** Visible label, control, hint and error. Use <Input> unless the control isn't an input. */
export function Field({ id, label, error, hint, requiredMark, className, children }: FieldProps & { children: ReactNode }) {
  return (
    <div className={className}>
      <label htmlFor={id} className="be-label">
        {label}
        {requiredMark && <span aria-hidden="true"> *</span>}
      </label>
      {children}
      {hint && (
        <p id={`${id}-hint`} className="be-field-hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={`${id}-error`} className="be-field-error">
          {error}
        </p>
      )}
    </div>
  );
}

/** aria wiring and styling shared by inputs and selects inside a <Field>. */
export function controlProps({
  id,
  error,
  hint,
  className,
  describedBy,
  invalid,
}: {
  id: string;
  error?: string;
  hint?: ReactNode;
  className?: string;
  describedBy?: string;
  invalid?: boolean;
}) {
  return {
    id,
    "aria-invalid": invalid ?? Boolean(error),
    "aria-describedby": [hint && `${id}-hint`, error && `${id}-error`, describedBy].filter(Boolean).join(" ") || undefined,
    className: ["be-input", className].filter(Boolean).join(" "),
  };
}

type InputProps = Omit<ComponentPropsWithRef<"input">, "id" | "className"> &
  FieldProps & { inputClassName?: string };

export default function Input({
  id,
  label,
  error,
  hint,
  requiredMark,
  className,
  inputClassName,
  "aria-describedby": describedBy,
  "aria-invalid": invalid,
  ...props
}: InputProps) {
  return (
    <Field id={id} label={label} error={error} hint={hint} requiredMark={requiredMark} className={className}>
      <input
        {...props}
        {...controlProps({
          id,
          error,
          hint,
          describedBy,
          invalid: invalid === undefined ? undefined : Boolean(invalid),
          className: inputClassName,
        })}
      />
    </Field>
  );
}
