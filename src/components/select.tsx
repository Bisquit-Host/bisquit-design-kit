import { Combobox } from "@base-ui/react/combobox";
import { Select as BaseSelect } from "@base-ui/react/select";
import { type ComponentProps, type ReactNode, useEffect, useId, useLayoutEffect, useRef, useState } from "react";
import { Icon, Loader } from "./basics.tsx";
import type { Option } from "./controls.tsx";
import { Field, noted, type Common } from "./field.tsx";
import { useControls } from "./provider.tsx";

export type OptionGroup = { label: ReactNode; options: Option[] };
type Options = (Option | OptionGroup)[];
export type SelectProps = Common & {
	id?: string;
	options: Options;
	disabled?: boolean;
	readOnly?: boolean;
	required?: boolean;
	placeholder?: ReactNode;
	inputRef?: React.Ref<HTMLInputElement>;
	name?: string;
	value: string | null;
	display?: ReactNode;
	"aria-label"?: string;
	"aria-describedby"?: string;
	triggerProps?: ComponentProps<"button">;
	side?: "top" | "bottom";
	zIndex?: number;
	withinPortal?: boolean;
	searchable?: boolean;
	search?: string;
	onSearchChange?: (query: string) => void;
	filter?: (option: Option, query: string) => boolean;
	nothingFound?: ReactNode;
	loading?: boolean;
	loadingMore?: boolean;
	hasMore?: boolean;
	onLoadMore?: () => void;
	onOpenChange?: (open: boolean) => void;
	defaultOpen?: boolean;
} & (
	| { clearable?: false; onChange: (value: string) => void }
	| { clearable: boolean; onChange: (value: string | null) => void }
);

