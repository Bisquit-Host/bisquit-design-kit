import { Combobox } from "@base-ui/react/combobox";
import { NumberField as BaseNumber } from "@base-ui/react/number-field";
import { OTPField } from "@base-ui/react/otp-field";
import { Popover } from "@base-ui/react/popover";
import { type ComponentProps, type KeyboardEvent, type ReactNode, useId, useRef, useState } from "react";
import { Button, Card, Icon, IconButton } from "./basics.tsx";
import { useControls, useKit } from "./provider.tsx";

import { Field, noted, type Common } from "./field.tsx";

/** Grows with its text up to `rows`, then scrolls. Counts characters only when the limit gets close. */
export function TextArea({
	id: supplied,
	className,
	label,
	hint,
	error,
	rows = 8,
	minRows,
	autosize = true,
	style,
	onChange,
	maxLength,
	...props
}: Common & Omit<ComponentProps<"textarea">, "value" | "defaultValue"> & {
	value?: string;
	defaultValue?: string;
	minRows?: number;
	autosize?: boolean;
}) {
	const { t } = useControls();
	const generated = useId();
	const id = supplied ?? generated;
	const [length, setLength] = useState(props.defaultValue?.length ?? 0);
	const left = maxLength === undefined ? Number.POSITIVE_INFINITY : maxLength - (props.value?.length ?? length);
	return (
		<Field
			id={id}
			className={className}
			label={label}
			hint={hint}
			error={error}
			extra={
				maxLength !== undefined &&
				left <= maxLength * 0.2 && (
					<span className="bq-caption bq-num" data-low={left <= 0 ? "" : undefined}>
						{t.left(Math.max(0, left))}
					</span>
				)
			}
		>
			<textarea
				className="bq-input bq-textarea"
				maxLength={maxLength}
				rows={autosize ? minRows : rows}
				style={{
					"--rows": rows,
					minHeight: minRows ? `calc(${minRows}lh + 20px)` : undefined,
					...(!autosize && { fieldSizing: "fixed", minHeight: 0, maxHeight: "none" }),
					...style,
				} as React.CSSProperties}
				onChange={(event) => {
					if (maxLength !== undefined && props.value === undefined) setLength(event.currentTarget.value.length);
					onChange?.(event);
				}}
				data-invalid={error ? "" : undefined}
				{...noted(id, error, hint)}
				{...props}
			/>
		</Field>
	);
}

/** Hold a button to run through values, or drag across the label. */
export function NumberField({
	id: supplied,
	label,
	hint,
	error,
	unit,
	value,
	onChange,
	min,
	max,
	step = 1,
	big = step * 10,
	disabled,
	readOnly,
	name,
	inputRef,
	inputProps,
	required,
	prefix,
	suffix,
	format,
	hideControls,
	smallStep,
	placeholder,
	className,
	allowOutOfRange,
}: Common & {
	id?: string;
	disabled?: boolean;
	readOnly?: boolean;
	name?: string;
	inputRef?: React.Ref<HTMLInputElement>;
	/** Props and ref for the visible editor. inputRef belongs to the hidden form input. */
	inputProps?: Omit<ComponentProps<"input">, "value" | "defaultValue" | "name" | "type" | "onChange" | "size">;
	prefix?: ReactNode;
	suffix?: ReactNode;
	hideControls?: boolean;
	required?: boolean;
	format?: Intl.NumberFormatOptions;
	smallStep?: number;
	placeholder?: string;
	allowOutOfRange?: boolean;
	unit?: string;
	value: number | null;
	onChange: (value: number | null) => void;
	min?: number;
	max?: number;
	step?: number;
	big?: number;
}) {
	const { t, locale } = useControls();
	const generated = useId();
	const id = supplied ?? generated;
	return (
		<BaseNumber.Root
			className={className}
			allowOutOfRange={allowOutOfRange}
			format={format}
			required={required}
			smallStep={smallStep}
			disabled={disabled}
			readOnly={readOnly}
			name={name}
			inputRef={inputRef}
			id={id}
			value={value}
			onValueChange={(next) => onChange(next)}
			min={min}
			max={max}
			step={step}
			largeStep={big}
			locale={locale}
		>
			<Field
				id={id}
				hint={hint}
				error={error}
				extra={
					label && (
						<BaseNumber.ScrubArea className="bq-scrub">
							<label className="bq-field-label" htmlFor={id}>
								{label}
							</label>
							<BaseNumber.ScrubAreaCursor>
								<Icon name="choose" />
							</BaseNumber.ScrubAreaCursor>
						</BaseNumber.ScrubArea>
					)
				}
			>
				<BaseNumber.Group className="bq-input bq-number" data-invalid={error ? "" : undefined}>
					{prefix}
					<BaseNumber.Input
						placeholder={placeholder}
						className="bq-num"
						aria-invalid={!!error || undefined}
						aria-describedby={error || hint ? `${id}-note` : undefined}
						{...inputProps}
					/>
					{unit && <span className="bq-unit">{unit}</span>}
					{suffix}
					{!hideControls && <span className="bq-stepper">
						<BaseNumber.Decrement aria-label={t.less}>
							<Icon name="remove" size={16} />
						</BaseNumber.Decrement>
						<BaseNumber.Increment aria-label={t.more}>
							<Icon name="add" size={16} />
						</BaseNumber.Increment>
					</span>}
				</BaseNumber.Group>
			</Field>
		</BaseNumber.Root>
	);
}

