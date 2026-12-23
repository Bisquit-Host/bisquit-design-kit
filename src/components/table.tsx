import { Checkbox } from "@base-ui/react/checkbox";
import { type ReactNode, useLayoutEffect, useMemo, useRef, useState } from "react";
import { springCss, springs } from "../../tokens.ts";
import { Button, Icon, IconButton } from "./basics.tsx";
import { Menu, type MenuEntry } from "./feedback.tsx";
import { selectRange, sortRows, type Sort } from "./table-state.ts";
import { useKit } from "./provider.tsx";

export type Column<T> = {
	key: string;
	label: string;
	/** Makes the column sortable. */
	sort?: (row: T) => string | number;
	/** Sort this column remotely without a local comparator. */
	sortable?: boolean;
	/** Numbers and dates line up on the right. */
	align?: "end";
	/** Leaves first (1) or second (2) when the table gets narrow. The first column never leaves. */
	drop?: 1 | 2;
} & ({ cell: (row: T) => ReactNode; renderCell?: never } | { renderCell: (row: T) => ReactNode; cell?: never });


function Check({ label, state, onToggle }: { label: string; state: "on" | "off" | "some"; onToggle: (shift: boolean) => void }) {
	return (
		<Checkbox.Root className="bq-check" aria-label={label} checked={state === "on"} indeterminate={state === "some"} onCheckedChange={(_, details) => onToggle("shiftKey" in details.event && !!details.event.shiftKey)}>
			<svg width="14" height="14" viewBox="0 0 14 14" aria-hidden="true"><path d={state === "some" ? "M3 7h8" : "M2.5 7.5l3 3 6-6.5"} /></svg>
		</Checkbox.Root>
	);
}

/**
 * Rows of things you can open, sort and act on.
 * The first column carries the name, with what used to be extra columns underneath it.
 */
