import { Accordion as BaseAccordion } from "@base-ui/react/accordion";
import { Dialog } from "@base-ui/react/dialog";
import { NavigationMenu } from "@base-ui/react/navigation-menu";
import { type ReactElement, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Button, Icon, IconButton, type IconLike, Logo, Tip } from "./basics.tsx";
import { Menu, type MenuEntry } from "./feedback.tsx";
import { Contents, useWindow } from "./closing.tsx";
import { useKit } from "./provider.tsx";

export const highlightedItem = (
	current: string | undefined,
	group: string | undefined,
	open: ReadonlySet<string>,
	rail: boolean,
) => (group && (rail || !open.has(group)) ? group : current);

/** Next row: a flick. Across the menu: slightly longer, so it stays readable. */
export const highlightMove = (distance: number) => ({
	duration: Math.min(216, 132 + Math.abs(distance) * 0.18),
	easing: "cubic-bezier(.25, .8, .4, 1)",
});

export type NavLink = {
	id: string;
	label: string;
	href?: string;
	external?: boolean;
	onClick?: () => void;
	badge?: string | number;
	/** A figure worth seeing from every page, like the balance. On a rail it moves to the tooltip. */
	value?: ReactNode;
};
/** `gap` sends everything after it to the bottom, above the account. */
export type NavEntry = (NavLink & { icon: IconLike; items?: NavLink[] }) | { title: string } | { gap: true };

/**
 * Sidebar navigation. One highlight slides to the open page.
 * A group folds open in place; while it is folded, the group itself carries the highlight of its open page.
 * `rail` shows icons only: names move to tooltips, groups to a menu beside the icon.
 */
