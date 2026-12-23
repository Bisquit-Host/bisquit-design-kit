import { Checkbox as BaseCheckbox } from "@base-ui/react/checkbox";
import { Radio } from "@base-ui/react/radio";
import { RadioGroup } from "@base-ui/react/radio-group";
import { Select as BaseSelect } from "@base-ui/react/select";
import { Slider as BaseSlider } from "@base-ui/react/slider";
import { Switch as BaseSwitch } from "@base-ui/react/switch";
import { Tabs as BaseTabs } from "@base-ui/react/tabs";
import { type ComponentProps, type ReactNode, useId } from "react";
import type { IconName } from "../../icons";
import { Icon } from "./basics";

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

export function TextField({ label, icon, error, suffix, ...props }: ComponentProps<"input"> & { label?: string; icon?: IconName; error?: string; suffix?: ReactNode }) {
	const id = useId();
	return (
		<div className="bq-field">
			{label && <label className="bq-field-label" htmlFor={id}>{label}</label>}
			<div className="bq-input" data-invalid={error ? "" : undefined}>
				{icon && <Icon name={icon} />}
				<input id={id} aria-invalid={!!error} aria-describedby={error ? `${id}-error` : undefined} {...props} />
				{suffix}
			</div>
			{error && <span className="bq-field-error" id={`${id}-error`}><Icon name="danger" />{error}</span>}
		</div>
	);
}

export function Select({ label, options, value, onChange }: { label: string; options: { value: string; label: string }[]; value: string; onChange: (value: string) => void }) {
	return (
		<BaseSelect.Root items={options} value={value} onValueChange={(next) => next && onChange(next)}>
			<div className="bq-field">
				<BaseSelect.Label className="bq-field-label">{label}</BaseSelect.Label>
				<BaseSelect.Trigger className="bq-input bq-select"><BaseSelect.Value /><Icon name="choose" /></BaseSelect.Trigger>
			</div>
			<BaseSelect.Portal>
				<BaseSelect.Positioner className="bq-positioner" sideOffset={6} alignItemWithTrigger={false}>
					<BaseSelect.Popup className="bq-popup">
						{options.map((option) => (
							<BaseSelect.Item key={option.value} value={option.value} className="bq-item">
								<BaseSelect.ItemText>{option.label}</BaseSelect.ItemText>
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

export function Tabs({ label, tabs, value, onChange }: { label: string; tabs: { value: string; label: string; icon?: IconName }[]; value: string; onChange: (value: string) => void }) {
	return (
		<BaseTabs.Root className="bq-tabs-root" value={value} onValueChange={(next) => onChange(String(next))}>
			<BaseTabs.List className="bq-tabs" aria-label={label} activateOnFocus>
				{tabs.map((tab) => <BaseTabs.Tab key={tab.value} value={tab.value} className="bq-tab">{tab.icon && <Icon name={tab.icon} />}{tab.label}</BaseTabs.Tab>)}
				<BaseTabs.Indicator className="bq-tabs-highlight" />
			</BaseTabs.List>
		</BaseTabs.Root>
	);
}
