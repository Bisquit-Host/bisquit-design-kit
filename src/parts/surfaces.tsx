import { Button as Press } from "@base-ui/react/button";
import { Avatar as Portrait } from "@base-ui/react/avatar";
import { Separator as Rule } from "@base-ui/react/separator";
import { useRender } from "@base-ui/react/use-render";
import { clsx } from "cn";
import type { ComponentProps } from "react";
import { Icon, Loader } from "../components/basics.tsx";
import { classes, section } from "./styles.tsx";

const buttons = {
  default: "bg-action text-on-action hover:bg-action-hover",
  outline: "bg-raised text-text hover:bg-raised-hover",
  secondary: "bg-raised text-text hover:bg-raised-hover",
  ghost:
    "hover:bg-raised hover:text-text dark:hover:bg-raised/50 aria-expanded:bg-raised aria-expanded:text-text",
  destructive:
    "bg-danger/10 hover:bg-danger/20 focus-visible:ring-danger/20 dark:focus-visible:ring-danger/40 dark:bg-danger/20 text-danger focus-visible:border-danger/40 dark:hover:bg-danger/30",
  link: "text-link underline-offset-4 hover:underline",
};
const sizes = {
  default: "h-10 gap-2 px-4",
  xs: "h-6 gap-1 rounded-[min(var(--radius-md),8px)] px-2 text-xs [&_svg:not([class*='size-'])]:size-3",
  sm: "h-8 gap-1.5 text-sm rounded-[min(var(--radius-md),10px)] px-2.5",
  lg: "h-12 gap-2 px-[22px] rounded-[14px] text-base",
  icon: "size-10",
  "icon-xs": "size-6 rounded-[min(var(--radius-md),8px)] [&_svg:not([class*='size-'])]:size-3",
  "icon-sm": "size-8 rounded-[min(var(--radius-md),10px)]",
  "icon-lg": "size-12",
};
type Appearance = { variant?: keyof typeof buttons; size?: keyof typeof sizes; className?: string };
export function buttonVariants({
  variant = "default",
  size = "default",
  className,
}: Appearance = {}) {
  return clsx(
    "kit-button focus-visible:ring-action/50 rounded-lg text-[15px] font-semibold focus-visible:ring-[3px] aria-invalid:ring-[3px] [&_svg:not([class*='size-'])]:size-[18px] inline-flex items-center justify-center whitespace-nowrap disabled:pointer-events-none disabled:opacity-60 data-success:opacity-100 [&_svg]:pointer-events-none shrink-0 [&_svg]:shrink-0 outline-none group/button select-none",
    buttons[variant],
    sizes[size],
    className,
  );
}

export function Button({
  loading,
  success,
  disabled,
  children,
  variant,
  size,
  className,
  ...props
}: Omit<Press.Props, "className"> & Appearance & { loading?: boolean; success?: boolean }) {
  return (
    <Press
      className={classes(buttonVariants({ variant, size, className }))}
      data-slot="button"
      aria-busy={loading}
      data-success={success || undefined}
      disabled={disabled || loading || success}
      {...props}
    >
      {loading === undefined && success === undefined ? (
        children
      ) : (
        <span className="bq-button-face">
          <span data-hidden={loading || success || undefined}>{children}</span>
          <span aria-hidden data-hidden={!loading || undefined}>
            {loading && <Loader />}
          </span>
          <span
            aria-hidden
            className="bq-button-done"
            data-hidden={!success || loading || undefined}
          >
            <Icon name="check" />
          </span>
        </span>
      )}
    </Press>
  );
}

const badges = {
  default: "bg-raised text-text [a]:hover:bg-raised/80",
  secondary: "bg-raised text-text [a]:hover:bg-raised/80",
  destructive:
    "bg-danger/10 [a]:hover:bg-danger/20 focus-visible:ring-danger/20 dark:focus-visible:ring-danger/40 text-danger dark:bg-danger/20",
  outline: "bg-raised text-text [a]:hover:bg-raised [a]:hover:text-text-muted",
  ghost: "hover:bg-raised hover:text-text-muted dark:hover:bg-raised/50",
  link: "text-link underline-offset-4 hover:underline",
  // States. In a table these become a dot and a word; the variants above stay tags.
  success: "bg-success/10 text-success",
  progress: "bg-progress/10 text-progress",
  attention: "bg-attention/10 text-attention",
  off: "bg-raised text-text-muted",
};
export function Badge({
  variant = "default",
  className,
  render,
  ...props
}: useRender.ComponentProps<"span"> & { variant?: keyof typeof badges }) {
  return useRender({
    defaultTagName: "span",
    render,
    state: { slot: "badge", variant },
    props: {
      ...props,
      className: classes(
        "h-5 gap-1 rounded-sm px-2 py-0.5 text-xs font-medium transition-all has-data-[icon=inline-end]:pr-1.5 has-data-[icon=inline-start]:pl-1.5 [&>svg]:size-3! inline-flex items-center justify-center w-fit whitespace-nowrap shrink-0 [&>svg]:pointer-events-none focus-visible:border-action focus-visible:ring-action/50 focus-visible:ring-[3px] aria-invalid:ring-danger/20 dark:aria-invalid:ring-danger/40 aria-invalid:border-danger transition-colors overflow-hidden group/badge",
        badges[variant],
        className,
      ),
    },
  });
}

