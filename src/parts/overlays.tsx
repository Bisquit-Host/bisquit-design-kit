import { Dialog as Modal } from "@base-ui/react/dialog";
import { AlertDialog as Alert } from "@base-ui/react/alert-dialog";
import { Menu } from "@base-ui/react/menu";
import { Popover as Floating } from "@base-ui/react/popover";
import { Tooltip as Hint } from "@base-ui/react/tooltip";
import { Icon } from "../components/basics.tsx";
import { useKit } from "../components/provider.tsx";
import { Button } from "./surfaces.tsx";
import { classes, section } from "./styles.tsx";

export const Dialog = Modal.Root;
export const DialogTrigger = Modal.Trigger;
export const DialogClose = Modal.Close;
export const AlertDialog = Alert.Root;
export const AlertDialogTrigger = Alert.Trigger;
export const Sheet = Modal.Root;

type Panel = Omit<Modal.Popup.Props, "className"> & {
  className?: string;
  showCloseButton?: boolean;
};
type Side = "top" | "bottom" | "left" | "right";

function PanelContent({
  slot,
  layout,
  children,
  className,
  showCloseButton = true,
  ...props
}: Panel & { slot: string; layout: string }) {
  const { t } = useKit();
  return (
    <Modal.Portal>
      <Modal.Backdrop
        data-slot={slot + "-overlay"}
        className={classes(
          "fixed inset-0 z-50",
          slot === "sheet" &&
            "bg-black/10 supports-backdrop-filter:backdrop-blur-xs transition-opacity data-starting-style:opacity-0 data-ending-style:opacity-0",
        )}
      />
      <Modal.Popup
        data-slot={slot + "-content"}
        className={classes("fixed z-50 bg-overlay outline-none", layout, className)}
        {...props}
      >
        {children}
        {showCloseButton && (
          <Modal.Close
            render={
              <Button
                variant="ghost"
                size="icon-sm"
                className="absolute top-4 right-4"
                aria-label={t.close}
              />
            }
          >
            <Icon name="close" />
          </Modal.Close>
        )}
      </Modal.Popup>
    </Modal.Portal>
  );
}

const centered =
  "top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 grid w-full gap-6 p-6 data-nested-dialog-open:pointer-events-none data-nested-dialog-open:scale-95 data-nested-dialog-open:opacity-0";
export function DialogContent(props: Panel) {
  return (
    <PanelContent
      slot="dialog"
      layout={centered + " max-w-[calc(100%-2rem)] sm:max-w-md text-sm"}
      {...props}
    />
  );
}
export function AlertDialogContent({
  size = "default",
  ...props
}: Panel & { size?: "default" | "sm" }) {
  return (
    <PanelContent
      slot="alert-dialog"
      showCloseButton={false}
      data-size={size}
      layout={
        centered +
        " group/alert-dialog-content data-[size=default]:max-w-xs data-[size=sm]:max-w-xs data-[size=default]:sm:max-w-lg"
      }
      {...props}
    />
  );
}
const sides = {
  left: "inset-y-0 left-0 h-full w-3/4 border-r sm:max-w-sm data-starting-style:-translate-x-10 data-ending-style:-translate-x-10",
  right:
    "inset-y-0 right-0 h-full w-3/4 border-l sm:max-w-sm data-starting-style:translate-x-10 data-ending-style:translate-x-10",
  top: "inset-x-0 top-0 h-auto border-b data-starting-style:-translate-y-10 data-ending-style:-translate-y-10",
  bottom:
    "inset-x-0 bottom-0 h-auto border-t data-starting-style:translate-y-10 data-ending-style:translate-y-10",
};
export function SheetContent({ side = "right", ...props }: Panel & { side?: Side }) {
  return (
    <PanelContent
      slot="sheet"
      data-side={side}
      layout={classes(
        "flex flex-col gap-4 bg-clip-padding text-sm shadow-lg transition duration-200 data-starting-style:opacity-0 data-ending-style:opacity-0",
        sides[side],
      )}
      {...props}
    />
  );
}
export const DialogHeader = section("dialog-header", "flex flex-col gap-2");
export const DialogFooter = section(
  "dialog-footer",
  "flex flex-col-reverse gap-2 sm:flex-row sm:justify-end",
);
export const AlertDialogHeader = section(
  "alert-dialog-header",
  "grid grid-rows-[auto_1fr] place-items-center gap-1.5 text-center sm:group-data-[size=default]/alert-dialog-content:place-items-start sm:group-data-[size=default]/alert-dialog-content:text-left",
);
export const AlertDialogFooter = section(
  "alert-dialog-footer",
  "flex flex-col-reverse gap-2 group-data-[size=sm]/alert-dialog-content:grid group-data-[size=sm]/alert-dialog-content:grid-cols-2 sm:flex-row sm:justify-end",
);
export const SheetHeader = section("sheet-header", "gap-1.5 p-4 flex flex-col");
export const SheetFooter = section("sheet-footer", "gap-2 p-4 mt-auto flex flex-col");
export function DialogTitle({ className, ...props }: Modal.Title.Props) {
  return (
    <Modal.Title
      data-slot="dialog-title"
      className={classes("leading-none font-medium", className)}
      {...props}
    />
  );
}
export function AlertDialogTitle({ className, ...props }: Modal.Title.Props) {
  return (
    <Modal.Title
      data-slot="alert-dialog-title"
      className={classes("text-lg font-medium", className)}
      {...props}
    />
  );
}
export function SheetTitle({ className, ...props }: Modal.Title.Props) {
  return (
    <Modal.Title
      data-slot="sheet-title"
      className={classes("text-text font-medium", className)}
      {...props}
    />
  );
}
export function DialogDescription({ className, ...props }: Modal.Description.Props) {
  return (
    <Modal.Description
      data-slot="dialog-description"
      className={classes(
        "text-text-muted text-sm *:[a]:hover:text-text *:[a]:underline *:[a]:underline-offset-3",
        className,
      )}
      {...props}
    />
  );
}
export function AlertDialogDescription({ className, ...props }: Modal.Description.Props) {
  return (
    <DialogDescription
      data-slot="alert-dialog-description"
      className={classes("text-balance md:text-pretty", className)}
      {...props}
    />
  );
}
export const SheetDescription = DialogDescription;
// An async confirmation stays open until its owner closes it.
export const AlertDialogAction = Button;
export function AlertDialogCancel(props: Modal.Close.Props) {
  return <Modal.Close render={<Button variant="outline" />} {...props} />;
}