type Choice = { value: string; label: string };
/** Several picks from a known list. Typing filters it. */
export function MultiSelect({
	label,
	hint,
	error,
	options,
	value,
	onChange,
	placeholder,
	none,
}: Common & { options: Choice[]; value: string[]; onChange: (value: string[]) => void; placeholder?: string; none?: string }) {
	const { t } = useKit();
	const id = useId();
	const box = useRef<HTMLDivElement>(null);
	const picked = value.map((key) => options.find((option) => option.value === key)).filter((option) => option !== undefined);
	return (
		<Combobox.Root
			items={options}
			multiple
			value={picked}
			onValueChange={(next: Choice[], details) => {
				// Escape closes the list. By default it would also throw away everything picked so far.
				if (details.reason === "escape-key") return details.cancel();
				onChange(next.map((option) => option.value));
			}}
			isItemEqualToValue={(a: Choice, b: Choice) => a.value === b.value}
		>
			<Field id={id} label={label} hint={hint} error={error}>
				<Combobox.Chips className="bq-input bq-chips" ref={box} data-invalid={error ? "" : undefined}>
					{picked.map((option) => (
						<Combobox.Chip key={option.value} className="bq-chip" aria-label={option.label}>
							{option.label}
							<Combobox.ChipRemove className="bq-chip-remove" aria-label={t.removeItem(option.label)}>
								<Icon name="close" size={13} />
							</Combobox.ChipRemove>
						</Combobox.Chip>
					))}
					<Combobox.Input placeholder={picked.length ? "" : (placeholder ?? t.choose)} {...noted(id, error, hint)} />
					<Combobox.Trigger className="bq-chips-open" aria-label={t.showList}>
						<Icon name="choose" />
					</Combobox.Trigger>
				</Combobox.Chips>
			</Field>
			<Combobox.Portal>
				<Combobox.Positioner className="bq-positioner" sideOffset={6} anchor={box}>
					<Combobox.Popup className="bq-popup bq-options">
						<Combobox.Empty className="bq-options-none">{none ?? t.nothingFound}</Combobox.Empty>
						<Combobox.List>
							{(option: Choice) => (
								<Combobox.Item key={option.value} value={option} className="bq-item">
									{option.label}
									<Combobox.ItemIndicator className="bq-item-check">
										<Icon name="check" />
									</Combobox.ItemIndicator>
								</Combobox.Item>
							)}
						</Combobox.List>
					</Combobox.Popup>
				</Combobox.Positioner>
			</Combobox.Portal>
		</Combobox.Root>
	);
}

