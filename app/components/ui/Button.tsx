import type { ComponentPropsWithRef } from "react";
import { buttonClass, type ButtonStyle } from "./button-class";

export default function Button({
  variant,
  size,
  className,
  type = "button",
  ...props
}: ComponentPropsWithRef<"button"> & ButtonStyle) {
  return <button type={type} className={buttonClass({ variant, size, className })} {...props} />;
}
