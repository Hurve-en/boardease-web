export type ButtonVariant = "primary" | "secondary" | "ghost" | "danger";
export type ButtonSize = "md" | "lg";

export type ButtonStyle = {
  variant?: ButtonVariant;
  /** md is 32px (headers, toolbars), lg is 40px (forms). */
  size?: ButtonSize;
  className?: string;
};

/** Button styling for elements that aren't <Button>, such as links. */
export function buttonClass({ variant = "primary", size = "md", className }: ButtonStyle = {}) {
  return ["be-button", `is-${variant}`, `is-${size}`, className].filter(Boolean).join(" ");
}