export function Nav({
	label,
	items,
	current,
	onSelect,
	rail,
	onNavigate,
}: {
	label: string;
	items: NavEntry[];
	current: string;
	onNavigate?: () => void;
	onSelect?: (id: string) => void;
	rail?: boolean;
}) {
	const { Link } = useKit();
	const holder = items.find((item) => "items" in item && item.items?.some((child) => child.id === current));
	const holderId = holder && "id" in holder ? holder.id : undefined;
	const [open, setOpen] = useState<ReadonlySet<string>>(new Set(holderId ? [holderId] : []));
	const [previous, setPrevious] = useState(holderId);
	if (holderId !== previous) {
		setPrevious(holderId);
		if (holderId) setOpen(new Set(open).add(holderId));
	}
	const activeItem = highlightedItem(current, holderId, open, !!rail);
	const highlight = useRef<HTMLSpanElement>(null);
	const ref = useRef<HTMLElement>(null);
	const lastItem = useRef<HTMLElement | null>(null);
	useLayoutEffect(() => {
		const nav = ref.current;
		const mark = highlight.current;
		if (!nav || !mark) {
			return undefined;
		}
		const item = nav.querySelector<HTMLElement>("[data-active]");
		mark.hidden = !item;
		if (!item) {
			return undefined;
		}
		// Anchoring keeps the highlight on its row even between animation frames.
		const previous = lastItem.current;
		lastItem.current = item;
		const top = () => item.getBoundingClientRect().top - nav.getBoundingClientRect().top;
		let offset = previous?.isConnected ? previous.getBoundingClientRect().top - item.getBoundingClientRect().top : 0;
		mark.style.height = `${item.offsetHeight}px`;
		if (offset && previous !== item && !matchMedia("(prefers-reduced-motion: reduce)").matches) {
			// A second click mid-move continues from where the highlight is, not from the row it was heading to.
			offset += Number.parseFloat(getComputedStyle(mark).translate.split(" ")[1] ?? "0") || 0;
			for (const move of mark.getAnimations()) move.cancel();
			mark.animate([{ translate: `0 ${offset}px` }, { translate: "none" }], highlightMove(offset));
		}
		if (CSS.supports("top: anchor(top)")) {
			return undefined;
		}
		const place = () => {
			mark.style.top = `${top()}px`;
		};
		place();
		const observer = new ResizeObserver(place);
		observer.observe(nav);
		return () => observer.disconnect();
	});
	const toggle = (id: string) =>
		setOpen((old) => {
			const next = new Set(old);
			if (!next.delete(id)) next.add(id);
			return next;
		});
	const link = (item: NavLink, className: string, active: boolean, content: ReactNode) => {
		const shared = {
			className,
			"data-active": active ? "" : undefined,
			"aria-current": item.id === current ? ("page" as const) : undefined,
			"aria-label": rail ? item.label : undefined,
		};
		return item.href ? (
			<Link href={item.href} target={item.external ? "_blank" : undefined} onClick={onNavigate} {...shared}>
				{content}
			</Link>
		) : (
			<button
				type="button"
				onClick={() => {
					if (item.onClick) item.onClick();
					else onSelect?.(item.id);
					onNavigate?.();
				}}
				{...shared}
			>
				{content}
			</button>
		);
	};
	return (
		<nav className="bq-nav" aria-label={label} ref={ref} data-rail={rail ? "" : undefined}>
			{items.map((item) => {
				if ("gap" in item) return <span key="gap" className="bq-nav-gap" />;
				if ("title" in item)
					return (
						<span key={item.title} className="bq-nav-title">
							<span>{item.title}</span>
						</span>
					);
				const face = (
					<>
						{typeof item.icon === "string" ? <Icon name={item.icon} size={19} /> : <item.icon className="bq-icon" />}
						<span className="bq-nav-label">{item.label}</span>
						{item.badge !== undefined && <span className="bq-count bq-num">{item.badge}</span>}
						{item.value !== undefined && <span className="bq-nav-value bq-num">{item.value}</span>}
					</>
				);
				if (!item.items) {
					const entry = link(item, "bq-nav-item", item.id === activeItem, face);
					return rail ? (
						<Tip key={item.id} side="right" label={item.value === undefined ? item.label : <>{item.label} · {item.value}</>}>
							{entry}
						</Tip>
					) : (
						<div key={item.id}>{entry}</div>
					);
				}
				const holds = item.id === holderId;
				if (rail) {
					return (
						<Menu
							key={item.id}
							side="right"
							title={item.label}
							trigger={
								<button type="button" className="bq-nav-item" aria-label={item.label} data-active={holds ? "" : undefined}>
									{face}
								</button>
							}
							items={item.items.map((child) => ({
								label: child.label,
								current: child.id === current,
								href: child.href,
								onSelect: () => {
									if (!child.href) onSelect?.(child.id);
									onNavigate?.();
								},
							}))}
						/>
					);
				}
				const unfolded = open.has(item.id);
				return (
					<div key={item.id}>
						<button
							type="button"
							className="bq-nav-item"
							aria-expanded={unfolded}
							data-holds={holds ? "" : undefined}
							data-active={activeItem === item.id && !unfolded ? "" : undefined}
							onClick={() => toggle(item.id)}
						>
							{face}
							<Icon name="next" size={16} />
						</button>
						<div className="bq-nav-group" data-open={unfolded ? "" : undefined} inert={!unfolded}>
							<div>
								{item.items.map((child) => (
									<div key={child.id}>
										{link(
											child,
											"bq-nav-child",
											unfolded && child.id === current,
											<>
												<span className="bq-nav-label">{child.label}</span>
												{child.badge !== undefined && <span className="bq-count bq-num">{child.badge}</span>}
											</>,
										)}
									</div>
								))}
							</div>
						</div>
					</div>
				);
			})}
			<span className="bq-nav-highlight" ref={highlight} hidden />
		</nav>
	);
}

