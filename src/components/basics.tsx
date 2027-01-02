import { Button as BaseButton } from "@base-ui/react/button";
import { Tooltip } from "@base-ui/react/tooltip";
import {
	type ComponentProps,
	type ComponentType,
	type CSSProperties,
	type ReactElement,
	type ReactNode,
	useEffect,
	useRef,
	useState,
} from "react";
import { iconPaths } from "../../generated/icons.ts";
import type { IconName } from "../../icons.ts";
import { holdPress } from "./press.ts";
import { useControls, useKit } from "./provider.tsx";

/** A name from the kit, or any icon component when the kit has none for it. */
export type IconLike = IconName | ComponentType<{ className?: string; style?: CSSProperties }>;
export function Icon({ name, size }: { name: IconLike; size?: number }) {
	if (typeof name !== "string") {
		const Custom = name;
		return (
			<span className="bq-icon-slot" aria-hidden="true">
				<Custom className="bq-icon" style={size ? { width: size, height: size } : undefined} />
			</span>
		);
	}
	return (
		<svg
			className="bq-icon"
			viewBox="0 0 24 24"
			aria-hidden="true"
			style={size ? { width: size, height: size } : undefined}
			dangerouslySetInnerHTML={{ __html: iconPaths[name] }}
		/>
	);
}

export function Loader({ className = "" }: { className?: string }) {
	return (
		<svg className={`bq-loader ${className}`} viewBox="0 0 24 24" aria-hidden="true">
			<circle cx="12" cy="12" r="9" opacity=".22" />
			<path d="M12 3a9 9 0 0 1 9 9" />
		</svg>
	);
}

export type ButtonProps = Omit<ComponentProps<typeof BaseButton>, "className" | "render" | "nativeButton"> & {
	className?: string;
	href?: string;
	external?: boolean;
	/** One "main" per screen or card. */
	variant?: "main" | "neutral" | "quiet" | "danger";
	size?: "compact" | "small" | "medium" | "large";
	icon?: IconLike;
	/** Stretch to the container. */
	block?: boolean;
	state?: "idle" | "busy" | "done";
};

export function Button({
	variant = "neutral",
	size = "medium",
	icon,
	block,
	state = "idle",
	children,
	onClick,
	onPointerDown,
	href,
	external,
	className = "",
	disabled,
	...props
}: ButtonProps) {
	const { Link } = useControls();
	const blocked = disabled || state !== "idle";
	const hidden = (when: boolean) => ({ "data-hidden": when ? "" : undefined, "aria-hidden": when || undefined });
	return (
		<BaseButton
			{...props}
			className={`bq-button ${className}`}
			data-variant={variant}
			data-size={size}
			data-block={block ? "" : undefined}
			data-square={children ? undefined : ""}
			aria-busy={state === "busy"}
			disabled={blocked}
			nativeButton={href === undefined}
			render={
				href === undefined ? undefined : (
					<Link
						href={blocked ? undefined : href}
						target={external ? "_blank" : undefined}
						rel={external ? "noopener noreferrer" : undefined}
					/>
				)
			}
			onClick={blocked ? (event) => event.preventDefault() : onClick}
			onPointerDown={(event) => {
				if (event.button === 0) holdPress(event.currentTarget);
				onPointerDown?.(event);
			}}
		>
			<span className="bq-button-face">
				<span {...hidden(state !== "idle")}>
					{icon && <Icon name={icon} />}
					{children}
				</span>
				<span {...hidden(state !== "busy")}>{state === "busy" && <Loader />}</span>
				<span className="bq-button-done" {...hidden(state !== "done")}>
					<Icon name="check" size={20} />
				</span>
			</span>
		</BaseButton>
	);
}

/** A button with only an icon always explains itself on hover and to screen readers. */
export function IconButton({
	label,
	side,
	tooltip = true,
	...props
}: Omit<ButtonProps, "children"> & { icon: IconLike; label: string; side?: "top" | "right"; tooltip?: boolean }) {
	return (
		<Tip label={label} side={side} disabled={!tooltip}>
			<Button aria-label={label} variant="quiet" {...props} />
		</Tip>
	);
}