/** Free values: names, addresses, domains. Enter, comma or space adds one; pasting a list adds them all. */
export function TagsField({
	label,
	hint,
	value,
	onChange,
	check,
	placeholder,
}: Omit<Common, "error"> & {
	value: string[];
	onChange: (value: string[]) => void;
	/** Returns what is wrong with a value, if anything. */ check?: (tag: string) => string | undefined;
	placeholder?: string;
}) {
	const { t } = useKit();
	const id = useId();
	const [text, setText] = useState("");
	const [error, setError] = useState<string>();
	const [doomed, setDoomed] = useState(false);
	const input = useRef<HTMLInputElement>(null);
	const add = (raw: string) => {
		const next = [...value];
		const rejected: string[] = [];
		let problem: string | undefined;
		for (const tag of raw.split(/[\s,;]+/).filter(Boolean)) {
			const wrong = check?.(tag);
			if (wrong) {
				problem ??= wrong;
				rejected.push(tag);
			} else if (!next.includes(tag)) next.push(tag);
		}
		setError(problem);
		setText(rejected.join(" "));
		if (next.length !== value.length) onChange(next);
	};
	const press = (event: KeyboardEvent<HTMLInputElement>) => {
		if (["Enter", ",", " "].includes(event.key)) {
			event.preventDefault();
			if (text.trim()) add(text);
		} else if (event.key === "Backspace" && !text && value.length) {
			// The first Backspace marks the last tag, the second removes it.
			if (doomed) onChange(value.slice(0, -1));
			setDoomed(!doomed);
			return;
		}
		setDoomed(false);
	};
	return (
		<Field id={id} label={label} hint={hint} error={error}>
			<div
				className="bq-input bq-chips"
				data-invalid={error ? "" : undefined}
				onMouseDown={(event) => {
					if (event.target === event.currentTarget) {
						event.preventDefault();
						input.current?.focus();
					}
				}}
			>
				{value.map((tag, i) => (
					<span key={tag} className="bq-chip" data-doomed={doomed && i === value.length - 1 ? "" : undefined}>
						{tag}
						<button
							type="button"
							className="bq-chip-remove"
							aria-label={t.removeItem(tag)}
							onClick={() => {
								onChange(value.filter((other) => other !== tag));
								input.current?.focus();
							}}
						>
							<Icon name="close" size={13} />
						</button>
					</span>
				))}
				<input
					ref={input}
					value={text}
					placeholder={value.length ? "" : placeholder}
					onKeyDown={press}
					onChange={(event) => {
						setText(event.target.value);
						setError(undefined);
					}}
					onPaste={(event) => {
						event.preventDefault();
						add(`${text}${event.clipboardData.getData("text")}`);
					}}
					onBlur={() => {
						setDoomed(false);
						if (text.trim()) add(text);
					}}
					{...noted(id, error, hint)}
				/>
			</div>
		</Field>
	);
}

export type Pair = { id: string; key: string; value: string };
/** Names and values, such as environment variables. */
export function PairsField({
	pairs,
	onChange,
	fixed,
}: {
	pairs: Pair[];
	onChange: (pairs: Pair[]) => void;
	/** Names that belong to the server and can't be renamed or removed. */ fixed?: ReadonlySet<string>;
}) {
	const { t } = useKit();
	const list = useRef<HTMLDivElement>(null);
	const change = (id: string, part: Partial<Pair>) =>
		onChange(pairs.map((pair) => (pair.id === id ? { ...pair, ...part } : pair)));
	const add = () => {
		onChange([...pairs, { id: crypto.randomUUID(), key: "", value: "" }]);
		requestAnimationFrame(() =>
			[...(list.current?.querySelectorAll(".bq-pair") ?? [])].at(-1)?.querySelector("input")?.focus(),
		);
	};
	return (
		<div className="bq-pairs" ref={list}>
			{pairs.map((pair, i) => {
				const locked = fixed?.has(pair.key);
				// Only the later one is wrong.
				const twice = !!pair.key && pairs.findIndex((other) => other.key === pair.key) < i;
				return (
					<div className="bq-pair" key={pair.id}>
						{locked ? (
							<span className="bq-mono bq-pair-name">{pair.key}</span>
						) : (
							<div className="bq-input" data-invalid={twice ? "" : undefined}>
								<input
									className="bq-mono"
									aria-label={t.name}
									aria-invalid={twice || undefined}
									placeholder={t.namePlaceholder}
									value={pair.key}
									onChange={(event) => change(pair.id, { key: event.target.value.toUpperCase().replace(/[^A-Z0-9_]/g, "_") })}
								/>
							</div>
						)}
						<div className="bq-input">
							<input
								className="bq-mono"
								aria-label={t.valueOf(pair.key)}
								placeholder={t.valuePlaceholder}
								value={pair.value}
								onChange={(event) => change(pair.id, { value: event.target.value })}
							/>
						</div>
						{locked ? (
							<span />
						) : (
							<IconButton
								size="small"
								icon="delete"
								label={t.remove}
								onClick={() => onChange(pairs.filter((other) => other.id !== pair.id))}
							/>
						)}
						{twice && (
							<span className="bq-field-error">
								<Icon name="danger" />
								{t.nameTaken(pair.key)}
							</span>
						)}
					</div>
				);
			})}
			<div>
				<Button size="small" icon="add" onClick={add}>
					{t.add}
				</Button>
			</div>
		</div>
	);
}