function More({ onLoadMore, loading }: { onLoadMore?: () => void; loading?: boolean }) {
	const ref = useRef<HTMLDivElement>(null);
	useEffect(() => {
		if (!ref.current || !onLoadMore) return;
		const observer = new IntersectionObserver(([entry]) => {
			if (entry.isIntersecting) onLoadMore();
		});
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [onLoadMore]);
	return <div className="bq-select-more" ref={ref}>{loading && <Loader />}</div>;
}

const text = (option: Option) => option.text ?? (typeof option.label === "string" ? option.label : option.value);

export function filterOptions(options: Options, matches: (option: Option) => boolean): Options {
	return options.map((item) => "options" in item ? { ...item, options: item.options.filter(matches) } : item)
		.filter((item) => "options" in item ? item.options.length > 0 : matches(item));
}

function groupRows(options: Options, searchable: boolean) {
	const Group = searchable ? Combobox.Group : BaseSelect.Group;
	const Label = searchable ? Combobox.GroupLabel : BaseSelect.GroupLabel;
	const Item = searchable ? Combobox.Item : BaseSelect.Item;
	const Text = searchable ? "span" : BaseSelect.ItemText;
	const Indicator = searchable ? Combobox.ItemIndicator : BaseSelect.ItemIndicator;
	const choice = (option: Option) => (
		<Item key={option.value} value={option.value} disabled={option.disabled} label={text(option)} className="bq-item">
			{option.icon}
			<Text>{option.label}{option.description && <small className="bq-caption">{option.description}</small>}</Text>
			{option.detail}
			<Indicator className="bq-item-check"><Icon name="check" /></Indicator>
		</Item>
	);
	return options.map((item, index) => "options" in item
		? <Group key={index}><Label className="bq-popup-title">{item.label}</Label>{item.options.map(choice)}</Group>
		: choice(item));
}

export function Select(props: SelectProps) {
	const { label, hint, error, className, options, value, disabled, readOnly, required, name, inputRef,
		searchable = false, onSearchChange, loading, loadingMore, hasMore, onLoadMore, withinPortal = true } = props;
	const { t } = useControls();
	const generated = useId();
	const id = props.id ?? generated;
	const [open, setOpen] = useState(props.defaultOpen ?? false);
	const [localSearch, setLocalSearch] = useState("");
	const query = props.search ?? localSearch;
	const input = useRef<HTMLInputElement>(null);
	// Both positioners require a Portal, even when the popup must stay inside a drawer.
	const container = useRef<HTMLDivElement>(null);
	const last = useRef<Option | undefined>(undefined);
	const previous = useRef(options);
	const displayed = loading && !options.length ? previous.current : options;
	const items = displayed.flatMap((item) => "options" in item ? item.options : [item]);
	const selected = items.find((item) => item.value === value) ?? (last.current?.value === value ? last.current : undefined);
	useLayoutEffect(() => {
		if (!loading || options.length) previous.current = options;
		last.current = selected;
	}, [options, loading, selected]);
	const updateSearch = (next: string) => {
		setLocalSearch(next);
		onSearchChange?.(next);
	};
	const changeOpen = (next: boolean) => {
		setOpen(next);
		if (!next && searchable) updateSearch("");
		props.onOpenChange?.(next);
	};
	const change = (next: string | null) => {
		if (next === null) return;
		last.current = items.find((item) => item.value === next);
		props.onChange(next);
	};
	const visible = searchable && (props.filter || !onSearchChange)
		? filterOptions(displayed, (item) => props.filter?.(item, query) ?? text(item).toLowerCase().includes(query.trim().toLowerCase()))
		: displayed;
	const root = { open, onOpenChange: changeOpen, value, onValueChange: change, name, inputRef, required, disabled, readOnly };
	const position = {
		className: "bq-positioner",
		sideOffset: 6,
		align: "start",
		side: props.side,
		collisionAvoidance: props.side === "top" ? { side: "none", align: "shift" } : undefined,
		style: { zIndex: props.zIndex },
	} satisfies Combobox.Positioner.Props;
	const Trigger = searchable ? Combobox.Trigger : BaseSelect.Trigger;
	const clear = props.clearable && selected && !disabled && !readOnly;
	const valueLabel = props.display ?? selected?.label ?? props.placeholder;
	const content = (
		<>
			{props.display == null && selected?.icon}
			<span className="bq-select-value">{valueLabel}</span>
		</>
	);
	const field = (
		<Field id={id} {...{ label, hint, error, className }}>
			<div className="bq-select-wrap" ref={container}>
				<Trigger
					className="bq-input bq-select"
					title={typeof valueLabel === "string" ? valueLabel : undefined}
					data-empty-value={!selected && (props.display == null || value === null) ? "" : undefined}
					aria-label={props["aria-label"]}
					{...noted(id, error, hint)}
					aria-describedby={props["aria-describedby"] ?? (error || hint ? id + "-note" : undefined)}
					data-invalid={error ? "" : undefined}
					{...props.triggerProps}
					onKeyDown={(event) => {
						props.triggerProps?.onKeyDown?.(event);
						if (!event.defaultPrevented && searchable && !open && !disabled && !readOnly &&
							event.key.length === 1 && event.key !== " " && !event.ctrlKey && !event.metaKey && !event.altKey) {
							event.preventDefault();
							updateSearch(event.key);
							changeOpen(true);
						}
					}}
				>
					{searchable ? <span>{content}</span> : <BaseSelect.Value>{content}</BaseSelect.Value>}
					{loading && !searchable ? <Loader /> : <Icon name="choose" />}
				</Trigger>
				{clear && <button className="bq-select-clear" type="button" aria-label={t.clearSelection}
					onClick={(event) => {
						const trigger = event.currentTarget.previousElementSibling;
						if (trigger instanceof HTMLElement) trigger.focus();
						if (props.clearable) props.onChange(null);
					}}><Icon name="close" size={16} /></button>}
			</div>
		</Field>
	);
	const rows = groupRows(visible, searchable);
	const more = (hasMore || loadingMore) && <More loading={loadingMore} onLoadMore={loadingMore || loading ? undefined : onLoadMore} />;
	const empty = !visible.length && <div className="bq-options-none" aria-busy={loading}>
		{loading ? (searchable ? "\u00a0" : <Loader />) : (props.nothingFound ?? t.nothingFound)}
	</div>;
	const popup = searchable ? (
		<Combobox.Positioner {...position}>
			<Combobox.Popup className="bq-popup bq-options bq-select-popup"
				initialFocus={(type) => {
					const list = input.current?.closest(".bq-select-popup");
					if (!query) list?.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
					return type === "touch" ? false : input.current;
				}}
			>
				<div className="bq-select-search">
					<Icon name="search" />
					<Combobox.Input ref={input} placeholder={t.search} aria-label={t.search} />
					{loading && <Loader />}
				</div>
				<Combobox.List className="bq-select-list">{rows}{empty}{more}</Combobox.List>
			</Combobox.Popup>
		</Combobox.Positioner>
	) : (
		<BaseSelect.Positioner {...position} alignItemWithTrigger={false}>
			<BaseSelect.Popup className="bq-popup bq-options bq-select-popup">
				<BaseSelect.List className="bq-select-list">{rows}{empty}{more}</BaseSelect.List>
			</BaseSelect.Popup>
		</BaseSelect.Positioner>
	);
	return searchable ? (
		<Combobox.Root<string> {...root} autoHighlight filter={null} inputValue={query}
			items={visible.flatMap(item => "options" in item ? item.options.map(option => option.value) : [item.value])}
			onInputValueChange={(next, details) => {
				if (details.reason === "input-change" || details.reason === "input-clear") updateSearch(next);
			}}
		>
			{field}
			<Combobox.Portal container={withinPortal ? undefined : container}>{popup}</Combobox.Portal>
		</Combobox.Root>
	) : (
		<BaseSelect.Root {...root} items={items}>
			{field}
			<BaseSelect.Portal container={withinPortal ? undefined : container}>{popup}</BaseSelect.Portal>
		</BaseSelect.Root>
	);
}
