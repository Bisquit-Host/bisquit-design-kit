import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { Toast } from "@base-ui/react/toast";
import { type ReactElement, type ReactNode, useId, useLayoutEffect, useRef, useState } from "react";
import type { IconName } from "../../icons.ts";
import { Button, Icon, type IconLike, Loader } from "./basics.tsx";
import { useKit } from "./provider.tsx";

export type Tone = "neutral" | "success" | "progress" | "attention" | "danger";
const TONE_ICON: Record<Tone, IconName> = { neutral: "info", success: "success", progress: "info", attention: "attention", danger: "danger" };

/** A dot for a steady state, a spinner while something is under way. */
export function Status({ tone, pill, children }: { tone: Tone; pill?: boolean; children: ReactNode }) {
	// Only a change is worth a ripple. A page full of running servers should load calmly.
	const [first] = useState(tone);
	const [changed, setChanged] = useState(false);
	if (!changed && tone !== first) setChanged(true);
	return <span className="bq-status" data-tone={tone} data-changed={changed ? "" : undefined} data-pill={pill ? "" : undefined}>{tone === "progress" ? <Loader /> : <span className="bq-dot" key={tone} />}{children}</span>;
}

export function Notice({ tone = "neutral", title, children, action }: { tone?: Tone; title: string; children?: ReactNode; action?: ReactNode }) {
	return <div className="bq-notice" data-tone={tone}><Icon name={TONE_ICON[tone]} /><div><b>{title}</b>{children && <p>{children}</p>}</div>{action}</div>;
}

/** Folds its content away when `open` turns false. `gap` is the space the parent puts after it. */
export function Reveal({ open, gap = 0, late, children }: { open: boolean; gap?: number; /** Wait until people have seen what made it unnecessary. */ late?: boolean; children: ReactNode }) {
	return <div className="bq-reveal" data-open={open ? "" : undefined} data-late={late ? "" : undefined} inert={!open} style={{ "--gap": `${gap}px` } as React.CSSProperties}><div>{children}</div></div>;
}

export type Metric = "cpu" | "ram" | "disk";
export function Meter({ metric, label, value, text }: { metric: Metric; label: string; value: number; text: string }) {
	return (
		<div className="bq-meter" data-metric={metric} role="meter" aria-label={label} aria-valuemin={0} aria-valuemax={100} aria-valuenow={Math.round(value)} aria-valuetext={text}>
			<span><Icon name={metric} />{label}</span><span className="bq-num">{text}</span>
			<span className="bq-meter-track"><i style={{ width: `${Math.min(100, Math.max(value, value > 0 ? 2 : 0))}%` }} /></span>
		</div>
	);
}

/**
 * Recent history of one value, 0 to 100, sliding left at a steady speed.
 * Give it a new array every `every` ms with the oldest point dropped and the newest added. The newest waits just
 * outside the right edge and slides in, and each curve depends only on its own two points, so nothing already
 * on screen ever changes shape.
 */
export function Spark({ points, metric, every = 1000 }: { points: number[]; metric: Metric; every?: number }) {
	const id = useId();
	const slide = useRef<SVGGElement>(null);
	const step = 100 / (points.length - 2);
	useLayoutEffect(() => {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const run = slide.current?.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-step}px)` }], { duration: every, fill: "forwards" });
		return () => run?.cancel();
	}, [points, step, every]);
	const xy = points.map((p, i) => [i * step, 38 - p * 0.36] as const);
	const line = xy.map(([x, y], i) => {
		if (i === 0) return `M${x} ${y}`;
		const [px, py] = xy[i - 1];
		const mid = (px + x) / 2;
		return `C${mid} ${py} ${mid} ${y} ${x} ${y}`;
	}).join("");
	return (
		<svg className="bq-spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" data-metric={metric}>
			<linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="40"><stop stopColor="var(--tone)" stopOpacity=".32" /><stop offset="1" stopColor="var(--tone)" stopOpacity="0" /></linearGradient>
			<g ref={slide}>
				<path d={`${line}V40H0Z`} fill={`url(#${id})`} />
				<path d={line} fill="none" stroke="var(--tone)" strokeWidth="2" vectorEffect="non-scaling-stroke" strokeLinejoin="round" />
			</g>
		</svg>
	);
}

export type Currency = "RUB" | "EUR" | "USD";
export const formatMoney = (value: number, currency: Currency = "RUB", locale = "ru-RU") => new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol" }).format(value).replace("-", "−");

/** Digits roll to the new amount. */
export function Money({ value, currency = "RUB" }: { value: number; currency?: Currency }) {
	return <RollingText text={formatMoney(value, currency, useKit().locale)} />;
}

export function RollingText({text}: {text:string}) {
	return (
		<span className="bq-money">
			<span className="bq-hidden">{text}</span>
			{[...text].map((char, i) => {
				const key = text.length - i;
				if (!/\d/.test(char)) return <span key={key} aria-hidden="true" style={{ whiteSpace: "pre" }}>{char}</span>;
				return <span key={key} className="bq-digit" aria-hidden="true"><span style={{ "--n": char } as React.CSSProperties}>{Array.from({ length: 10 }, (_, n) => <i key={n}>{n}</i>)}</span></span>;
			})}
		</span>
	);
}