/** The whole left column: logo, navigation and account. Folds to a rail of icons with its button or Ctrl/⌘ B. */
export function Sidebar({
	home,
	rail,
	onRailChange,
	pinned,
	footer,
	...nav
}: {
	/** Stays in sight above the account while the rest scrolls, like the way to another part of the product. */
	pinned?: NavLink & { icon: IconLike };
	home?: string;
	label: string;
	items: NavEntry[];
	current: string;
	onSelect?: (id: string) => void;
	rail?: boolean;
	onRailChange?: (rail: boolean) => void;
	footer?: ReactNode;
}) {
	const { t, Link } = useKit();
	useEffect(() => {
		if (!onRailChange) return;
		const press = (event: KeyboardEvent) => {
			if (event.key.toLowerCase() !== "b" || !(event.metaKey || event.ctrlKey)) return;
			event.preventDefault();
			onRailChange(!rail);
		};
		addEventListener("keydown", press);
		return () => removeEventListener("keydown", press);
	}, [rail, onRailChange]);
	return (
		<aside className="bq-sidebar" data-rail={rail ? "" : undefined}>
			<div className="bq-sidebar-top">
				{home ? (
					<Link href={home}>
						<Logo />
					</Link>
				) : (
					<Logo />
				)}
				{onRailChange && (
					<IconButton
						size="small"
						side="right"
						icon="collapse"
						label={rail ? t.expandMenu : t.collapseMenu}
						onClick={() => onRailChange(!rail)}
					/>
				)}
			</div>
			<div className="bq-sidebar-body">
				<Nav {...nav} rail={rail} />
			</div>
			{pinned && <Nav label={pinned.label} items={[pinned]} current="" rail={rail} />}
			{footer}
		</aside>
	);
}

/** A row like any other in the menu above it: the picture stands where the icons do. Who it is in full opens with the menu. */
export function AccountButton({
	name,
	detail,
	avatar,
	items,
}: {
	name: string;
	/** Shown in the menu, under the name. */
	detail: string;
	avatar: ReactNode;
	items: MenuEntry[];
}) {
	const { t } = useKit();
	return (
		<Menu
			side="top"
			title={
				<span className="bq-account">
					{avatar}
					<span>
						<b>{name}</b>
						<small>{detail}</small>
					</span>
				</span>
			}
			trigger={
				<button type="button" className="bq-account-button" aria-label={t.account(name)}>
					{avatar}
					<span>{name}</span>
				</button>
			}
			items={items}
		/>
	);
}

/** A panel that slides in from an edge: the sidebar on phones, filters, details. */
export function Drawer({
	description,
	size = "small",
	trigger,
	title,
	side = "left",
	children,
	footer,
	pinned,
	className = "",
	open: controlled,
	onOpenChange,
}: {
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	trigger?: ReactElement;
	title: ReactNode;
	description?: ReactNode;
	size?: "small" | "large";
	side?: "left" | "right";
	className?: string;
	footer?: ReactNode;
	/** Stays at the bottom edge while the rest scrolls, like the account in a menu. */
	pinned?: ReactNode;
	children: ReactNode | ((close: () => void) => ReactNode);
}) {
	const { t } = useKit();
	const [local, setLocal] = useState(false);
	const { open = false, onOpenChangeComplete } = useWindow(controlled ?? local);
	const setOpen = (next: boolean) => {
		if (controlled === undefined) setLocal(next);
		onOpenChange?.(next);
	};
	return (
		<Dialog.Root open={open} onOpenChange={setOpen} onOpenChangeComplete={onOpenChangeComplete}>
			{trigger && <Dialog.Trigger render={trigger} />}
			<Dialog.Portal>
				<Dialog.Backdrop className="bq-backdrop" />
				<Dialog.Popup className={`bq-drawer ${className}`} data-side={side} data-size={size}>
					<Contents open={open}>
						<div className="bq-drawer-top">
							<Dialog.Title className="bq-heading">{title}</Dialog.Title>
							<Dialog.Close render={<Button variant="quiet" size="small" icon="close" aria-label={t.close} />} />
						</div>
						{description && (
							<Dialog.Description render={<div />} className="bq-secondary">
								{description}
							</Dialog.Description>
						)}
						{typeof children === "function" ? children(() => setOpen(false)) : children}
						{footer && <div className="bq-dialog-actions">{footer}</div>}
						{pinned && <div className="bq-drawer-pinned">{pinned}</div>}
					</Contents>
				</Dialog.Popup>
			</Dialog.Portal>
		</Dialog.Root>
	);
}

