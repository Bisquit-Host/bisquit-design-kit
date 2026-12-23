import { Input as Native } from "@base-ui/react/input";
import { Checkbox as Check } from "@base-ui/react/checkbox";
import { Switch as Toggle } from "@base-ui/react/switch";
import { Select as List } from "@base-ui/react/select";
import { type ComponentProps, type ReactNode, useState } from "react";
import { Icon } from "../components/basics.tsx";
import { useKit } from "../components/provider.tsx";
import { classes, section } from "./styles.tsx";

export function Label({ className, ...props }: ComponentProps<"label">) {
  return (
    <label
      data-slot="label"
      className={classes(
        "flex items-center gap-2 text-sm leading-none font-medium select-none peer-disabled:opacity-50 peer-disabled:cursor-not-allowed",
        className,
      )}
      {...props}
    />
  );
}

const field =
  "w-full min-w-0 bg-[var(--control-fill,var(--bq-raised))] border-raised-hover rounded-lg border-0 px-2.5 text-base md:text-sm transition-[color,box-shadow] placeholder:text-text-muted outline-none focus-visible:border-action focus-visible:ring-action/50 focus-visible:ring-[3px] aria-invalid:ring-[3px] aria-invalid:ring-danger/20 dark:aria-invalid:ring-danger/40 aria-invalid:border-danger disabled:cursor-not-allowed disabled:opacity-50";
export function Input({ className, ...props }: ComponentProps<"input">) {
  return (
    <Native
      data-slot="input"
      className={classes(
        field,
        "h-10 py-1 file:h-7 file:text-sm file:font-medium file:text-text file:inline-flex file:border-0 disabled:pointer-events-none",
        className,
      )}
      {...props}
    />
  );
}
export function Textarea({ className, ...props }: ComponentProps<"textarea">) {
  return (
    <textarea
      data-slot="textarea"
      className={classes(field, "flex field-sizing-content min-h-16 py-2", className)}
      {...props}
    />
  );
}

export function DecoratedInput({
  prefix,
  suffix,
  type,
  className,
  ...props
}: Omit<ComponentProps<"input">, "prefix"> & { prefix?: ReactNode; suffix?: ReactNode }) {
  const { t } = useKit();
  const [visible, setVisible] = useState(false);
  const password = type === "password";
  return (
    <div className="relative">
      {prefix && (
        <div className="pointer-events-none absolute top-1/2 left-3 -translate-y-1/2">{prefix}</div>
      )}
      <Input
        {...props}
        type={password && visible ? "text" : type}
        className={classes(prefix && "pl-10", (suffix || password) && "pr-10", className)}
      />
      {password ? (
        <button
          type="button"
          disabled={props.disabled}
          aria-label={visible ? t.hidePassword : t.showPassword}
          className="text-text-muted hover:text-text focus-visible:ring-action/50 absolute top-1/2 right-2 -translate-y-1/2 rounded-sm p-1 transition-colors outline-none focus-visible:ring-[3px]"
          onClick={() => setVisible(!visible)}
        >
          <Icon name={visible ? "hide" : "show"} size={16} />
        </button>
      ) : (
        suffix && <div className="absolute top-1/2 right-3 -translate-y-1/2">{suffix}</div>
      )}
    </div>
  );
}

