import { Dialog as BaseDialog } from "@base-ui/react/dialog";
import { Menu as BaseMenu } from "@base-ui/react/menu";
import { Popover as BasePopover } from "@base-ui/react/popover";
import { Toast } from "@base-ui/react/toast";
import { type ComponentProps, type ReactElement, type ReactNode, useCallback, useId, useLayoutEffect, useRef, useState } from "react";
import type { IconName } from "../../icons.ts";
import { useStillAnchor } from "./anchor.ts";
import { Button, Icon, type IconLike } from "./basics.tsx";
import { Contents, useWindow } from "./closing.tsx";
import { MORPH_PART, MORPH_ROOT, type StepKey, StepMorph } from "./morph.tsx";
import { useControls, useKit } from "./provider.tsx";

export type Tone = "neutral" | "success" | "progress" | "attention" | "danger";
const TONE_ICON: Record<Tone, IconName> = {
	neutral: "info",
	success: "success",
	progress: "info",
	attention: "attention",
	danger: "danger",
};

/** A dot for a steady state, a spinner while something is under way. */
export function Status({ tone, pill, children }: { tone: Tone; pill?: boolean; children: ReactNode }) {
	// Only a change is worth a ripple. A page full of running servers should load calmly.
	const [first] = useState(tone);
	const [changed, setChanged] = useState(false);
	if (!changed && tone !== first) setChanged(true);
	return (
		<span className="bq-status" data-tone={tone} data-changed={changed ? "" : undefined} data-pill={pill ? "" : undefined}>
			<span className="bq-dot" key={tone} />
			{children}
		</span>
	);
}

export function Notice({
	icon,
	onDismiss,
	dismissLabel,
	tone = "neutral",
	title,
	children,
	action,
	className = "",
}: {
	className?: string;
	icon?: IconLike;
	tone?: Tone;
	title?: ReactNode;
	children?: ReactNode;
	action?: ReactNode;
	onDismiss?: () => void;
	dismissLabel?: string;
}) {
	const { t } = useControls();
	return (
		<div className={`bq-notice ${className}`} role="alert" data-tone={tone}>
			<Icon name={icon ?? TONE_ICON[tone]} />
			<div>
				{title && <b>{title}</b>}
				{children && <div className="bq-notice-body">{children}</div>}
			</div>
			{action && <div className="bq-notice-action">{action}</div>}
			{onDismiss && (
				<div className="bq-notice-close">
					<Button variant="quiet" icon="close" size="small" aria-label={dismissLabel ?? t.close} onClick={onDismiss} />
				</div>
			)}
		</div>
	);
}

/** Folds its content away when `open` turns false. `gap` is the space the parent puts after it. */
export function Reveal({
	open,
	gap = 0,
	late,
	children,
}: {
	open: boolean;
	gap?: number;
	/** Wait until people have seen what made it unnecessary. */ late?: boolean;
	children: ReactNode;
}) {
	return (
		<div
			className="bq-reveal"
			data-open={open ? "" : undefined}
			data-late={late ? "" : undefined}
			inert={!open}
			style={{ "--gap": `${gap}px` } as React.CSSProperties}
		>
			<div>{children}</div>
		</div>
	);
}

export type ResourceMetric = "cpu" | "ram" | "disk";
export function Meter({ metric, label, value, text }: { metric: ResourceMetric; label: string; value: number; text: string }) {
	return (
		<div
			className="bq-meter"
			data-metric={metric}
			role="meter"
			aria-label={label}
			aria-valuemin={0}
			aria-valuemax={100}
			aria-valuenow={Math.round(value)}
			aria-valuetext={text}
		>
			<span>
				<Icon name={metric} />
				{label}
			</span>
			<span className="bq-num">{text}</span>
			<span className="bq-meter-track">
				<i style={{ width: `${Math.min(100, Math.max(value, value > 0 ? 2 : 0))}%` }} />
			</span>
		</div>
	);
}

/**
 * Recent history of one value, 0 to 100, sliding left at a steady speed.
 * Give it a new array every `every` ms with the oldest point dropped and the newest added. The newest waits just
 * outside the right edge and slides in, and each curve depends only on its own two points, so nothing already
 * on screen ever changes shape.
 */