export type Crumb = {
	label: string;
	href?: string;
	onSelect?: () => void;
	/** Lets people jump sideways, for example to another server. */ siblings?: MenuEntry[];
};

/**
 * The way back up. Above a page title it lists only the parents, because the title is the last step;
 * as a path (`path`) it also ends with where you are.
 * Long ones keep both ends and put the middle in a menu. Narrow ones become a single step back.
 */
export function Breadcrumbs({ items, label, path }: { items: Crumb[]; label?: string; path?: boolean }) {
	const { t, Link, go: follow } = useKit();
	const long = items.length > 4;
	const middle = long ? items.slice(1, -2) : [];
	const shown: (Crumb | "middle")[] = long ? [items[0], "middle", ...items.slice(-2)] : items;
	const go = (crumb: Crumb) => (crumb.href ? follow(crumb.href) : crumb.onSelect?.());
	return (
		<nav className="bq-crumbs" aria-label={label ?? t.path} data-path={path ? "" : undefined}>
			<ol>
				{shown.map((crumb, i) => {
					if (crumb === "middle")
						return (
							<li key="middle">
								<Menu
									trigger={
										<button type="button" className="bq-crumb" aria-label={t.skippedSteps}>
											…
										</button>
									}
									items={middle.map((step) => ({ label: step.label, onSelect: () => go(step) }))}
								/>
							</li>
						);
					const last = i === shown.length - 1;
					return (
						<li key={`${crumb.label}-${long && i > 1 ? items.length - shown.length + i : i}`} data-last={last ? "" : undefined}>
							{last && path ? (
								<span className="bq-crumb" aria-current="page">
									{crumb.label}
								</span>
							) : crumb.href ? (
								<Link className="bq-crumb" href={crumb.href}>
									{crumb.label}
								</Link>
							) : (
								<button type="button" className="bq-crumb" onClick={crumb.onSelect}>
									{crumb.label}
								</button>
							)}
							{crumb.siblings && (
								<Menu
									trigger={
										<button type="button" className="bq-crumb-switch" aria-label={t.siblings(crumb.label)}>
											<Icon name="choose" size={14} />
										</button>
									}
									items={crumb.siblings}
								/>
							)}
						</li>
					);
				})}
			</ol>
		</nav>
	);
}

/** Title, the way back up, and what you can do here. */
export function PageHeader({
	title,
	detail,
	trail,
	children,
	className = "",
	tight,
	heading: Heading = "h2",
}: {
	/** For a page that needs the height, like a chat: two short rows on a phone. */
	tight?: boolean;
	className?: string;
	heading?: "h1" | "h2" | "div";
	title: ReactNode;
	detail?: ReactNode;
	trail?: Crumb[];
	children?: ReactNode;
}) {
	return (
		<header className={`bq-page-header ${className}`} data-tight={tight ? "" : undefined}>
			{trail && <Breadcrumbs items={trail} />}
			<div className="bq-page-title">
				<Heading className="bq-title">{title}</Heading>
				{detail && <span className="bq-caption">{detail}</span>}
			</div>
			{children && <div className="bq-page-actions">{children}</div>}
		</header>
	);
}

/** Questions, or settings most people skip. */
export function Accordion({
	items,
}: {
	items: readonly ({ body: ReactNode } & (
		| { title: string; id?: string }
		| { title: ReactNode; id: string; interactive?: boolean }
	))[];
}) {
	return (
		<BaseAccordion.Root className="bq-accordion">
			{items.map((item) => (
				<BaseAccordion.Item
					key={item.id ?? String(item.title)}
					value={item.id ?? String(item.title)}
					className="bq-accordion-item"
				>
					<BaseAccordion.Header render={<h3 />}>
						<BaseAccordion.Trigger
							{...("interactive" in item && item.interactive ? { nativeButton: false, render: <div /> } : {})}
							className="bq-accordion-trigger"
						>
							{item.title}
							<Icon name="add" size={18} />
						</BaseAccordion.Trigger>
					</BaseAccordion.Header>
					<BaseAccordion.Panel className="bq-accordion-panel">
						<div>{item.body}</div>
					</BaseAccordion.Panel>
				</BaseAccordion.Item>
			))}
		</BaseAccordion.Root>
	);
}

