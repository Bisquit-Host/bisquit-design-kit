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
}: {
	label: string;
	options: Option<T>[];
	value: T;
	onChange: (value: T) => void;
	min?: number;
}) {
	return (
		<RadioGroup
			className="bq-choices"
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
	className,
	...props
}: Common &
	Omit<ComponentProps<"input">, "prefix"> & {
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
			<div className="bq-input" data-invalid={error ? "" : undefined}>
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

/** Parts of one page. `page` is for moving between whole pages: it looks like the sidebar, with no track behind it. */
export function Tabs({
	compact,
	page,
	label,
	tabs,
	value,
	onChange,
	className,
}: {
	label: string;
	className?: string;
	compact?: boolean;
	page?: boolean;
	tabs: readonly { value: string; disabled?: boolean; label: ReactNode; content?: ReactNode; icon?: IconLike }[];
	value: string;
	onChange: (value: string) => void;
}) {
	const strip = useRef<HTMLDivElement>(null);
	useLayoutEffect(() => {
		const list = strip.current,
			active = list?.querySelector<HTMLElement>("[data-active]");
		if (!list || !active) return;
		const reveal = () => {
			const left = active.offsetLeft,
				right = left + active.offsetWidth;
			if (left < list.scrollLeft) list.scrollLeft = left - 4;
			else if (right > list.scrollLeft + list.clientWidth) list.scrollLeft = right - list.clientWidth + 4;
		};
		reveal();
		const observer = new ResizeObserver(reveal);
		observer.observe(list);
		return () => observer.disconnect();
	}, [value]);
	return (
		<BaseTabs.Root className={`bq-tabs-root ${className ?? ""}`} value={value} onValueChange={(next) => onChange(String(next))}>
			<BaseTabs.List ref={strip} className="bq-tabs" data-page={page ? "" : undefined} aria-label={label} activateOnFocus>
				{tabs.map((tab) => (
					<BaseTabs.Tab key={tab.value} value={tab.value} disabled={tab.disabled} className="bq-tab">
						{tab.icon && <Icon name={tab.icon} />}
						{compact && tab.icon && tab.value !== value ? <span className="bq-sr-only">{tab.label}</span> : tab.label}
					</BaseTabs.Tab>
				))}
				<BaseTabs.Indicator className="bq-tabs-highlight" />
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