export function Tip({
	label,
	side = "top",
	children,
	ref,
	className = "",
	delay,
	closeDelay,
	disabled,
	open,
	offset = 8,
	zIndex,
	style,
}: {
	label: ReactNode;
	side?: "top" | "right" | "left" | "bottom";
	children: ReactElement;
	ref?: React.Ref<HTMLDivElement>;
	className?: string;
	delay?: number;
	closeDelay?: number;
	disabled?: boolean;
	open?: boolean;
	offset?: number;
	zIndex?: CSSProperties["zIndex"];
	style?: CSSProperties;
}) {
	return (
		<Tooltip.Root disabled={disabled} open={open}>
			<Tooltip.Trigger render={children} delay={delay} closeDelay={closeDelay} />
			<Tooltip.Portal>
				<Tooltip.Positioner className="bq-positioner" side={side} sideOffset={offset} style={{ zIndex }}>
					<Tooltip.Popup ref={ref} style={style} className={`bq-tip ${className}`}>{label}</Tooltip.Popup>
				</Tooltip.Positioner>
			</Tooltip.Portal>
		</Tooltip.Root>
	);
}

export function Logo({ className }: { className?: string }) {
	const { brand } = useKit();
	return (
		<div className={`bq-logo ${className ?? ""}`}>
			<img width={32} height={32} src={brand.logo} alt="" />
			<span>{brand.name}</span>
		</div>
	);
}

export function Avatar({
	name,
	src,
	size,
	className = "",
}: {
	name: string;
	src?: string | null;
	size?: "small" | "medium" | "large" | "profile";
	className?: string;
}) {
	const [failed, setFailed] = useState<string>();
	const initials = name
		.trim()
		.split(/\s+/)
		.slice(0, 2)
		.map((word) => word[0])
		.join("")
		.toUpperCase();
	return (
		<span data-size={size} className={`bq-avatar ${className}`} aria-hidden="true">
			{src && src !== failed ? <img alt="" src={src} onError={() => setFailed(src)} /> : initials}
		</span>
	);
}

export function Skeleton({ className = "", ...props }: ComponentProps<"span">) {
	return <span aria-hidden="true" className={`bq-skeleton ${className}`} {...props} />;
}
export function Badge({ title, children, className = "" }: { title?: string; children: ReactNode; className?: string }) {
	return (
		<span title={title} className={`bq-badge ${className}`}>
			{children}
		</span>
	);
}

export function Kbd({ children }: { children: ReactNode }) {
	return <kbd className="bq-kbd">{children}</kbd>;
}

/** Says why it's empty and what to do about it. */
export function Empty({
	icon = "inbox",
	title,
	children,
	action,
}: {
	icon?: IconLike;
	title: string;
	children?: ReactNode;
	action?: ReactNode;
}) {
	return (
		<div className="bq-empty" aria-live="polite">
			<Icon name={icon} size={28} />
			<h3>{title}</h3>
			{children && <p>{children}</p>}
			{action && <div className="bq-empty-actions">{action}</div>}
		</div>
	);
}

export function Card({
	flush,
	children,
	title,
	detail,
	actions,
	...props
}: Omit<ComponentProps<"div">, "title"> & { flush?: boolean; title?: ReactNode; detail?: ReactNode; actions?: ReactNode }) {
	return (
		<div {...props} className={`bq-card ${props.className ?? ""}`} data-flush={flush ? "" : undefined}>
			{(title || detail || actions) && (
				<div className="bq-card-heading">
					<div>
						{title && <h3 className="bq-heading">{title}</h3>}
						{detail && <div className="bq-caption">{detail}</div>}
					</div>
					{actions}
				</div>
			)}
			{children}
		</div>
	);
}

export function Row({
	icon,
	title,
	detail,
	children,
	isNew,
}: {
	icon?: ReactNode;
	title: ReactNode;
	detail?: ReactNode;
	children?: ReactNode;
	isNew?: boolean;
}) {
	return (
		<div className="bq-row" data-new={isNew ? "" : undefined}>
			{icon}
			<div className="bq-row-body">
				<b>{title}</b>
				{detail && <small>{detail}</small>}
			</div>
			{children}
		</div>
	);
}

export function CopyText({ text }: { text: string }) {
	const { t } = useKit();
	const [copied, setCopied] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);
	const copy = async () => {
		await navigator.clipboard.writeText(text);
		setCopied(true);
		clearTimeout(timer.current);
		timer.current = setTimeout(() => setCopied(false), 1400);
	};
	return (
		<button type="button" className="bq-copy bq-mono" onClick={copy} aria-label={t.copyText(text)}>
			{text}
			<span className="bq-copy-icons">
				<span data-hidden={copied ? "" : undefined}>
					<Icon name="copy" />
				</span>
				<span data-hidden={copied ? undefined : ""}>
					<Icon name="check" />
				</span>
			</span>
		</button>
	);
}