export function Spark({ points, metric, every = 1000 }: { points: number[]; metric: ResourceMetric; every?: number }) {
	const id = useId();
	const slide = useRef<SVGGElement>(null);
	const step = 100 / (points.length - 2);
	useLayoutEffect(() => {
		if (matchMedia("(prefers-reduced-motion: reduce)").matches) return;
		const run = slide.current?.animate([{ transform: "translateX(0)" }, { transform: `translateX(${-step}px)` }], {
			duration: every,
			fill: "forwards",
		});
		return () => run?.cancel();
	}, [points, step, every]);
	const xy = points.map((p, i) => [i * step, 38 - p * 0.36] as const);
	const line = xy
		.map(([x, y], i) => {
			if (i === 0) return `M${x} ${y}`;
			const [px, py] = xy[i - 1];
			const mid = (px + x) / 2;
			return `C${mid} ${py} ${mid} ${y} ${x} ${y}`;
		})
		.join("");
	return (
		<svg className="bq-spark" viewBox="0 0 100 40" preserveAspectRatio="none" aria-hidden="true" data-metric={metric}>
			<linearGradient id={id} gradientUnits="userSpaceOnUse" x1="0" x2="0" y1="0" y2="40">
				<stop stopColor="var(--tone)" stopOpacity=".32" />
				<stop offset="1" stopColor="var(--tone)" stopOpacity="0" />
			</linearGradient>
			<g ref={slide}>
				<path d={`${line}V40H0Z`} fill={`url(#${id})`} />
				<path
					d={line}
					fill="none"
					stroke="var(--tone)"
					strokeWidth="2"
					vectorEffect="non-scaling-stroke"
					strokeLinejoin="round"
				/>
			</g>
		</svg>
	);
}

export type Currency = "RUB" | "EUR" | "USD";
export const formatMoney = (value: number, currency: Currency = "RUB", locale = "ru-RU") =>
	new Intl.NumberFormat(locale, { style: "currency", currency, currencyDisplay: "narrowSymbol" })
		.format(value)
		.replace("-", "−");

/** Digits roll to the new amount. */
export function Money({ value, currency = "RUB" }: { value: number; currency?: Currency }) {
	return <RollingText text={formatMoney(value, currency, useKit().locale)} />;
}

export function RollingText({ text }: { text: string }) {
	return (
		<span className="bq-money">
			<span className="bq-hidden">{text}</span>
			{[...text].map((char, i) => {
				const key = text.length - i;
				if (!/\d/.test(char))
					return (
						<span key={key} aria-hidden="true" style={{ whiteSpace: "pre" }}>
							{char}
						</span>
					);
				return (
					<span key={key} className="bq-digit" aria-hidden="true">
						<span style={{ "--n": char } as React.CSSProperties}>
							{Array.from({ length: 10 }, (_, n) => (
								<i key={n}>{n}</i>
							))}
						</span>
					</span>
				);
			})}
		</span>
	);
}

