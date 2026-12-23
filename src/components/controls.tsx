import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { type ComponentProps, type ReactNode, useId, useState } from "react";
import { Icon, type IconLike } from "./basics.tsx";

import { useKit } from "./provider.tsx";

export { RadioGroup };
export const RadioItem = Radio.Root;
export const RadioIndicator = Radio.Indicator;

type Toggle = { children: ReactNode; checked?: boolean; defaultChecked?: boolean; onCheckedChange?: (on: boolean) => void };

/** Takes effect immediately. Use a checkbox when a form is submitted later. */
export function Switch({ children, ...props }: Toggle) {
	return <label className="bq-line"><span>{children}</span><BaseSwitch.Root className="bq-switch" {...props}><BaseSwitch.Thumb render={<span />} /></BaseSwitch.Root></label>;
}

export function Checkbox({ children, ...props }: Toggle) {
	return (
		<label className="bq-line">
			<BaseCheckbox.Root className="bq-check" {...props}><svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d="M2.5 7.5l3 3 6-6.5" /></svg></BaseCheckbox.Root>
			<span>{children}</span>
		</label>
	);
}

export type Option<T extends string = string> = { value: T; label: ReactNode; detail?: ReactNode; icon?: ReactNode };

/** A few options worth comparing side by side. Longer lists belong in Select. */
export function Choices<T extends string>({ label, options, value, onChange, min }: { label: string; options: Option<T>[]; value: T; onChange: (value: T) => void; min?: number }) {
	return (
		<RadioGroup className="bq-choices" aria-label={label} value={value} onValueChange={(next) => onChange(next as T)} style={min ? ({ "--min": `${min}px` } as React.CSSProperties) : undefined}>
			{options.map((option) => (
				<Radio.Root key={option.value} value={option.value} className="bq-choice">
					{option.icon}
					<span>{option.label}{option.detail && <small>{option.detail}</small>}</span>
					<span className="bq-choice-mark"><Icon name="check" size={14} /></span>
				</Radio.Root>
			))}
		</RadioGroup>
	);
}

export function TextField({ label, icon, error, prefix, suffix, hint, id: supplied, type, ...props }: Omit<ComponentProps<"input">, "prefix"> & { prefix?: ReactNode; hint?: ReactNode; label?: string; icon?: IconLike; error?: string; suffix?: ReactNode }) {
	const generated = useId();
	const id = supplied ?? generated;
	const { t } = useKit();
	const [visible, setVisible] = useState(false);
	return (
		<div className="bq-field">
			{label && <label className="bq-field-label" htmlFor={id}>{label}</label>}
			<div className="bq-input" data-invalid={error ? "" : undefined}>
				{icon && <Icon name={icon} />}{prefix}
				<input id={id} type={type === "password" && visible ? "text" : type} aria-invalid={!!error} aria-describedby={error || hint ? `${id}-note` : undefined} {...props} />
				{suffix}
				{type === "password" && <button type="button" disabled={props.disabled} aria-label={visible ? t.hidePassword : t.showPassword} onClick={() => setVisible(!visible)}><Icon name={visible ? "hide" : "show"} /></button>}
			</div>
			{error ? <span className="bq-field-error" id={`${id}-note`}><Icon name="danger" />{error}</span> : hint && <span className="bq-caption" id={`${id}-note`}>{hint}</span>}
		</div>
	);
}

export function Select({ label, options, value, onChange, disabled, readOnly, placeholder, inputRef, name }: { label: string; options: (Option & { disabled?: boolean })[]; disabled?: boolean; readOnly?: boolean; placeholder?: string; inputRef?: React.Ref<HTMLInputElement>; name?: string; value: string | null; onChange: (value: string) => void }) {
	return (
		<BaseSelect.Root disabled={disabled} readOnly={readOnly} inputRef={inputRef} name={name} items={options} value={value} onValueChange={(next) => next !== null && onChange(next)}>
			<div className="bq-field">
				<BaseSelect.Label className="bq-field-label">{label}</BaseSelect.Label>
				<BaseSelect.Trigger className="bq-input bq-select"><BaseSelect.Value placeholder={placeholder} /><Icon name="choose" /></BaseSelect.Trigger>
			</div>
			<BaseSelect.Portal>
				<BaseSelect.Positioner className="bq-positioner" sideOffset={6} alignItemWithTrigger={false}>
					<BaseSelect.Popup className="bq-popup">
						{options.map((option) => (
							<BaseSelect.Item disabled={option.disabled} key={option.value} value={option.value} className="bq-item">
								{option.icon}<BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>{option.detail}
								<BaseSelect.ItemIndicator className="bq-item-check"><Icon name="check" /></BaseSelect.ItemIndicator>
							</BaseSelect.Item>
						))}
					</BaseSelect.Popup>
				</BaseSelect.Positioner>
			</BaseSelect.Portal>
		</BaseSelect.Root>
	);
}

export function Slider({ label, ...props }: { label: string; value: number; min: number; max: number; step?: number; onValueChange: (value: number) => void }) {
	return (
		<BaseSlider.Root {...props} onValueChange={(next) => props.onValueChange(next as number)} thumbAlignment="edge">
			<BaseSlider.Control className="bq-slider">
				<BaseSlider.Track className="bq-slider-track"><BaseSlider.Indicator className="bq-slider-fill" /><BaseSlider.Thumb className="bq-slider-thumb" aria-label={label} /></BaseSlider.Track>
			</BaseSlider.Control>
		</BaseSlider.Root>
	);
}

export function Tabs({ label, tabs, value, onChange }: { label: string; tabs: { value: string; label: string; icon?: IconLike }[]; value: string; onChange: (value: string) => void }) {
	return (
		<BaseTabs.Root className="bq-tabs-root" value={value} onValueChange={(next) => onChange(String(next))}>
			<BaseTabs.List className="bq-tabs" aria-label={label} activateOnFocus>
				{tabs.map((tab) => <BaseTabs.Tab key={tab.value} value={tab.value} className="bq-tab">{tab.icon && <Icon name={tab.icon} />}{tab.label}</BaseTabs.Tab>)}
				<BaseTabs.Indicator className="bq-tabs-highlight" />
			</BaseTabs.List>
		</BaseTabs.Root>
	);
}