/** The code from an app or an email. Paste works, and the last digit sends it. */
export function CodeField({
	label,
	length = 6,
	error,
	value,
	onChange,
	onComplete,
	disabled,
}: {
	label: string;
	length?: number;
	error?: string;
	value: string;
	onChange: (value: string) => void;
	onComplete: (value: string) => void;
	disabled?: boolean;
}) {
	const { t } = useKit();
	const id = useId();
	return (
		<Field id={id} label={label} error={error}>
			<OTPField.Root
				id={id}
				className="bq-code-field"
				length={length}
				value={value}
				onValueChange={onChange}
				onValueComplete={onComplete}
				disabled={disabled}
				data-shake={error ? "" : undefined}
			>
				{Array.from({ length }, (_, i) => (
					<OTPField.Input key={i} className="bq-input bq-num" aria-label={t.digit(i + 1)} />
				))}
			</OTPField.Root>
		</Field>
	);
}

const sameDay = (a?: Date, b?: Date) => !!a && !!b && a.toDateString() === b.toDateString();
export function Calendar({
	selected,
	defaultMonth = selected ?? new Date(),
	min,
	max,
	onSelect,
	className,
}: {
	selected?: Date;
	defaultMonth?: Date;
	min?: Date;
	max?: Date;
	onSelect: (date: Date) => void;
	className?: string;
}) {
	const { t, locale } = useKit();
	// 5 January 2026 was a Monday.
	const dayNames = Array.from({ length: 7 }, (_, i) =>
		new Date(2026, 0, 5 + i).toLocaleDateString(locale, { weekday: "short" }),
	);
	const [month, setMonth] = useState(new Date(defaultMonth.getFullYear(), defaultMonth.getMonth(), 1));
	const grid = useRef<HTMLDivElement>(null);
	const lead = (month.getDay() + 6) % 7;
	const days = Array.from(
		{ length: Math.ceil((lead + new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate()) / 7) * 7 },
		(_, i) => new Date(month.getFullYear(), month.getMonth(), i - lead + 1),
	);
	const turn = (by: number) => setMonth(new Date(month.getFullYear(), month.getMonth() + by, 1));
	const early = (day: Date) =>
		(!!min && day < new Date(min.getFullYear(), min.getMonth(), min.getDate())) ||
		(!!max && day > new Date(max.getFullYear(), max.getMonth(), max.getDate()));
	const move = (event: KeyboardEvent, day: Date) => {
		const by = { ArrowLeft: -1, ArrowRight: 1, ArrowUp: -7, ArrowDown: 7 }[event.key];
		if (!by) return;
		event.preventDefault();
		const to = new Date(day.getFullYear(), day.getMonth(), day.getDate() + by);
		if (early(to)) return;
		setMonth(new Date(to.getFullYear(), to.getMonth(), 1));
		requestAnimationFrame(() => grid.current?.querySelector<HTMLElement>(`[data-day="${to.toDateString()}"]`)?.focus());
	};
	return (
		<div className={`bq-calendar ${className ?? ""}`}>
			<div className="bq-calendar-top">
				<b>{month.toLocaleDateString(locale, { month: "long", year: "numeric" }).replace(" г.", "")}</b>
				<Button variant="quiet" size="small" icon="previous" aria-label={t.previousMonth} onClick={() => turn(-1)} />
				<Button variant="quiet" size="small" icon="next" aria-label={t.nextMonth} onClick={() => turn(1)} />
			</div>
			<div className="bq-calendar-days" ref={grid}>
				{dayNames.map((name) => (
					<span key={name} className="bq-caption">
						{name}
					</span>
				))}
				{days.map((day) => (
					<button
						key={day.toDateString()}
						type="button"
						className="bq-day bq-num"
						data-day={day.toDateString()}
						data-other={day.getMonth() === month.getMonth() ? undefined : ""}
						data-today={sameDay(day, new Date()) ? "" : undefined}
						aria-pressed={sameDay(day, selected)}
						aria-label={day.toLocaleDateString(locale, { day: "numeric", month: "long" })}
						disabled={early(day)}
						tabIndex={
							sameDay(day, selected) || (!days.some((other) => sameDay(other, selected)) && day.getDate() === 1) ? 0 : -1
						}
						onKeyDown={(event) => move(event, day)}
						onClick={() => {
							onSelect(day);
						}}
					>
						{day.getDate()}
					</button>
				))}
			</div>
		</div>
	);
}

