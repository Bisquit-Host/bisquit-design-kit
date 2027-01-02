import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { type ComponentProps, type ReactNode, useId, useState, useLayoutEffect, useRef } from "react";
import { Icon, type IconLike } from "./basics.tsx";

import { useControls } from "./provider.tsx";

import { Field, noted, type Common } from "./field.tsx";
type Toggle = Common & {
	children?: ReactNode;
	checked?: boolean;
	defaultChecked?: boolean;
	disabled?: boolean;
	readOnly?: boolean;
	id?: string;
	name?: string;
	"aria-label"?: string;
};
function ToggleLine({ children, label, hint, error, className, control }: Toggle & { control: ReactNode }) {
	return label || children || hint || error ? (
		<label className={`bq-line ${className ?? ""}`}>
			{control}
			<span>
				{label ?? children}
				{hint && <small className="bq-caption">{hint}</small>}
				{error && (
					<small role="alert" className="bq-field-error">
						{error}
					</small>
				)}
			</span>
		</label>
	) : (
		control
	);
}
export function Switch({
	label,
	children,
	hint,
	error,
	className,
	...props
}: Toggle & Pick<BaseSwitch.Root.Props, "onCheckedChange" | "inputRef" | "required" | "value" | "form" | "onFocus" | "onBlur" | "aria-describedby" | "aria-labelledby">) {
	return (
		<ToggleLine
			{...{ label, children, hint, error, className }}
			control={
				<BaseSwitch.Root {...props} aria-invalid={!!error || undefined} className="bq-switch">
					<BaseSwitch.Thumb render={<span />} />
				</BaseSwitch.Root>
			}
		/>
	);
}
export function Checkbox({
	label,
	children,
	hint,
	error,
	className,
	...props
}: Toggle & { indeterminate?: boolean; onCheckedChange?: BaseCheckbox.Root.Props["onCheckedChange"] }) {
	return (
		<ToggleLine
			{...{ label, children, hint, error, className }}
			control={
				<BaseCheckbox.Root {...props} aria-invalid={!!error || undefined} className="bq-check">
					<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true">
						<path d={props.indeterminate ? "M3 7h8" : "M2.5 7.5l3 3 6-6.5"} />
					</svg>
				</BaseCheckbox.Root>
			}
		/>
	);
}

export type Option<T extends string = string> = {
	value: T;
	label: ReactNode;
	detail?: ReactNode;
	description?: ReactNode;
	/** Text used for typeahead and filtering when label is rich content. */
	text?: string;
	disabled?: boolean;
	icon?: ReactNode;
};

/** A few options worth comparing side by side. Longer lists belong in Select. */
export function Choices<T extends string>({
	label,
	options,
	value,
	onChange,
	min,
	cards,
}: {
	label: string;
	options: Option<T>[];
	value: T | null;
	onChange: (value: T) => void;
	/** Narrowest an option may get, in pixels. */
	min?: number;
	/** For options with several lines, like plans: more room, and the mark stays beside the name. */
	cards?: boolean;
}) {
	return (
		<RadioGroup
			className="bq-choices"
			data-cards={cards ? "" : undefined}
			aria-label={label}
			value={value}
			onValueChange={(next) => onChange(next as T)}
			style={min ? ({ "--min": `${min}px` } as React.CSSProperties) : undefined}
		>
			{options.map((option) => (
				<Radio.Root key={option.value} value={option.value} disabled={option.disabled} className="bq-choice">
					{option.icon}
					<span>
						{option.label}
						{option.detail && <small>{option.detail}</small>}
					</span>
					<span className="bq-choice-mark">
						<Icon name="check" size={14} />
					</span>
				</Radio.Root>
			))}
		</RadioGroup>
	);
}

export function TextField({
	labelAction,
	passwordVisibility,
	label,
	icon,
	error,
	prefix,
	suffix,
	hint,
	id: supplied,
	type,
	large,
	className,
	...props
}: Common &
	Omit<ComponentProps<"input">, "prefix"> & {
		/** For the one value a form is about, like the sum of a payment. */
		large?: boolean;
		labelAction?: ReactNode;
		passwordVisibility?: { visible: boolean; label?: string; onChange: (visible: boolean) => void };
		prefix?: ReactNode;
		icon?: IconLike;
		suffix?: ReactNode;
	}) {
	const generated = useId();
	const id = supplied ?? generated;
	const { t } = useControls();
	const [revealed, setVisible] = useState(false);
	const visible = passwordVisibility?.visible ?? revealed;
	return (
		<Field id={id} extra={labelAction} {...{ label, hint, error, className }}>
			<div className="bq-input" data-large={large ? "" : undefined} data-invalid={error ? "" : undefined}>
				{icon && <Icon name={icon} />}
				{prefix}
				<input {...noted(id, error, hint)} type={type === "password" && visible ? "text" : type} {...props} />
				{suffix}
				{type === "password" && (
					<button
						type="button"
						disabled={props.disabled}
						aria-label={passwordVisibility?.label ?? (visible ? t.hidePassword : t.showPassword)}
						aria-pressed={visible}
						onClick={() => (passwordVisibility?.onChange ?? setVisible)(!visible)}
					>
						<Icon name={visible ? "hide" : "show"} />
					</button>
				)}
			</div>
		</Field>
	);
}

export function Slider({
	label,
	...props
}: {
	label: string;
	value: number;
	min: number;
	max: number;
	step?: number;
	onValueChange: (value: number) => void;
}) {
	return (
		<BaseSlider.Root {...props} onValueChange={(next) => props.onValueChange(next as number)} thumbAlignment="edge">
			<BaseSlider.Control className="bq-slider">
				<BaseSlider.Track className="bq-slider-track">
					<BaseSlider.Indicator className="bq-slider-fill" />
					<BaseSlider.Thumb className="bq-slider-thumb" aria-label={label} />
				</BaseSlider.Track>
			</BaseSlider.Control>
		</BaseSlider.Root>
	);
}

