import { Checkbox } from "./controls.tsx";
import { type ReactNode, useLayoutEffect, useMemo, useRef, useState } from "react";
import { springCss, springs } from "../../tokens.ts";
import { Button, Icon, IconButton, Skeleton } from "./basics.tsx";
import { Menu, type MenuEntry } from "./feedback.tsx";
import { selectRange, sortRows, type Sort } from "./table-state.ts";
import { useControls, useKit } from "./provider.tsx";

export type Column<T> = {
	key: string;
	label: ReactNode;
	hidden?: boolean;
	fold?: "early" | "middle" | "late";
	/** Include units and other context that normally comes from the heading. */
	renderDetail?: (row: T) => ReactNode;
	/** A plain-text name in narrow rows when the heading is rich. */
	name?: string;
	/** Makes the column sortable. */
	sort?: (row: T) => string | number;
	/** Sort this column remotely without a local comparator. */
	sortable?: boolean;
	/** Numbers and dates line up on the right. */
	align?: "end";
	/** Leaves first (1) or second (2) when the table gets narrow. The first column never leaves. */
	drop?: 1 | 2;
	renderCell: (row: T) => ReactNode;
};

/**
 * `inline` keeps an action in sight: `true` as a button with its text, and its icon if it has one;
 * `"icon"` as the icon alone, with the text in a tooltip.
 * Use it for what people come to the row for. Everything else waits in the menu. For any other control use `renderActions`.
 */
export type RowAction = Exclude<MenuEntry, "separator"> & { inline?: boolean | "icon" };

function RowActions({ entries, label }: { entries: (RowAction | "separator")[]; label: string }) {
	const inline = entries.filter((entry): entry is RowAction => entry !== "separator" && !!entry.inline);
	const rest = entries.filter((entry) => entry === "separator" || !entry.inline);
	while (rest[0] === "separator") rest.shift();
	return (
		<div data-text={inline.some((entry) => entry.inline !== "icon") ? "" : undefined}>
			{inline.map(({ key, label, icon, inline: look, href, external, disabled, title, onSelect }, i) => {
				const shared = { size: "small" as const, href, external, disabled, onClick: onSelect };
				return look === "icon" && icon && typeof label === "string" ? (
					<IconButton key={key ?? i} {...shared} icon={icon} label={label} />
				) : (
					<Button key={key ?? i} {...shared} icon={icon} title={title}>
						{label}
					</Button>
				);
			})}
			{rest.length > 0 && (
				<Menu align="end" trigger={<Button variant="quiet" size="small" icon="more" aria-label={label} />} items={rest} />
			)}
		</div>
	);
}

function Check({
	label,
	state,
	disabled,
	onToggle,
}: {
	label: string;
	disabled?: boolean;
	state: "on" | "off" | "some";
	onToggle: (shift: boolean) => void;
}) {
	return (
		<Checkbox
			aria-label={label}
			disabled={disabled}
			checked={state === "on"}
			indeterminate={state === "some"}
			onCheckedChange={(_, details) => onToggle("shiftKey" in details.event && !!details.event.shiftKey)}
		/>
	);
}

/**
 * Rows of things you can open, sort and act on.
 * The first column carries the name, with what used to be extra columns underneath it.
 */