export function DateField({
	label,
	hint,
	error,
	value,
	onChange,
	min,
	max,
	disabled,
	readOnly,
	placeholder,
	className,
	time,
	id: supplied,
	"aria-label": ariaLabel,
}: Common & {
	id?: string;
	"aria-label"?: string;
	/** Also pick the hour and minute. The calendar then stays open after a day is chosen. */
	time?: boolean;
	value: Date | null;
	onChange: (value: Date) => void;
	min?: Date;
	max?: Date;
	disabled?: boolean;
	readOnly?: boolean;
	placeholder?: string;
}) {
	const { t, locale } = useKit();
	const generated = useId();
	const id = supplied ?? generated;
	const [open, setOpen] = useState(false);
	const clock = value ? `${String(value.getHours()).padStart(2, "0")}:${String(value.getMinutes()).padStart(2, "0")}` : "";
	const popup = useRef<HTMLDivElement>(null);
	return (
		<Popover.Root open={open} onOpenChange={setOpen}>
			<Field className={className} id={id} label={label} hint={hint} error={error}>
				<Popover.Trigger disabled={disabled || readOnly} {...noted(id, error, hint)} aria-label={ariaLabel} className="bq-input bq-select">
					{value
						? `${value.toLocaleDateString(locale, { day: "numeric", month: "long", year: "numeric" }).replace(" г.", "")}${time ? `, ${clock}` : ""}`
						: placeholder}
					<Icon name="calendar" />
				</Popover.Trigger>
			</Field>
			<Popover.Portal>
				<Popover.Positioner className="bq-positioner" sideOffset={6} align="start">
					<Popover.Popup
						ref={popup}
						className="bq-popup bq-date-popup"
						initialFocus={() => popup.current?.querySelector<HTMLElement>("[aria-pressed=true]") ?? true}
					>
						<Calendar
							selected={value ?? undefined}
							min={min}
							max={max}
							onSelect={(day) => {
								if (!time) {
									onChange(day);
									setOpen(false);
									return;
								}
								const from = value ?? new Date();
								onChange(new Date(day.getFullYear(), day.getMonth(), day.getDate(), from.getHours(), from.getMinutes()));
							}}
						/>
						{time && (
							<label className="bq-time">
								{t.time}
								<span className="bq-input">
									<input
										type="time"
										className="bq-num"
										value={clock}
										onChange={(event) => {
											const [hours, minutes] = event.target.value.split(":").map(Number);
											if (minutes === undefined) return;
											const day = value ?? new Date();
											onChange(new Date(day.getFullYear(), day.getMonth(), day.getDate(), hours, minutes));
										}}
									/>
								</span>
							</label>
						)}
					</Popover.Popup>
				</Popover.Positioner>
			</Popover.Portal>
		</Popover.Root>
	);
}

/** One group of settings. */
export function Settings({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
	return (
		<Card className="bq-settings">
			<h3 className="bq-heading">{title}</h3>
			{note && <p className="bq-secondary">{note}</p>}
			{children}
		</Card>
	);
}

/** What it is on the left, the control on the right. On phones the control goes underneath. */
export function Setting({
	title,
	detail,
	wide,
	children,
	icon,
	status,
}: {
	title: ReactNode;
	icon?: ReactNode;
	status?: ReactNode;
	detail?: ReactNode;
	/** Long controls take the whole width. */ wide?: boolean;
	children: ReactNode;
}) {
	return (
		<div className="bq-setting" data-wide={wide ? "" : undefined}>
			<div className="bq-setting-info">
				{icon && <span className="bq-setting-icon">{icon}</span>}
				<div>
					<b>{title}</b>
					{detail && <div className="bq-setting-detail">{detail}</div>}
				</div>
			</div>
			<div className="bq-setting-control">
				{status}
				{children}
			</div>
		</div>
	);
}

/** Appears once something differs from what is saved, and leaves when it no longer does. */
export function SaveBar({
	changes,
	state = "idle",
	onSave,
	onReset,
}: {
	changes: number;
	state?: "idle" | "busy" | "done";
	onSave: () => void;
	onReset: () => void;
}) {
	const { t } = useKit();
	const [shown, setShown] = useState(changes);
	if (changes > 0 && changes !== shown) setShown(changes);
	const open = changes > 0 || state !== "idle";
	return (
		<div className="bq-save" data-open={open ? "" : undefined} inert={!open} role="region" aria-label={t.unsavedChanges}>
			<span>
				{t.unsaved}: <span className="bq-num">{shown}</span>
			</span>
			<Button size="small" variant="quiet" disabled={state !== "idle"} onClick={onReset}>
				{t.reset}
			</Button>
			<Button size="small" variant="main" state={state} onClick={onSave}>
				{t.save}
			</Button>
		</div>
	);
}