// Measure after the commit: compact tabs change both the old and new item's width.
function TabHighlight({ value, count }: { value: string | number | null; count: number }) {
	const ref = useRef<HTMLSpanElement>(null);
	const previous = useRef<HTMLElement | null>(null);
	useLayoutEffect(() => {
		const mark = ref.current;
		const list = mark?.parentElement;
		if (!mark || !list) return;
		const active = list.querySelector<HTMLElement>(":scope > .bq-tab[data-active]");
		const old = previous.current;
		previous.current = active;
		mark.hidden = !active;
		if (!active) return;

		const place = (slide: boolean) => {
			const left = active.offsetLeft;
			const right = left + active.offsetWidth;
			const translate = `${left}px`;
			const width = `${active.offsetWidth}px`;
			if (mark.style.translate !== translate || mark.style.width !== width) {
				mark.toggleAttribute("data-slide", slide);
				mark.style.translate = translate;
				mark.style.width = width;
			}
			mark.style.top = `${active.offsetTop}px`;
			mark.style.height = `${active.offsetHeight}px`;
			if (left < list.scrollLeft) list.scrollLeft = left - 4;
			else if (right > list.scrollLeft + list.clientWidth) list.scrollLeft = right - list.clientWidth + 4;
		};
		place(!!old?.isConnected && old !== active);
		const observer = new ResizeObserver(() => place(false));
		observer.observe(list);
		for (const item of list.querySelectorAll(":scope > .bq-tab")) observer.observe(item);
		return () => observer.disconnect();
	}, [value, count]);
	return <span ref={ref} className="bq-tabs-highlight" aria-hidden="true" />;
}

type TabItem = { value: string; label: ReactNode; icon?: IconLike };
type TabsProps = {
	label: string;
	/** Outer layout only. */
	className?: string;
	compact?: boolean;
	page?: boolean;
	value: string;
} & (
	| { tabs: readonly (TabItem & { disabled?: boolean; content?: ReactNode; href?: never })[]; onChange: (value: string) => void }
	| { tabs: readonly (TabItem & { href: string; content?: never; disabled?: never })[]; onChange?: never }
);

/** Use page for the main sections under a title. For routes, provide href on every item instead of onChange. */
export function Tabs({ compact, page, label, tabs, value, onChange, className }: TabsProps) {
	const { Link } = useControls();
	const root = `bq-tabs-root ${className ?? ""}`;
	const strip = { className: "bq-tabs", "data-page": page ? "" : undefined, "aria-label": label };
	const title = (tab: TabItem) => (
		<>
			{tab.icon && <Icon name={tab.icon} />}
			{compact && tab.icon && tab.value !== value ? <span className="bq-sr-only">{tab.label}</span> : tab.label}
		</>
	);
	if (!onChange) {
		return (
			<div className={root}>
				<nav {...strip}>
					{tabs.map((tab) => (
						<Link
							key={tab.value}
							href={tab.href}
							className="bq-tab"
							aria-current={tab.value === value ? "page" : undefined}
							data-active={tab.value === value ? "" : undefined}
						>
							{title(tab)}
						</Link>
					))}
					<TabHighlight value={value} count={tabs.length} />
				</nav>
			</div>
		);
	}
	const change: BaseTabs.Root.Props["onValueChange"] = (next, details) => {
		// A pointer focuses before clicking. Committing both can push the same route twice.
		const { event } = details;
		if (event.type === "focusin" && event.target instanceof HTMLElement && !event.target.matches(":focus-visible")) {
			details.cancel();
			return;
		}
		if (typeof next === "string") onChange(next);
	};
	return (
		<BaseTabs.Root className={root} value={value} onValueChange={change}>
			<BaseTabs.List {...strip} activateOnFocus>
				{tabs.map((tab) => (
					<BaseTabs.Tab key={tab.value} value={tab.value} disabled={tab.disabled} className="bq-tab">
						{title(tab)}
					</BaseTabs.Tab>
				))}
				<TabHighlight value={value} count={tabs.length} />
			</BaseTabs.List>
			{tabs.map(
				(tab) =>
					tab.content !== undefined && (
						<BaseTabs.Panel key={tab.value} value={tab.value} className="bq-tab-panel">
							{tab.content}
						</BaseTabs.Panel>
					),
			)}
		</BaseTabs.Root>
	);
}

export type SegmentedOption<T extends string | number> = { value: T; label: ReactNode; disabled?: boolean };

/** A single form or filter value on the same track as local tabs. */
export function Segmented<T extends string | number>({
	label, hideLabel, options, value, onChange, className, name,
}: {
	label: string;
	hideLabel?: boolean;
	className?: string;
	name?: string;
	options: readonly SegmentedOption<T>[];
	value: T | null;
	onChange: (value: T) => void;
}) {
	return (
		<div className={`bq-field bq-tabs-root ${className ?? ""}`}>
			{!hideLabel && <span className="bq-field-label">{label}</span>}
			<RadioGroup
				className="bq-tabs"
				aria-label={label}
				name={name}
				value={value}
				onValueChange={(next) => { if (next !== null) onChange(next); }}
			>
				{options.map((option) => (
					<Radio.Root
						key={`${typeof option.value}:${option.value}`}
						className="bq-tab"
						value={option.value}
						disabled={option.disabled}
						data-active={option.value === value ? "" : undefined}
					>
						{option.label}
					</Radio.Root>
				))}
				<TabHighlight value={value} count={options.length} />
			</RadioGroup>
		</div>
	);
}
