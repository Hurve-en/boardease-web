"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";

type ConfirmSubmitProps = {
  action: (formData: FormData) => void | Promise<void>;
  /** Visible content of the first button. Its text is the accessible name. */
  trigger: ReactNode;
  /** Visible content of the button that submits the form. */
  confirm: ReactNode;
  /** Explains what confirming does. Labels the Confirm/Cancel pair. */
  prompt: ReactNode;
  /** Extra form content, e.g. hidden inputs. */
  children?: ReactNode;
  className?: string;
  triggerClassName: string;
  confirmClassName: string;
  cancelClassName: string;
  promptClassName?: string;
  actionsClassName?: string;
};

/**
 * Two-step submit: the first click arms the form and shows an explicit
 * Confirm + Cancel pair. It stays armed until confirmed, cancelled, Escape is
 * pressed, focus leaves the form or the pointer goes down outside it.
 */
export default function ConfirmSubmit({
  action,
  trigger,
  confirm,
  prompt,
  children,
  className,
  triggerClassName,
  confirmClassName,
  cancelClassName,
  promptClassName,
  actionsClassName,
}: ConfirmSubmitProps) {
  const [armed, setArmed] = useState(false);
  const formRef = useRef<HTMLFormElement>(null);
  const triggerRef = useRef<HTMLButtonElement>(null);
  const cancelRef = useRef<HTMLButtonElement>(null);
  const returnFocus = useRef(false);
  const promptId = useId();

  // Arming moves focus to the least destructive choice; cancelling returns it to the trigger.
  useEffect(() => {
    if (armed) {
      cancelRef.current?.focus();
    } else if (returnFocus.current) {
      returnFocus.current = false;
      triggerRef.current?.focus();
    }
  }, [armed]);

  useEffect(() => {
    if (!armed) return;
    function dismiss(event: PointerEvent) {
      if (!formRef.current?.contains(event.target as Node)) setArmed(false);
    }
    document.addEventListener("pointerdown", dismiss);
    return () => document.removeEventListener("pointerdown", dismiss);
  }, [armed]);

  function disarm(restoreFocus: boolean) {
    returnFocus.current = restoreFocus;
    setArmed(false);
  }

  return (
    <form
      ref={formRef}
      action={action}
      className={className}
      onKeyDown={(event) => {
        if (armed && event.key === "Escape") {
          event.preventDefault();
          disarm(true);
        }
      }}
      onBlur={(event) => {
        const next = event.relatedTarget as Node | null;
        if (armed && next && !event.currentTarget.contains(next)) disarm(false);
      }}
    >
      {children}
      {armed ? (
        <>
          <p id={promptId} className={promptClassName}>
            {prompt}
          </p>
          <div role="group" aria-labelledby={promptId} className={actionsClassName}>
            <button type="submit" className={confirmClassName}>
              {confirm}
            </button>
            <button ref={cancelRef} type="button" className={cancelClassName} onClick={() => disarm(true)}>
              Cancel
            </button>
          </div>
        </>
      ) : (
        <button ref={triggerRef} type="button" className={triggerClassName} onClick={() => setArmed(true)}>
          {trigger}
        </button>
      )}
    </form>
  );
}
