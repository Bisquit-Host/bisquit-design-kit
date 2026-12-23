import { clsx, twMerge, type ClassValue } from "cn";
import type { ComponentProps } from "react";

export const classes = (...inputs: ClassValue[]) => twMerge(clsx(inputs));

export function section(slot: string, style: string) {
  return function Section({ className, ...props }: ComponentProps<"div">) {
    return <div data-slot={slot} className={classes(style, className)} {...props} />;
  };
}
