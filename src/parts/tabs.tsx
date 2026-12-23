import { Tabs as Base } from "@base-ui/react/tabs";
import { Collapsible as Fold } from "@base-ui/react/collapsible";
import type { ReactNode } from "react";
import { classes } from "./styles.tsx";

export const Collapsible = Fold.Root;
export const CollapsibleTrigger = Fold.Trigger;
export const CollapsibleContent = Fold.Panel;
export function Tabs({ className, ...props }: Base.Root.Props) {
  return (
    <Base.Root
      data-slot="tabs"
      className={classes("gap-2 group/tabs flex data-[orientation=horizontal]:flex-col", className)}
      {...props}
    />
  );
}
export function TabsList({ className, children, ...props }: Base.List.Props) {
  return (
    <Base.List
      data-slot="tabs-list"
      className={classes(
        "relative rounded-[14px] p-1 bg-raised group-data-horizontal/tabs:h-10 text-text-muted inline-flex w-fit items-center justify-start group-data-[orientation=vertical]/tabs:h-fit group-data-[orientation=vertical]/tabs:flex-col",
        className,
      )}
      {...props}
    >
      {children}
      <Base.Indicator className="bq-tabs-highlight" />
    </Base.List>
  );
}
export function TabsTrigger({ className, ...props }: Base.Tab.Props) {
  return (
    <Base.Tab
      data-slot="tabs-trigger"
      className={classes(
        "relative z-1 gap-1.5 rounded-md px-3 py-1.5 text-sm font-semibold [&_svg:not([class*='size-'])]:size-4 focus-visible:ring-action/50 focus-visible:outline-action text-text/60 hover:text-text dark:text-text-muted dark:hover:text-text dark:data-active:text-text data-active:text-text inline-flex h-full flex-1 items-center justify-center whitespace-nowrap transition-colors duration-150 group-data-[orientation=vertical]/tabs:w-full group-data-[orientation=vertical]/tabs:justify-start focus-visible:ring-[3px] focus-visible:outline-1 disabled:pointer-events-none disabled:opacity-50 [&_svg]:pointer-events-none [&_svg]:shrink-0",
        className,
      )}
      {...props}
    />
  );
}
export function TabsContent({ className, ...props }: Base.Panel.Props) {
  return (
    <Base.Panel
      data-slot="tabs-content"
      className={classes("text-sm flex-1 outline-none", className)}
      {...props}
    />
  );
}

export type TabItem =
  | { name: string; title: string; icon: ReactNode; type?: never }
  | { type: "separator"; name: string; title?: never; icon?: never };
export function ExpandableTabs({
  tabs,
  activeTab,
  onTabChange,
  className,
}: {
  tabs: TabItem[];
  activeTab: number;
  onTabChange: (index: number) => void;
  className?: string;
}) {
  return (
    <Base.Root value={activeTab} onValueChange={(index) => onTabChange(index)}>
      <Base.List
        activateOnFocus
        className={classes("flex items-center gap-1 rounded-xl bg-surface p-1", className)}
      >
        {tabs.map((tab, index) =>
          tab.type === "separator" ? (
            <div key={tab.name} aria-hidden className="mx-1 h-6 w-[1.2px] bg-border" />
          ) : (
            <Base.Tab
              key={tab.name}
              value={index}
              aria-label={tab.title}
              className="flex items-center rounded-lg px-2 py-2 text-sm font-medium text-text-muted hover:bg-raised hover:text-text data-active:px-3 data-active:gap-2 data-active:text-link data-active:bg-raised transition-[gap,padding,color,background-color] duration-200"
            >
              {tab.icon}
              <span
                className={classes(
                  "overflow-hidden whitespace-nowrap transition-[max-width,opacity] duration-200",
                  index === activeTab ? "max-w-60" : "max-w-0 opacity-0",
                )}
              >
                {tab.title}
              </span>
            </Base.Tab>
          ),
        )}
      </Base.List>
    </Base.Root>
  );
}