type Placement = Pick<Floating.Positioner.Props, "align" | "alignOffset" | "side" | "sideOffset">;
export const Popover = Floating.Root;
export const PopoverTrigger = Floating.Trigger;
export function PopoverContent({
  align = "start",
  side = "bottom",
  sideOffset = 4,
  alignOffset,
  className,
  ...props
}: Floating.Popup.Props & Placement) {
  return (
    <Floating.Portal>
      <Floating.Positioner className="isolate z-50" {...{ align, side, sideOffset, alignOffset }}>
        <Floating.Popup
          data-slot="popover-content"
          className={classes(
            "bg-overlay text-text flex flex-col gap-4 p-4 text-sm w-72 origin-(--transform-origin) outline-hidden",
            className,
          )}
          {...props}
        />
      </Floating.Positioner>
    </Floating.Portal>
  );
}
export const Tooltip = Hint.Root;
export function TooltipTrigger(props: Hint.Trigger.Props) {
  return <Hint.Trigger data-slot="tooltip-trigger" {...props} />;
}
export function TooltipContent({
  side = "top",
  sideOffset = 4,
  align,
  alignOffset,
  className,
  ...props
}: Hint.Popup.Props & Placement) {
  return (
    <Hint.Portal>
      <Hint.Positioner className="isolate z-50" {...{ align, side, sideOffset, alignOffset }}>
        <Hint.Popup
          data-slot="tooltip-content"
          className={classes("bq-tip w-fit max-w-xs", className)}
          {...props}
        />
      </Hint.Positioner>
    </Hint.Portal>
  );
}
export const DropdownMenu = Menu.Root;
export function DropdownMenuTrigger(props: Menu.Trigger.Props) {
  return <Menu.Trigger data-slot="dropdown-menu-trigger" {...props} />;
}
export function DropdownMenuContent({
  align = "start",
  side = "bottom",
  sideOffset = 4,
  alignOffset,
  className,
  ...props
}: Menu.Popup.Props & Placement) {
  return (
    <Menu.Portal>
      <Menu.Positioner
        className="isolate z-50 outline-none"
        {...{ align, side, sideOffset, alignOffset }}
      >
        <Menu.Popup
          data-slot="dropdown-menu-content"
          className={classes(
            "bg-overlay text-text min-w-32 p-1 max-h-(--available-height) w-(--anchor-width) origin-(--transform-origin) overflow-x-hidden overflow-y-auto outline-none data-closed:overflow-hidden",
            className,
          )}
          {...props}
        />
      </Menu.Positioner>
    </Menu.Portal>
  );
}
const item =
  "relative flex cursor-default items-center gap-2 rounded-sm px-2 py-1.5 text-sm outline-hidden select-none focus:bg-raised focus:text-text data-disabled:pointer-events-none data-disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*='size-'])]:size-4";
export function DropdownMenuItem({
  variant = "default",
  className,
  ...props
}: Menu.Item.Props & { variant?: "default" | "destructive" }) {
  return (
    <Menu.Item
      data-slot="dropdown-menu-item"
      data-variant={variant}
      className={classes(
        item,
        variant === "destructive"
          ? "text-danger focus:text-danger focus:bg-danger/10 dark:focus:bg-danger/20 *:[svg]:text-danger"
          : "focus:**:text-text",
        className,
      )}
      {...props}
    />
  );
}
export function DropdownMenuCheckboxItem({
  children,
  className,
  ...props
}: Menu.CheckboxItem.Props) {
  return (
    <Menu.CheckboxItem className={classes(item, "pr-8", className)} {...props}>
      {children}
      <Menu.CheckboxItemIndicator className="absolute right-2">
        <Icon name="check" />
      </Menu.CheckboxItemIndicator>
    </Menu.CheckboxItem>
  );
}
export function DropdownMenuSeparator({ className, ...props }: Menu.Separator.Props) {
  return <Menu.Separator className={classes("bg-border -mx-1 my-1 h-px", className)} {...props} />;
}
export const DropdownMenuGroup = Menu.Group;
