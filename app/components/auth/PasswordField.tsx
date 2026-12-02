"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { authInputClass, authLabelClass } from "./authStyles";

type PasswordFieldProps = Omit<React.InputHTMLAttributes<HTMLInputElement>, "type" | "className"> & {
  id: string;
  label: string;
};

export default function PasswordField({ id, label, ...props }: PasswordFieldProps) {
  const [visible, setVisible] = useState(false);

  return (
    <div>
      <label htmlFor={id} className={authLabelClass}>
        {label}
      </label>
      <div className="relative">
        <input id={id} type={visible ? "text" : "password"} {...props} className={`${authInputClass} pr-12`} />
        <button
          type="button"
          onClick={() => setVisible((value) => !value)}
          aria-label={visible ? `Hide ${label.toLowerCase()}` : `Show ${label.toLowerCase()}`}
          aria-pressed={visible}
          aria-controls={id}
          className="absolute right-2 top-1/2 grid h-9 w-9 -translate-y-1/2 place-items-center rounded-full text-(--be-text-muted) transition-[background-color,color] duration-(--be-dur-hover) hover:bg-white hover:text-(--be-text-primary)"
        >
          {visible ? <EyeOff size={17} aria-hidden="true" /> : <Eye size={17} aria-hidden="true" />}
        </button>
      </div>
    </div>
  );
}