export function Table<T>({
	className = "",
	label,
	rows,
	columns: definitions,
	rowKey,
	rowName,
	href,
	onOpen,
	actions,
	selected,
	onSelect,
	onSelectAll,
	bulk,
	loading,
	empty,
	dense,
	defaultSort,
	serverSort,
	renderActions,
	list,
	pagination,
	ruled,
}: {
	label?: string;
	className?: string;
	ruled?: boolean;
	rows: T[];
	columns: Column<T>[];
	rowKey: (row: T) => string;
	rowName?: (row: T) => string;
	/** In server mode rows already represent the requested page in its current order. */
	serverSort?: { value?: Sort; onChange: (sort: Sort) => void };
	pagination?: React.ComponentProps<typeof Pagination>;
	renderActions?: (row: T) => ReactNode;
	list?: boolean;
	/** Where a row leads. A real link, so it opens in a new tab too. */
	href?: (row: T) => string;
	onOpen?: (row: T) => void;
	actions?: (row: T) => (RowAction | "separator")[];
	selected?: ReadonlySet<string>;
	onSelectAll?: () => void;
	onSelect?: (keys: Set<string>) => void;
	bulk?: ReactNode;
	loading?: boolean;
	empty?: ReactNode;
	dense?: boolean;
	defaultSort?: Sort;
}) {
	const columns = useMemo(() => definitions.filter((column) => !column.hidden), [definitions]);
	const { t, locale } = useKit();
	const [localSort, changeSort] = useState(defaultSort);
	const sort = serverSort ? serverSort.value : localSort;
	const setSort = serverSort?.onChange ?? changeSort;
	const body = useRef<HTMLTableSectionElement>(null);
	const tops = useRef(new Map<string, number>());
	const lastPicked = useRef<string | undefined>(undefined);
	const sorted = useMemo(() => {
		const by = columns.find((column) => column.key === sort?.key)?.sort;
		return serverSort ? rows : sortRows(rows, by, sort?.down, locale);
	}, [rows, columns, sort, locale, serverSort]);
	const order = sorted.map(rowKey).join("\n");

	// Rows travel to their new place, so you can follow the one you were looking at.
	useLayoutEffect(() => {
		const still = matchMedia("(prefers-reduced-motion: reduce)").matches;
		const { ms, ease } = springCss(springs.settle);
		const next = new Map<string, number>();
		for (const row of body.current?.querySelectorAll<HTMLElement>("tr[data-key]") ?? []) {
			const key = row.dataset.key ?? "";
			next.set(key, row.offsetTop);
			const from = tops.current.get(key);
			if (!still && from !== undefined && from !== row.offsetTop)
				row.animate([{ transform: `translateY(${from - row.offsetTop}px)` }, { transform: "none" }], {
					duration: ms,
					easing: ease,
				});
		}
		tops.current = next;
	}, [order]);

	const toggleRow = (index: number, shift: boolean) => {
		if (!selected || !onSelect) return;
		const key = rowKey(sorted[index]);
		onSelect(selectRange(sorted.map(rowKey), selected, key, shift ? lastPicked.current : undefined));
		lastPicked.current = key;
	};
	const count = selected?.size ?? 0;
	// The bar keeps its last number while it slides away.
	const [shownCount, setShownCount] = useState(count);
	if (count > 0 && count !== shownCount) setShownCount(count);
	const picks = !!selected;
	const visible = rows.map(rowKey);
	const picked = visible.filter((key) => selected?.has(key)).length;
	const toggleVisible = () => {
		lastPicked.current = undefined;
		if (onSelectAll) {
			onSelectAll();
			return;
		}
		const next = new Set(selected);
		for (const key of visible) picked === rows.length ? next.delete(key) : next.add(key);
		onSelect?.(next);
	};
	const width = columns.length + (picks ? 1 : 0) + (actions || renderActions ? 1 : 0);

	const settledEmpty = !loading && rows.length === 0;
	useLayoutEffect(() => {
		if (settledEmpty) lastPicked.current = undefined;
	}, [settledEmpty]);

	if (settledEmpty) {
		return (
			<div className={`bq-table-box ${className}`}>
				{empty}
				{pagination && <Pagination {...pagination} />}
			</div>
		);
	}

	// Shift extends the choice of rows, so it must not select the page text as well.
	return (
		<div
			data-list={list ? "" : undefined}
			className={`bq-table-box ${className}`}
			onMouseDown={(event) => picks && event.shiftKey && event.preventDefault()}
		>
			<div className="bq-table-scroll">
				<TableGrid
					dense={dense}
					ruled={ruled}
					data-stack={!list && width > 2 ? "" : undefined}
					aria-label={label}
					aria-busy={loading}
				>
					<thead>
						<tr>
							{picks && (
								<th className="bq-cell-check">
									<label className="bq-select-all">
										<Check
											label={t.selectAll}
											disabled={loading}
											state={picked === 0 ? "off" : picked === rows.length ? "on" : "some"}
											onToggle={toggleVisible}
										/>
										<span>{t.selectAll}</span>
									</label>
								</th>
							)}
							{columns.map((column) => {
								const active = sort?.key === column.key;
								return (
									<th
										data-fold={column.fold}
										key={column.key}
										scope="col"
										data-align={column.align}
										data-drop={column.drop}
										aria-sort={active ? (sort.down ? "descending" : "ascending") : undefined}
									>
										{column.sort || (serverSort && column.sortable) ? (
											<button
												type="button"
												className="bq-sort"
												data-active={active ? "" : undefined}
												data-down={active && sort.down ? "" : undefined}
												onClick={() => setSort({ key: column.key, down: active ? !sort.down : false })}
											>
												{column.label}
												<Icon name="sortUp" size={14} />
											</button>
										) : (
											column.label
										)}
									</th>
								);
							})}
							{(actions || renderActions) && (
								<th className="bq-cell-menu">
									<span className="bq-hidden">{t.actions}</span>
								</th>
							)}
						</tr>
					</thead>
					<tbody ref={body}>
						{loading
							? Array.from({ length: 5 }, (_, i) => (
									<tr key={i}>
										{Array.from({ length: width }, (_, j) => (
											<td key={j}>
												<span
													className="bq-skeleton"
													style={{ width: `${j === 0 && !picks ? 60 : 30 + ((i * 7 + j * 13) % 35)}%` }}
												/>
											</td>
										))}
									</tr>
								))
							: sorted.map((row, index) => {
									const key = rowKey(row);
									const on = !!selected?.has(key);
									const entries = actions?.(row);
									return (
										<tr
											key={key}
											data-key={key}
											data-selected={on ? "" : undefined}
											data-opens={href || onOpen ? "" : undefined}
										>
											{picks && (
												<td className="bq-cell-check">
													<Check
														label={t.select(rowName?.(row) ?? key)}
														state={on ? "on" : "off"}
														onToggle={(shift) => toggleRow(index, shift)}
													/>
												</td>
											)}
											{columns.map((column, i) => {
												const cell = column.renderCell(row);
												return (
													<td
														key={column.key}
														data-label={column.name ?? (typeof column.label === "string" ? column.label : undefined)}
														data-fold={column.fold}
														data-primary={i === 0 ? "" : undefined}
														data-align={column.align}
														data-drop={column.drop}
													>
														{i === 0 && href ? (
															<TableLink href={href(row)}>{cell}</TableLink>
														) : i === 0 && onOpen ? (
															<button type="button" className="bq-table-open" onClick={() => onOpen(row)}>
																{cell}
															</button>
														) : (
															cell
														)}
														{i === 0 && columns.some((c) => c.fold) && (
															<div className="bq-folded">
																{columns
																	.filter((c) => c.fold)
																	.map((c) => (
																		<span key={c.key} data-show={c.fold}>
																			{(c.renderDetail ?? c.renderCell)(row)}
																		</span>
																	))}
															</div>
														)}
													</td>
												);
											})}
											{renderActions ? (
												<td className="bq-row-actions">{renderActions(row)}</td>
											) : (
												actions && (
													<td className="bq-row-actions">
														{!!entries?.length && <RowActions entries={entries} label={t.actionsFor(rowName?.(row) ?? key)} />}
													</td>
												)
											)}
										</tr>
									);
								})}
					</tbody>
				</TableGrid>
			</div>
			{pagination && <Pagination {...pagination} />}
			{bulk && (
				<div className="bq-bulk" data-open={count > 0 ? "" : undefined} inert={count === 0}>
					<span className="bq-num">{t.selected(shownCount)}</span>
					{bulk}
					<IconButton size="small" icon="close" label={t.clearSelection} onClick={() => onSelect?.(new Set())} />
				</div>
			)}
		</div>
	);
}