export function Table<T>({ label, rows, columns, rowKey, rowName, href, onOpen, actions, selected, onSelect, bulk, loading, empty, dense, defaultSort, serverSort, renderActions, list, pagination }: {
	label: string; rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string; rowName?: (row: T) => string;
	/** In server mode rows already represent the requested page in its current order. */
	serverSort?: { value?: Sort; onChange: (sort: Sort) => void };
	pagination?: React.ComponentProps<typeof Pagination>;
	renderActions?: (row: T) => ReactNode;
	list?: boolean;
	/** Where a row leads. A real link, so it opens in a new tab too. */
	href?: (row: T) => string; onOpen?: (row: T) => void; actions?: (row: T) => MenuEntry[];
	selected?: ReadonlySet<string>; onSelect?: (keys: Set<string>) => void; bulk?: ReactNode;
	loading?: boolean; empty?: ReactNode; dense?: boolean; defaultSort?: Sort;
}) {
	const { t, locale, Link } = useKit();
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
			if (!still && from !== undefined && from !== row.offsetTop) row.animate([{ transform: `translateY(${from - row.offsetTop}px)` }, { transform: "none" }], { duration: ms, easing: ease });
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
	const picked = visible.filter(key => selected?.has(key)).length;
	const toggleVisible = () => {
		const next = new Set(selected);
		for (const key of visible) picked === rows.length ? next.delete(key) : next.add(key);
		onSelect?.(next);
	};
	const width = columns.length + (picks ? 1 : 0) + (actions || renderActions ? 1 : 0);

	// Shift extends the choice of rows, so it must not select the page text as well.
	return (
		<div data-list={list ? "" : undefined} className="bq-table-box" onMouseDown={(event) => event.shiftKey && event.preventDefault()}>
			<table data-list={list ? "" : undefined} className="bq-table" data-dense={dense ? "" : undefined} aria-label={label} aria-busy={loading}>
				<thead>
					<tr>
						{picks && <th className="bq-cell-check"><Check label={t.selectAll} state={picked === 0 ? "off" : picked === rows.length ? "on" : "some"} onToggle={toggleVisible} /></th>}
						{columns.map((column) => {
							const active = sort?.key === column.key;
							return (
								<th key={column.key} scope="col" data-align={column.align} data-drop={column.drop} aria-sort={active ? (sort.down ? "descending" : "ascending") : undefined}>
									{column.sort || (serverSort && column.sortable) ? <button type="button" className="bq-sort" data-active={active ? "" : undefined} data-down={active && sort.down ? "" : undefined} onClick={() => setSort({ key: column.key, down: active ? !sort.down : false })}>{column.label}<Icon name="sortUp" size={14} /></button> : column.label}
								</th>
							);
						})}
						{(actions || renderActions) && <th className="bq-cell-menu"><span className="bq-hidden">{t.actions}</span></th>}
					</tr>
				</thead>
				<tbody ref={body}>
					{loading ? Array.from({ length: 5 }, (_, i) => <tr key={i}>{Array.from({ length: width }, (_, j) => <td key={j}><span className="bq-skeleton" style={{ width: `${j === 0 && !picks ? 60 : 30 + ((i * 7 + j * 13) % 35)}%` }} /></td>)}</tr>) : sorted.map((row, index) => {
						const key = rowKey(row);
						const on = !!selected?.has(key);
						return (
							<tr key={key} data-key={key} data-selected={on ? "" : undefined} data-opens={href || onOpen ? "" : undefined}>
								{picks && <td className="bq-cell-check"><Check label={t.select(rowName?.(row) ?? key)} state={on ? "on" : "off"} onToggle={(shift) => toggleRow(index, shift)} /></td>}
								{columns.map((column, i) => {
									const cell = (column.renderCell ?? column.cell)(row);
									return <td key={column.key} data-align={column.align} data-drop={column.drop}>
										{i === 0 && href ? <Link className="bq-table-open" href={href(row)}>{cell}</Link> : i === 0 && onOpen ? <button type="button" className="bq-table-open" onClick={() => onOpen(row)}>{cell}</button> : cell}
									</td>;
								})}
								{renderActions ? <td className="bq-cell-menu">{renderActions(row)}</td> : actions && <td className="bq-cell-menu"><Menu trigger={<Button variant="quiet" size="small" icon="more" aria-label={t.actionsFor(rowName?.(row) ?? key)} />} items={actions(row)} /></td>}
							</tr>
						);
					})}
				</tbody>
			</table>
			{!loading && rows.length === 0 && empty}
			{pagination && <Pagination {...pagination} />}
			{bulk && <div className="bq-bulk" data-open={count > 0 ? "" : undefined} inert={count === 0}><span className="bq-num">{t.selected(shownCount)}</span>{bulk}<IconButton size="small" icon="close" label={t.clearSelection} onClick={() => onSelect?.(new Set())} /></div>}
		</div>
	);
}

/** Name with an icon and the details that don't deserve their own column. */
export function NameCell({ icon, name, detail }: { icon?: ReactNode; name: ReactNode; detail?: ReactNode }) {
	return <span className="bq-name-cell">{icon}<span><b>{name}</b>{detail && <small>{detail}</small>}</span></span>;
}

export function Pagination({ page, pages, total, size, onChange }: { page: number; pages: number; total: number; size: number; onChange: (page: number) => void }) {
	const { t } = useKit();
	const near = [...new Set([1, page - 1, page, page + 1, pages])].filter((n) => n > 0 && n <= pages);
	return (
		<nav className="bq-pagination" aria-label={t.pages}>
			<span className="bq-caption bq-num">{t.range((page - 1) * size + 1, Math.min(page * size, total), total)}</span>
			<div>
				<IconButton size="small" icon="previous" label={t.back} disabled={page === 1} onClick={() => onChange(page - 1)} />
				{near.map((n, i) => <span key={n} className="bq-page-slot">{i > 0 && n - near[i - 1] > 1 && <span className="bq-page-gap">…</span>}<button type="button" className="bq-page bq-num" aria-current={n === page ? "page" : undefined} aria-label={t.page(n)} onClick={() => n !== page && onChange(n)}>{n}</button></span>)}
				<IconButton size="small" icon="next" label={t.forward} disabled={page === pages} onClick={() => onChange(page + 1)} />
			</div>
		</nav>
	);
}