export type SiteLink =
	| { label: string; href: string }
	| { label: string; items: { label: string; detail: string; href: string; icon: IconLike }[] };

function scrollParent(from: HTMLElement | null): HTMLElement | Window {
	for (let el = from?.parentElement; el; el = el.parentElement)
		if (/auto|scroll/.test(getComputedStyle(el).overflowY) && el !== document.body) return el;
	return window;
}

/** The landing's top bar. It tightens into a floating bar on scroll, and folds into a drawer when there is no room. */
export function SiteHeader({
	links,
	action,
	children,
}: {
	links: SiteLink[];
	/** The one amber button. On phones it moves to the bottom of the menu. */ action: ReactNode;
	children?: ReactNode;
}) {
	const { t, Link } = useKit();
	const ref = useRef<HTMLElement>(null);
	const [tight, setTight] = useState(false);
	useEffect(() => {
		const parent = scrollParent(ref.current);
		const check = () => setTight((parent instanceof Window ? parent.scrollY : parent.scrollTop) > 24);
		check();
		parent.addEventListener("scroll", check, { passive: true });
		return () => parent.removeEventListener("scroll", check);
	}, []);
	return (
		<header className="bq-site-header" data-tight={tight ? "" : undefined} ref={ref}>
			<div className="bq-site-bar">
				<Logo />
				<NavigationMenu.Root className="bq-site-links" delay={60} closeDelay={120}>
					<NavigationMenu.List className="bq-site-list">
						{links.map((link) => (
							<NavigationMenu.Item key={link.label}>
								{"href" in link ? (
									<NavigationMenu.Link className="bq-site-link" render={<Link href={link.href} />}>
										{link.label}
									</NavigationMenu.Link>
								) : (
									<>
										<NavigationMenu.Trigger className="bq-site-link">
											{link.label}
											<NavigationMenu.Icon className="bq-site-caret">
												<Icon name="expand" size={15} />
											</NavigationMenu.Icon>
										</NavigationMenu.Trigger>
										<NavigationMenu.Content className="bq-site-content">
											{link.items.map((item) => (
												<NavigationMenu.Link key={item.label} className="bq-site-card" render={<Link href={item.href} />}>
													<Icon name={item.icon} size={20} />
													<span>
														<b>{item.label}</b>
														<small>{item.detail}</small>
													</span>
												</NavigationMenu.Link>
											))}
										</NavigationMenu.Content>
									</>
								)}
							</NavigationMenu.Item>
						))}
					</NavigationMenu.List>
					<NavigationMenu.Portal>
						<NavigationMenu.Positioner
							className="bq-positioner bq-site-positioner"
							sideOffset={10}
							align="start"
							collisionPadding={16}
						>
							<NavigationMenu.Popup className="bq-popup bq-site-popup">
								<NavigationMenu.Viewport className="bq-site-viewport" />
							</NavigationMenu.Popup>
						</NavigationMenu.Positioner>
					</NavigationMenu.Portal>
				</NavigationMenu.Root>
				<div className="bq-site-end">
					{children}
					{action}
				</div>
				<div className="bq-site-burger">
					<Drawer side="right" title={t.menu} trigger={<Button icon="menu" aria-label={t.menu} />}>
						{(close) => (
							<>
								<nav className="bq-site-sheet" aria-label={t.menu}>
									{links.map((link) =>
										"href" in link ? (
											<Link key={link.label} href={link.href} onClick={close} className="bq-nav-item">
												{link.label}
											</Link>
										) : (
											<div key={link.label}>
												<span className="bq-nav-title">{link.label}</span>
												{link.items.map((item) => (
													<Link key={item.label} href={item.href} onClick={close} className="bq-nav-item">
														<Icon name={item.icon} size={19} />
														{item.label}
													</Link>
												))}
											</div>
										),
									)}
								</nav>
								<div className="bq-site-sheet-end">{action}</div>
							</>
						)}
					</Drawer>
				</div>
			</div>
		</header>
	);
}