/** Name with an icon and the details that don't deserve their own column. */
export function NameCell({ icon, name, detail }: { icon?: ReactNode; name: ReactNode; detail?: ReactNode }) {
	return (
		<span className="bq-name-cell">
			{icon}
			<span>
				<b>{name}</b>
				{detail && <small>{detail}</small>}
			</span>
		</span>
	);
}

export function Pagination({
	page,
	pages: provided,
	total = 0,
	size = 1,
	onChange,
	className = "",
}: { page: number; className?: string; onChange: (page: number) => void } & (
	| { pages?: number; total: number; size: number }
	| { pages: number; total?: never; size?: never }
)) {
	const { t } = useControls();
	// A deletion can leave the UI on a page that no longer exists.
	const pages = Math.max(1, provided ?? Math.ceil(total / size));
	if (pages === 1 && page <= 1) return null;
	const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n > 0 && n <= pages);
	return (
		<nav className={`bq-pagination ${className}`} aria-label={t.pages}>
			{total > 0 && page <= pages && (
				<span className="bq-caption bq-num">{t.range((page - 1) * size + 1, Math.min(page * size, total), total)}</span>
			)}
			<div>
				<IconButton size="small" icon="previous" label={t.back} disabled={page === 1} onClick={() => onChange(Math.min(pages, page - 1))} />
				{near.map((n, i) => (
					<span key={n} className="bq-page-slot">
						{i > 0 && n - near[i - 1] > 1 && <span className="bq-page-gap">…</span>}
						<button
							type="button"
							className="bq-page bq-num"
							aria-current={n === page ? "page" : undefined}
							aria-label={t.page(n)}
							onClick={() => n !== page && onChange(n)}
						>
							{n}
						</button>
					</span>
				))}
				<IconButton size="small" icon="next" label={t.forward} disabled={page >= pages} onClick={() => onChange(page + 1)} />
			</div>
		</nav>
	);
}