type Overlay = {
	trigger?: ReactElement;
	title: ReactNode;
	children?: ReactNode;
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	className?: string;
};
export type DialogProps = Overlay & {
	ref?: React.Ref<HTMLDivElement>;
	style?: React.CSSProperties;
	/** Which step of a longer task this is. When it changes, the window morphs into the next one. */
	step?: StepKey;
	/** Shows a back button before the title. */
	onBack?: () => void;
	closeOnEscape?: boolean;
	closeOnOutsidePress?: boolean;
	onOpenChangeComplete?: (open: boolean) => void;
	/** Preserve form state while another window covers this one. */
	keepMounted?: boolean;
	initialFocus?: BaseDialog.Popup.Props["initialFocus"];
	finalFocus?: BaseDialog.Popup.Props["finalFocus"];
	popupProps?: React.HTMLAttributes<HTMLDivElement>;
	description?: ReactNode;
	footer?: ReactNode;
	size?: "small" | "medium" | "large";
	busy?: boolean;
	onSubmit?: ComponentProps<"form">["onSubmit"];
	hideClose?: boolean;
};
export function Dialog({
	ref,
	style,
	step,
	onBack,
	closeOnEscape = true,
	closeOnOutsidePress = true,
	onOpenChangeComplete: complete,
	keepMounted,
	initialFocus,
	finalFocus,
	popupProps,
	trigger,
	title,
	description,
	children,
	footer,
	size = "medium",
	onSubmit,
	busy,
	hideClose,
	className = "",
	...control
}: DialogProps) {
	const { t } = useControls();
	const { open, onOpenChangeComplete } = useWindow(control.open);
	const popup = useRef<HTMLDivElement>(null);
	const attach = useCallback(
		(element: HTMLDivElement | null) => {
			popup.current = element;
			if (typeof ref === "function") return ref(element);
			if (ref) ref.current = element;
		},
		[ref],
	);
	const body = (
		<>
			<div className="bq-dialog-head">
				<div className="bq-dialog-title" data-morph-part="still">
					{onBack && <Button variant="quiet" size="small" icon="previous" aria-label={t.back} disabled={busy} onClick={onBack} />}
					<BaseDialog.Title className="bq-heading">{title}</BaseDialog.Title>
				</div>
				{!hideClose && (
					<BaseDialog.Close
						disabled={busy}
						render={<Button variant="quiet" size="small" icon="close" aria-label={t.close} />}
					/>
				)}
			</div>
			{description && (
				<BaseDialog.Description render={<div {...MORPH_PART} />} className="bq-dialog-description">
					{description}
				</BaseDialog.Description>
			)}
			{children && <div {...MORPH_PART} className="bq-dialog-body">{children}</div>}
			{footer && <div {...MORPH_PART} className="bq-dialog-actions">{footer}</div>}
		</>
	);
	return (
		<BaseDialog.Root
			{...control}
			open={open}
			onOpenChangeComplete={(next) => {
				onOpenChangeComplete(next);
				complete?.(next);
			}}
			onOpenChange={(next, details) => {
				if (busy || (details.reason === "escape-key" && !closeOnEscape)) return details.cancel();
				control.onOpenChange?.(next);
			}}
			disablePointerDismissal={busy || !closeOnOutsidePress}
		>
			{trigger && <BaseDialog.Trigger render={trigger} />}
			<BaseDialog.Portal keepMounted={keepMounted}>
				<BaseDialog.Backdrop className="bq-backdrop" />
				<BaseDialog.Popup {...popupProps} {...MORPH_ROOT} ref={attach} style={style} initialFocus={initialFocus} finalFocus={finalFocus} data-size={size} className={`bq-dialog ${className}`}>
					<Contents open={open}>
						<StepMorph step={step} root={popup}>{onSubmit ? <form onSubmit={onSubmit}>{body}</form> : body}</StepMorph>
					</Contents>
				</BaseDialog.Popup>
			</BaseDialog.Portal>
		</BaseDialog.Root>
	);
}

export function Popover({
	trigger,
	title,
	children,
	className = "",
	side = "bottom",
	align = "start",
	...control
}: Omit<Overlay, "title"> & {
	title?: ReactNode;
	trigger: ReactElement;
	side?: "top" | "bottom" | "left" | "right";
	align?: "start" | "center" | "end";
}) {
	const { trigger: press, anchor } = useStillAnchor();
	return (
		<BasePopover.Root {...control}>
			<BasePopover.Trigger {...press} render={trigger} />
			<BasePopover.Portal>
				<BasePopover.Positioner anchor={anchor} side={side} className="bq-positioner" sideOffset={6} align={align}>
					<BasePopover.Popup className={`bq-popup ${className}`}>
						<Contents open={control.open}>
							{title && <BasePopover.Title className="bq-popup-title">{title}</BasePopover.Title>}
							{children}
						</Contents>
					</BasePopover.Popup>
				</BasePopover.Positioner>
			</BasePopover.Portal>
		</BasePopover.Root>
	);
}

/** Controlled callers decide when a successful mutation can close the dialog. */
export function ConfirmDialog({
	submit,
	open,
	onOpenChange,
	confirm,
	cancel,
	busy,
	disabled,
	variant = "danger",
	onConfirm,
	...props
}: Omit<DialogProps, "footer" | "onSubmit"> & {
	submit?: boolean;
	confirm?: ReactNode;
	cancel?: ReactNode;
	disabled?: boolean;
	variant?: "main" | "danger";
	onConfirm?: () => unknown;
}) {
	const { t } = useKit();
	const [local, setLocal] = useState(false);
	const [pending, setPending] = useState(false);
	const waiting = pending || busy;
	const [failure, setFailure] = useState<string>();
	const change = (next: boolean) => {
		if (open === undefined) setLocal(next);
		onOpenChange?.(next);
	};
	const run = async () => {
		if (waiting || disabled || !onConfirm) return;
		setFailure(undefined);
		setPending(true);
		try {
			await onConfirm();
			if (open === undefined) change(false);
		} catch (error) {
			setFailure(error instanceof Error ? error.message : String(error));
		} finally {
			setPending(false);
		}
	};
	return (
		<Dialog
			{...props}
			open={open ?? local}
			onSubmit={
				submit
					? (event) => {
							event.preventDefault();
							void run();
						}
					: undefined
			}
			onOpenChange={change}
			busy={waiting}
			hideClose
			footer={
				<>
					{failure && (
						<span role="alert" className="bq-field-error">
							{failure}
						</span>
					)}
					<Button disabled={waiting} onClick={() => change(false)}>
						{cancel ?? t.cancel}
					</Button>
					{confirm && (
						<Button
							variant={variant}
							disabled={disabled}
							state={waiting ? "busy" : "idle"}
							type={submit ? "submit" : "button"}
							onClick={submit ? undefined : run}
						>
							{confirm}
						</Button>
					)}
				</>
			}
		/>
	);
}
export type MenuEntry =
	| {
			label: ReactNode;
			key?: string | number;
			title?: string;
			external?: boolean;
			icon?: IconLike;
			danger?: boolean;
			disabled?: boolean;
			current?: boolean;
			href?: string;
			checked?: boolean;
			onCheckedChange?: (checked: boolean) => void;
			onSelect?: () => void;
	  }
	| "separator";