export function Switch({
  className,
  size = "default",
  ...props
}: Toggle.Root.Props & { size?: "default" | "sm" }) {
  return (
    <Toggle.Root
      data-slot="switch"
      data-size={size}
      className={classes(
        "bq-switch focus-visible:ring-action/50 focus-visible:ring-3 peer data-disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <Toggle.Thumb render={<span />} />
    </Toggle.Root>
  );
}
export function Checkbox({ className, ...props }: Check.Root.Props) {
  return (
    <Check.Root
      data-slot="checkbox"
      className={classes(
        "bq-check focus-visible:ring-action/50 focus-visible:ring-3 peer disabled:opacity-50",
        className,
      )}
      {...props}
    >
      <Check.Indicator keepMounted>
        <svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
          <path d={props.indeterminate ? "M3 7h8" : "M2.5 7.5l3 3 6-6.5"} />
        </svg>
      </Check.Indicator>
    </Check.Root>
  );
}

export const NumberField = section("number-field", "grid gap-1.5");
export const NumberFieldContent = section(
  "number-content",
  "relative has-data-[slot=increment]:*:data-[slot=input]:pr-5 has-data-[slot=decrement]:*:data-[slot=input]:pl-5",
);
function Step({
  increase,
  children,
  className,
  ...props
}: ComponentProps<"button"> & { increase?: boolean }) {
  const { t } = useKit();
  return (
    <button
      type="button"
      aria-label={increase ? t.more : t.less}
      data-slot={increase ? "increment" : "decrement"}
      className={classes(
        "absolute top-1/2 -translate-y-1/2 p-3 disabled:cursor-not-allowed disabled:opacity-20",
        increase ? "right-0" : "left-0",
        className,
      )}
      {...props}
    >
      {children ?? <Icon name={increase ? "add" : "remove"} size={16} />}
    </button>
  );
}
export const NumberFieldIncrement = (props: ComponentProps<"button">) => (
  <Step increase {...props} />
);
export const NumberFieldDecrement = (props: ComponentProps<"button">) => <Step {...props} />;
export function NumberFieldInput({ className, ...props }: ComponentProps<"input">) {
  return (
    <input
      data-slot="input"
      className={classes(
        "flex h-10 w-full rounded-lg border-0 border-raised-hover bg-[var(--control-fill,var(--bq-raised))] py-2 text-sm text-center ring-offset-page placeholder:text-text-muted focus-visible:outline-hidden focus-visible:ring-2 focus-visible:ring-action focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50",
        className,
      )}
      {...props}
    />
  );
}

// A disappearing option must not submit a replacement value.
export function Select({
  onValueChange,
  ...props
}: Omit<List.Root.Props<string>, "onValueChange"> & {
  onValueChange?: (value: string, details: List.Root.ChangeEventDetails) => void;
}) {
  return (
    <List.Root
      {...props}
      onValueChange={(value, details) => {
        if (value !== null) onValueChange?.(value, details);
      }}
    />
  );
}
export const NullableSelect = List.Root;
export function SelectGroup({ className, ...props }: List.Group.Props) {
  return (
    <List.Group
      data-slot="select-group"
      className={classes("scroll-my-1 p-1", className)}
      {...props}
    />
  );
}
export function SelectLabel({ className, ...props }: List.GroupLabel.Props) {
  return (
    <List.GroupLabel
      data-slot="select-label"
      className={classes("text-text-muted px-2 py-1.5 text-xs", className)}
      {...props}
    />
  );
}
export function SelectValue({ className, ...props }: List.Value.Props) {
  return (
    <List.Value
      data-slot="select-value"
      className={classes("flex flex-1 text-left", className)}
      {...props}
    />
  );
}
export function SelectTrigger({
  size = "default",
  children,
  className,
  ...props
}: List.Trigger.Props & { size?: "default" | "sm" }) {
  return (
    <List.Trigger
      data-slot="select-trigger"
      data-size={size}
      className={classes(
        field,
        "flex w-fit items-center justify-between gap-1.5 py-2 pr-2 text-sm whitespace-nowrap data-placeholder:text-text-muted dark:hover:bg-raised-hover/50 disabled:cursor-not-allowed data-[size=default]:h-10 data-[size=sm]:h-8 *:data-[slot=select-value]:line-clamp-1 *:data-[slot=select-value]:flex *:data-[slot=select-value]:items-center *:data-[slot=select-value]:gap-1.5 [&_svg:not([class*='size-'])]:size-4 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      {children}
      <List.Icon className="text-text-muted">
        <Icon name="expand" size={16} />
      </List.Icon>
    </List.Trigger>
  );
}
export function SelectContent({
  align = "start",
  side = "bottom",
  sideOffset = 4,
  alignOffset,
  alignItemWithTrigger = false,
  children,
  className,
  ...props
}: List.Popup.Props &
  Pick<
    List.Positioner.Props,
    "align" | "side" | "sideOffset" | "alignOffset" | "alignItemWithTrigger"
  >) {
  const arrow = "bg-overlay z-10 flex cursor-default items-center justify-center py-1 w-full";
  return (
    <List.Portal>
      <List.Positioner
        className="isolate z-50"
        {...{ side, sideOffset, align, alignOffset, alignItemWithTrigger }}
      >
        <List.Popup
          data-slot="select-content"
          className={classes(
            "bg-overlay text-text min-w-36 relative isolate z-50 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto",
            className,
          )}
          {...props}
        >
          <List.ScrollUpArrow className={classes(arrow, "top-0 rotate-180")}>
            <Icon name="expand" size={16} />
          </List.ScrollUpArrow>
          <List.List>{children}</List.List>
          <List.ScrollDownArrow className={classes(arrow, "bottom-0")}>
            <Icon name="expand" size={16} />
          </List.ScrollDownArrow>
        </List.Popup>
      </List.Positioner>
    </List.Portal>
  );
}
export function SelectItem({ children, className, ...props }: List.Item.Props) {
  return (
    <List.Item
      data-slot="select-item"
      className={classes(
        "focus:bg-[var(--control-fill,var(--bq-raised))] focus:text-text focus:**:text-text gap-2 rounded-sm py-1.5 pr-8 pl-2 text-sm [&_svg:not([class*='size-'])]:size-4 relative flex w-full cursor-default items-center outline-hidden select-none data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
    >
      <List.ItemText className="flex flex-1 items-center gap-2 shrink-0 whitespace-nowrap">
        {children}
      </List.ItemText>
      <List.ItemIndicator className="pointer-events-none absolute right-2 flex size-4 items-center justify-center">
        <Icon name="check" size={16} />
      </List.ItemIndicator>
    </List.Item>
  );
}
export function SelectSeparator({ className, ...props }: List.Separator.Props) {
  return (
    <List.Separator
      data-slot="select-separator"
      className={classes("bg-border -mx-1 my-1 h-px pointer-events-none", className)}
      {...props}
    />
  );
}