/** Edit in place. The owner handles parsing, validation and the save on blur. */
export function InlineInput({
	className,
	onCancel,
	onBlur,
	onKeyDown,
	...props
}: React.ComponentProps<"input"> & { onCancel?: () => void }) {
	const cancelling = useRef(false);
	return (
		<input
			{...props}
			onBlur={(event) => {
				if (!cancelling.current) onBlur?.(event);
			}}
			className={`bq-inline-input ${className ?? ""}`}
			onKeyDown={(event) => {
				onKeyDown?.(event);
				if (event.defaultPrevented) return;
				if (event.key === "Enter" && !event.nativeEvent.isComposing) event.currentTarget.blur();
				if (event.key === "Escape" && onCancel) {
					event.preventDefault();
					event.stopPropagation();
					cancelling.current = true;
					try {
						onCancel();
						event.currentTarget.blur();
					} finally {
						cancelling.current = false;
					}
				}
			}}
		/>
	);
}

/** A table with custom header spans, subtotal rows or nested groups. */
export function TableGrid({
	className = "",
	dense,
	ruled = true,
	children,
	...props
}: React.ComponentProps<"table"> & { dense?: boolean; ruled?: boolean }) {
	return (
		<table
			className={`bq-table ${className}`}
			data-dense={dense ? "" : undefined}
			data-ruled={ruled ? "" : undefined}
			{...props}
		>
			{children}
		</table>
	);
}
export function TableLink({
	native,
	href,
	children,
	className = "",
	...props
}: React.ComponentProps<"a"> & { native?: boolean }) {
	const { Link: RouterLink } = useKit();
	const Link = native ? "a" : RouterLink;
	return (
		<Link {...props} className={`bq-table-open ${className}`.trim()} href={href}>
			{children}
		</Link>
	);
}
export function LoadingRows({ count = 5 }: { count?: number }) {
	return (
		<div className="bq-loading-rows" aria-busy>
			{Array.from({ length: count }, (_, i) => (
				<div key={i}>
					<Skeleton />
					<Skeleton />
					<Skeleton />
				</div>
			))}
		</div>
	);
}