export function Card({
  size = "default",
  className,
  ...props
}: ComponentProps<"div"> & { size?: "default" | "sm" }) {
  return (
    <div
      data-slot="card"
      data-size={size}
      className={classes(
        "bg-surface text-text gap-4 overflow-hidden rounded-xl py-5 text-sm transition-[background-color,border-color,box-shadow,transform] duration-200 ease-[var(--ease-out-quart)] has-[>img:first-child]:pt-0 data-[size=sm]:gap-4 data-[size=sm]:py-4 *:[img:first-child]:rounded-t-xl *:[img:last-child]:rounded-b-xl group/card flex flex-col",
        className,
      )}
      {...props}
    />
  );
}

export function Alert({
  variant = "default",
  className,
  ...props
}: ComponentProps<"div"> & { variant?: "default" | "destructive" }) {
  return (
    <div
      role="alert"
      data-slot="alert"
      data-tone={variant === "default" ? "attention" : variant}
      className={classes(
        "grid gap-0.5 px-4 text-left text-sm has-[>svg]:grid-cols-[auto_1fr] has-[>svg]:gap-x-2.5 *:[svg]:row-span-2 *:[svg]:translate-y-0.5 w-full relative group/alert",
        className,
      )}
      {...props}
    />
  );
}
export const CardHeader = section(
  "card-header",
  "gap-1 rounded-t-xl px-5 group-data-[size=sm]/card:px-4 [.border-b]:pb-6 group-data-[size=sm]/card:[.border-b]:pb-4 group/card-header @container/card-header grid auto-rows-min items-start has-data-[slot=card-action]:grid-cols-[1fr_auto] has-data-[slot=card-description]:grid-rows-[auto_auto]",
);
export const CardTitle = section(
  "card-title",
  "text-lg leading-normal font-semibold group-data-[size=sm]/card:text-sm",
);
export const CardDescription = section("card-description", "text-text-muted text-sm");
export const CardContent = section("card-content", "px-5 group-data-[size=sm]/card:px-4");
export const CardAction = section(
  "card-action",
  "col-start-2 row-span-2 row-start-1 self-start justify-self-end",
);
export const CardFooter = section(
  "card-footer",
  "rounded-b-xl px-5 group-data-[size=sm]/card:px-4 [.border-t]:pt-6 group-data-[size=sm]/card:[.border-t]:pt-4 flex items-center",
);
export const AlertTitle = section(
  "alert-title",
  "font-medium group-has-[>svg]/alert:col-start-2 [&_a]:hover:text-text [&_a]:underline [&_a]:underline-offset-3",
);
export const AlertDescription = section(
  "alert-description",
  "text-text-muted text-sm text-balance md:text-pretty [&_p:not(:last-child)]:mb-4 [&_a]:hover:text-text [&_a]:underline [&_a]:underline-offset-3",
);
export function Skeleton(props: ComponentProps<"div">) {
  return (
    <div
      aria-hidden
      data-slot="skeleton"
      {...props}
      className={classes("bg-raised rounded-md", props.className)}
    />
  );
}
export function Separator({ className, ...props }: Rule.Props) {
  return (
    <Rule
      data-slot="separator"
      className={classes(
        "bg-border shrink-0 data-[orientation=horizontal]:h-px data-[orientation=horizontal]:w-full data-[orientation=vertical]:w-px data-[orientation=vertical]:self-stretch",
        className,
      )}
      {...props}
    />
  );
}
export function Avatar({
  size = "default",
  className,
  ...props
}: Portrait.Root.Props & { size?: "default" | "sm" | "lg" }) {
  return (
    <Portrait.Root
      data-slot="avatar"
      data-size={size}
      className={classes(
        "size-8 rounded-full after:rounded-full data-[size=lg]:size-10 data-[size=sm]:size-6 after:border-border group/avatar relative flex shrink-0 select-none after:absolute after:inset-0 after:border after:mix-blend-darken dark:after:mix-blend-lighten",
        className,
      )}
      {...props}
    />
  );
}
export function AvatarImage({ className, ...props }: Portrait.Image.Props) {
  return (
    <Portrait.Image
      data-slot="avatar-image"
      className={classes("rounded-full aspect-square size-full object-cover", className)}
      {...props}
    />
  );
}
export function AvatarFallback({ className, ...props }: Portrait.Fallback.Props) {
  return (
    <Portrait.Fallback
      data-slot="avatar-fallback"
      className={classes(
        "bg-raised text-text-muted rounded-full flex size-full items-center justify-center text-sm group-data-[size=sm]/avatar:text-xs",
        className,
      )}
      {...props}
    />
  );
}