function Entry({ item }: { item: Exclude<MenuEntry, "separator"> }) {
	const { Link } = useKit();
	const content = (
		<>
			{item.icon && <Icon name={item.icon} />}
			{item.label}
		</>
	);
	const shared = {
		className: "bq-item",
		title: item.title,
		disabled: item.disabled,
		"data-variant": item.danger ? "danger" : undefined,
		onClick: item.onSelect,
	};
	if (item.checked !== undefined)
		return (
			<BaseMenu.CheckboxItem {...shared} checked={item.checked} onCheckedChange={item.onCheckedChange}>
				{content}
				<BaseMenu.CheckboxItemIndicator className="bq-item-check">
					<Icon name="check" />
				</BaseMenu.CheckboxItemIndicator>
			</BaseMenu.CheckboxItem>
		);
	return (
		<BaseMenu.Item
			{...shared}
			render={
				item.href && !item.disabled ? (
					<Link
						href={item.href}
						target={item.external ? "_blank" : undefined}
						rel={item.external ? "noopener noreferrer" : undefined}
					/>
				) : undefined
			}
		>
			{content}
			{item.current && (
				<span className="bq-item-check">
					<Icon name="check" />
				</span>
			)}
		</BaseMenu.Item>
	);
}

export function Menu({
	trigger,
	items,
	open,
	onOpenChange,
	side = "bottom",
	title,
	align = "start",
	className = "",
}: {
	trigger: ReactElement;
	items: MenuEntry[];
	open?: boolean;
	onOpenChange?: (open: boolean) => void;
	align?: "start" | "end" | "center";
	className?: string;
	side?: "bottom" | "right" | "top";
	title?: ReactNode;
}) {
	const { trigger: press, anchor } = useStillAnchor();
	return (
		<BaseMenu.Root open={open} onOpenChange={onOpenChange}>
			<BaseMenu.Trigger {...press} render={trigger} />
			<BaseMenu.Portal>
				<BaseMenu.Positioner anchor={anchor} className="bq-positioner" side={side} sideOffset={6} align={align}>
					<BaseMenu.Popup className={`bq-popup ${className}`}>
						{title && <span className="bq-popup-title">{title}</span>}
						{items.map((item, i) =>
							item === "separator" ? (
								<BaseMenu.Separator key={i} className="bq-separator" />
							) : (
								<Entry key={item.key ?? (typeof item.label === "string" ? item.label : i)} item={item} />
							),
						)}
					</BaseMenu.Popup>
				</BaseMenu.Positioner>
			</BaseMenu.Portal>
		</BaseMenu.Root>
	);
}

/** Queries and other code outside React can post to the same viewport. */
export const toastManager = Toast.createToastManager();
type Options = { description?: ReactNode; duration?: number };
const notify =
	(type: Tone, timeout?: number) =>
	(title: ReactNode, { description, duration = timeout }: Options = {}) =>
		toastManager.add({ title, type, description, timeout: duration });
export const toast = {
	success: notify("success"),
	error: notify("danger"),
	warning: notify("attention"),
	message: notify("neutral"),
	info: notify("neutral"),
	loading: notify("progress", 0),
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
							<div>
								<Toast.Title render={<b />} />
								<Toast.Description render={<p />} />
							</div>
							<Toast.Close render={<Button variant="quiet" size="small" icon="close" aria-label={t.close} />} />
						</div>
					</Toast.Root>
				))}
			</Toast.Viewport>
		</Toast.Portal>
	);
}
