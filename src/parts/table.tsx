import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from "react";
import { useVirtualizer } from "@tanstack/react-virtual";
import { useKit } from "../components/provider.tsx";
import { Icon } from "../components/basics.tsx";
import { Button, Skeleton } from "./surfaces.tsx";
import { DropdownMenu, DropdownMenuTrigger, DropdownMenuContent } from "./overlays.tsx";
import { classes } from "./styles.tsx";

function Table({
  className,
  layout,
  ...props
}: React.ComponentProps<"table"> & { layout?: "summary" | "identity" | "selectable" }) {
  const table = useRef<HTMLTableElement>(null);
  // Reuse the column headings as labels when comparison columns fold into the row.
  useLayoutEffect(() => {
    const el = table.current;
    if (!el || el.hasAttribute("data-list")) return;
    const headings = Array.from(el.tHead?.rows[0]?.cells ?? [], (th) => ({
      label: th.querySelector(".sr-only") ? "" : (th.textContent?.trim() ?? ""),
      kind: th.dataset.kind,
    }));
    for (const body of el.tBodies) {
      for (const row of body.rows) {
        for (const cell of row.cells) {
          const heading = headings[cell.cellIndex];
          const label = heading?.label ?? "";
          cell.toggleAttribute("data-status", heading?.kind === "status");
          if (cell.dataset.label !== label) cell.dataset.label = label;
        }
      }
    }
  });
  return (
    <div
      data-slot="table-container"
      className="bq-table-box w-full min-w-0 rounded-xl bg-surface p-2"
    >
      <table
        data-slot="table"
        data-layout={layout}
        ref={table}
        className={classes("bq-table caption-bottom", className)}
        {...props}
      />
    </div>
  );
}

function TableHeader({ className, ...props }: React.ComponentProps<"thead">) {
  return <thead data-slot="table-header" className={className} {...props} />;
}

function TableBody({ className, ...props }: React.ComponentProps<"tbody">) {
  return <tbody data-slot="table-body" className={className} {...props} />;
}

function TableFooter({ className, ...props }: React.ComponentProps<"tfoot">) {
  return (
    <tfoot
      data-slot="table-footer"
      className={classes("bg-raised font-medium", className)}
      {...props}
    />
  );
}

function TableRow({ className, ...props }: React.ComponentProps<"tr">) {
  return <tr data-slot="table-row" className={className} {...props} />;
}

function TableHead({ className, ...props }: React.ComponentProps<"th">) {
  return (
    <th
      data-slot="table-head"
      scope="col"
      className={classes("align-middle", className)}
      {...props}
    />
  );
}

function TableCell({ className, ...props }: React.ComponentProps<"td">) {
  return <td data-slot="table-cell" className={classes("align-middle", className)} {...props} />;
}

function TableCaption({ className, ...props }: React.ComponentProps<"caption">) {
  return (
    <caption
      data-slot="table-caption"
      className={classes("text-text-muted mt-4 text-sm", className)}
      {...props}
    />
  );
}

export { Table, TableHeader, TableBody, TableFooter, TableHead, TableRow, TableCell, TableCaption };

export function TableLink({ className, ...props }: React.ComponentProps<"a">) {
  const { Link } = useKit();
  return <Link className={classes("bq-table-open", className)} {...props} />;
}
export const NameCell = ({ name, detail }: { name: React.ReactNode; detail?: React.ReactNode }) => (
  <div className="bq-name-cell">
    <div className="min-w-0">
      <div className="font-semibold text-text">{name}</div>
      {detail && <div className="text-[13px] leading-[18px] text-text-muted">{detail}</div>}
    </div>
  </div>
);
export const TableActions = ({ children }: { children: React.ReactNode }) => {
  const { t } = useKit();
  return (
    <DropdownMenu>
      <DropdownMenuTrigger
        render={<Button size="icon-sm" variant="ghost" aria-label={t.actions} />}
      >
        <Icon name="more" />
      </DropdownMenuTrigger>
      <DropdownMenuContent className="w-max max-w-72" align="end">
        {children}
      </DropdownMenuContent>
    </DropdownMenu>
  );
};
export const LoadingRows = () => (
  <div aria-busy="true" className="bg-surface rounded-xl p-2">
    {[60, 70, 50, 80, 65].map((width) => (
      <div key={width} className="flex items-center gap-8 px-3 h-[60px] in-data-dense:h-11">
        <div className="flex-1">
          <Skeleton className="h-4" style={{ width: width + "%" }} />
        </div>
        <Skeleton className="h-4 w-1/5" />
        <Skeleton className="h-4 w-1/6" />
      </div>
    ))}
  </div>
);

export function VirtualRows<T>({
  rows,
  rowHeight,
  rowKey,
  children,
  style,
  overscan = 10,
}: {
  rows: readonly T[];
  rowHeight: number;
  rowKey: (row: T) => string | number;
  children: (row: T, style: CSSProperties) => ReactNode;
  style?: CSSProperties;
  overscan?: number;
}) {
  const ref = useRef<HTMLDivElement>(null);
  const virtualizer = useVirtualizer({
    count: rows.length,
    getItemKey: (i) => rowKey(rows[i]),
    getScrollElement: () => ref.current,
    estimateSize: () => rowHeight,
    overscan,
  });
  return (
    <div ref={ref} style={style} className="overflow-auto">
      <div className="relative w-full" style={{ height: virtualizer.getTotalSize() }}>
        {virtualizer.getVirtualItems().map(({ index, size, start }) =>
          children(rows[index], {
            height: size,
            left: 0,
            top: 0,
            position: "absolute",
            transform: "translateY(" + start + "px)",
            width: "100%",
          }),
        )}
      </div>
    </div>
  );
}

/** Edit in place. The owner handles parsing, validation and the save on blur. */
export function InlineInput({
  className,
  onCancel,
  onKeyDown,
  ...props
}: React.ComponentProps<"input"> & { onCancel?: () => void }) {
  return (
    <input
      {...props}
      className={classes(
        "hover:border-raised-hover focus:border-action h-7 min-w-0 rounded-md border border-transparent bg-transparent px-1.5 outline-none [appearance:textfield] [&::-webkit-inner-spin-button]:appearance-none",
        className,
      )}
      onKeyDown={(event) => {
        onKeyDown?.(event);
        if (event.defaultPrevented) return;
        if (event.key === "Enter" && !event.nativeEvent.isComposing) event.currentTarget.blur();
        if (event.key === "Escape" && onCancel) {
          onCancel();
          event.currentTarget.blur();
        }
      }}
    />
  );
}
