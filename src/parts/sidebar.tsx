import { useCallback, useEffect, useState, useContext, createContext, type ReactNode } from "react";
import { Logo, Icon } from "../components/basics.tsx";
import { useKit } from "../components/provider.tsx";
import { Button } from "./surfaces.tsx";
import { classes } from "./styles.tsx";
import {
  Sheet,
  SheetTitle,
  SheetContent,
  Tooltip,
  TooltipTrigger,
  TooltipContent,
} from "./overlays.tsx";
const SidebarContext = createContext<{
  rail: boolean;
  isMobile: boolean;
  openMobile: boolean;
  setOpenMobile: (open: boolean) => void;
  toggleSidebar: () => void;
} | null>(null);

export function useSidebar() {
  const value = useContext(SidebarContext);
  if (!value) throw new Error("Missing SidebarProvider");
  return value;
}
export function SidebarProvider({
  children,
  isMobile,
  defaultExpanded = true,
  onExpandedChange,
}: {
  children: ReactNode;
  isMobile: boolean;
  defaultExpanded?: boolean;
  onExpandedChange?: (expanded: boolean) => void;
}) {
  const [expanded, setExpanded] = useState(defaultExpanded);
  const [openMobile, setOpenMobile] = useState(false);
  const toggleSidebar = useCallback(() => {
    if (isMobile) {
      setOpenMobile((v) => !v);
      return;
    }
    onExpandedChange?.(!expanded);
    setExpanded(!expanded);
  }, [expanded, isMobile, onExpandedChange]);
  useEffect(() => {
    const press = (event: KeyboardEvent) => {
      if (event.key.toLowerCase() === "b" && (event.ctrlKey || event.metaKey)) {
        event.preventDefault();
        toggleSidebar();
      }
    };
    window.addEventListener("keydown", press);
    return () => window.removeEventListener("keydown", press);
  }, [toggleSidebar]);
  return (
    <SidebarContext
      value={{
        rail: !isMobile && !expanded,
        isMobile,
        openMobile,
        setOpenMobile,
        toggleSidebar,
      }}
    >
      <div className="flex min-h-svh w-full">{children}</div>
    </SidebarContext>
  );
}

export function Sidebar({
  home,
  children,
  footer,
}: {
  home: string;
  children: ReactNode;
  footer: ReactNode;
}) {
  const { rail, isMobile, openMobile, setOpenMobile, toggleSidebar } = useSidebar();
  const { t, Link } = useKit();
  const label = rail ? t.expandMenu : t.collapseMenu;
  const content = (
    <aside className="bq-sidebar sticky top-0 shrink-0" data-rail={rail ? "" : undefined}>
      <div className="bq-sidebar-top">
        <Link data-logo="" onClick={() => setOpenMobile(false)} href={home}>
          <Logo className="flex items-center gap-2.5 font-bold text-lg tracking-tight transition hover:opacity-90" />
        </Link>
        {!isMobile && (
          <Tooltip>
            <TooltipTrigger
              render={
                <Button aria-label={label} size="icon-sm" variant="ghost" onClick={toggleSidebar} />
              }
            >
              <Icon name="collapse" />
            </TooltipTrigger>
            <TooltipContent side="right">
              {label}{" "}
              <kbd className="bq-kbd">
                {globalThis.navigator?.platform.includes("Mac") ? "⌘" : "Ctrl+"}B
              </kbd>
            </TooltipContent>
          </Tooltip>
        )}
      </div>
      <div className="bq-sidebar-body">{children}</div>
      {footer}
    </aside>
  );
  return isMobile ? (
    <Sheet open={openMobile} onOpenChange={setOpenMobile}>
      <SheetContent side="left" className="border-none p-0">
        <SheetTitle className="sr-only">{t.navigation}</SheetTitle>
        {content}
      </SheetContent>
    </Sheet>
  ) : (
    content
  );
}

export function SidebarInset({ children, className, ...props }: React.ComponentProps<"main">) {
  const { toggleSidebar } = useSidebar();
  const { t, Link } = useKit();

  return (
    <main className={classes("relative flex min-w-0 flex-1 flex-col", className)} {...props}>
      <div className="flex items-center gap-2 px-4 pt-3 md:hidden">
        <Button
          variant="ghost"
          size="icon-sm"
          aria-label={t.openNavigation}
          onClick={toggleSidebar}
        >
          <Icon name="menu" />
        </Button>
        <Link href="/">
          <Logo className="flex items-center gap-2.5 font-bold text-lg tracking-tight transition hover:opacity-90" />
        </Link>
      </div>
      {children}
    </main>
  );
}