type Overlay = { trigger?: ReactElement; title: ReactNode; children: ReactNode; open?: boolean; onOpenChange?: (open: boolean) => void };
export function Dialog({ trigger, title, children, footer, ...control }: Overlay & { footer?: ReactNode }) {
	return <BaseDialog.Root {...control}>
		{trigger && <BaseDialog.Trigger render={trigger} />}
		<BaseDialog.Portal>
			<BaseDialog.Backdrop className="bq-backdrop" />
			<BaseDialog.Popup className="bq-dialog">
				<BaseDialog.Title className="bq-heading">{title}</BaseDialog.Title>
				{children}
				{footer && <div className="bq-dialog-actions">{footer}</div>}
			</BaseDialog.Popup>
		</BaseDialog.Portal>
	</BaseDialog.Root>;
}
export const DialogClose = BaseDialog.Close;

export function Popover({ trigger, title, children, ...control }: Overlay & { trigger: ReactElement }) {
	return <BasePopover.Root {...control}>
		<BasePopover.Trigger render={trigger} />
		<BasePopover.Portal>
			<BasePopover.Positioner className="bq-positioner" sideOffset={6} align="start">
				<BasePopover.Popup className="bq-popup">
					<BasePopover.Title className="bq-popup-title">{title}</BasePopover.Title>
					{children}
				</BasePopover.Popup>
			</BasePopover.Positioner>
		</BasePopover.Portal>
	</BasePopover.Root>;
}

/** Ask before anything that can't be undone. The button says what will happen, never "OK". */
export function ConfirmDialog({ trigger, title, children, confirm, variant = "danger", onConfirm }: { trigger: ReactElement; title: string; children: ReactNode; confirm: string; variant?: "main" | "danger"; onConfirm: () => void }) {
	const { t } = useKit();
	return <Dialog trigger={trigger} title={title} footer={<>
		<DialogClose render={<Button variant="quiet">{t.cancel}</Button>} />
		<DialogClose render={<Button variant={variant}>{confirm}</Button>} onClick={onConfirm} />
	</>}><BaseDialog.Description>{children}</BaseDialog.Description></Dialog>;
}

export type MenuEntry = { label: string; icon?: IconLike; danger?: boolean; disabled?: boolean; current?: boolean; href?: string; checked?: boolean; onCheckedChange?: (checked: boolean) => void; onSelect?: () => void } | "separator";
function Entry({ item }: { item: Exclude<MenuEntry, "separator"> }) {
	const { Link } = useKit();
	const content = <>{item.icon && <Icon name={item.icon} />}{item.label}</>;
	const shared = { className: "bq-item", disabled: item.disabled, "data-variant": item.danger ? "danger" : undefined, onClick: item.onSelect };
	if (item.checked !== undefined) return <BaseMenu.CheckboxItem {...shared} checked={item.checked} onCheckedChange={item.onCheckedChange}>
		{content}<BaseMenu.CheckboxItemIndicator className="bq-item-check"><Icon name="check" /></BaseMenu.CheckboxItemIndicator>
	</BaseMenu.CheckboxItem>;
	return <BaseMenu.Item {...shared} render={item.href && !item.disabled ? <Link href={item.href} /> : undefined}>{content}{item.current && <span className="bq-item-check"><Icon name="check" /></span>}</BaseMenu.Item>;
}

export function Menu({ trigger, items, side = "bottom", title }: { trigger: ReactElement; items: MenuEntry[]; side?: "bottom" | "right" | "top"; title?: string }) {
	return (
		<BaseMenu.Root>
			<BaseMenu.Trigger render={trigger} />
			<BaseMenu.Portal>
				<BaseMenu.Positioner className="bq-positioner" side={side} sideOffset={6} align="start">
					<BaseMenu.Popup className="bq-popup">
						{title && <span className="bq-popup-title">{title}</span>}
						{items.map((item, i) => item === "separator" ? <BaseMenu.Separator key={i} className="bq-separator" /> : <Entry key={item.label} item={item} />)}
					</BaseMenu.Popup>
				</BaseMenu.Positioner>
			</BaseMenu.Portal>
		</BaseMenu.Root>
	);
}

/** Queries and other code outside React can post to the same viewport. */
export const toastManager = Toast.createToastManager();
type Options = { description?: ReactNode; duration?: number };
const notify = (type: Tone, timeout?: number) => (title: ReactNode, { description, duration = timeout }: Options = {}) =>
	toastManager.add({ title, type, description, timeout: duration });
export const toast = {
	success: notify("success"), error: notify("danger"), warning: notify("attention"),
	message: notify("neutral"), info: notify("neutral"), loading: notify("progress", 0),
	dismiss: toastManager.close,
};

export const useToast = () => {
	const { add } = Toast.useToastManager();
	return (tone: Tone, title: string, description?: string) => add({ title, description, type: tone });
};

export function Toasts() {
	const { t } = useKit();
	const { toasts } = Toast.useToastManager();
	return (
		<Toast.Portal>
			<Toast.Viewport className="bq-toasts">
				{toasts.map((toast) => (
					<Toast.Root key={toast.id} toast={toast} className="bq-toast" swipeDirection={["right", "down"]}>
						<div className="bq-toast-body" data-tone={toast.type}>
							<Icon name={TONE_ICON[(toast.type ?? "neutral") as Tone]} />
							<div><Toast.Title render={<b />} /><Toast.Description render={<p />} /></div>
							<Toast.Close render={<Button variant="quiet" size="small" icon="close" aria-label={t.close} />} />
						</div>
					</Toast.Root>
				))}
			</Toast.Viewport>
		</Toast.Portal>
	);
}
