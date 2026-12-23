import { Checkbox } from "@base-ui/react/checkbox";
import { type ReactNode, useLayoutEffect, useMemo, useRef, useState } from "react";
import { springCss, springs } from "../../tokens.ts";
import { Button, Icon, IconButton } from "./basics.tsx";
import { Menu, type MenuEntry } from "./feedback.tsx";
import { useKit } from "./provider.tsx";

export type Column<T> = {
	key: string;
	label: string;
	cell: (row: T) => ReactNode;
	/** Makes the column sortable. */
	sort?: (row: T) => string | number;
	/** Numbers and dates line up on the right. */
	align?: "end";
	/** Leaves first (1) or second (2) when the table gets narrow. The first column never leaves. */
	drop?: 1 | 2;
};
type Sort = { key: string; down: boolean };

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
export function Table<T>({ label, rows, columns, rowKey, rowName, href, onOpen, actions, selected, onSelect, bulk, loading, empty, dense, defaultSort }: {
	label: string; rows: T[]; columns: Column<T>[]; rowKey: (row: T) => string; rowName: (row: T) => string;
	/** Where a row leads. A real link, so it opens in a new tab too. */
	href?: (row: T) => string; onOpen?: (row: T) => void; actions?: (row: T) => MenuEntry[];
	selected?: ReadonlySet<string>; onSelect?: (keys: Set<string>) => void; bulk?: ReactNode;
	loading?: boolean; empty?: ReactNode; dense?: boolean; defaultSort?: Sort;
}) {
	const { t, locale, Link } = useKit();
	const [sort, setSort] = useState(defaultSort);
	const body = useRef<HTMLTableSectionElement>(null);
	const tops = useRef(new Map<string, number>());
	const lastPicked = useRef<number | null>(null);
	const sorted = useMemo(() => {
		const by = columns.find((column) => column.key === sort?.key)?.sort;
		if (!by || !sort) return rows;
		return rows.toSorted((a, b) => {
			const [x, y] = [by(a), by(b)];
			const order = typeof x === "number" && typeof y === "number" ? x - y : String(x).localeCompare(String(y), locale, { numeric: true });
			return sort.down ? -order : order;
		});
	}, [rows, columns, sort, locale]);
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
		const next = new Set(selected);
		const on = !next.has(rowKey(sorted[index]));
		const from = shift && lastPicked.current !== null ? lastPicked.current : index;
		for (let i = Math.min(from, index); i <= Math.max(from, index); i++) next[on ? "add" : "delete"](rowKey(sorted[i]));
		lastPicked.current = index;
		onSelect(next);
	};
	const count = selected?.size ?? 0;
	// The bar keeps its last number while it slides away.
	const [shownCount, setShownCount] = useState(count);
	if (count > 0 && count !== shownCount) setShownCount(count);
	const picks = !!selected;
	const width = columns.length + (picks ? 1 : 0) + (actions ? 1 : 0);

	// Shift extends the choice of rows, so it must not select the page text as well.
	return (
		<div className="bq-table-box" onMouseDown={(event) => event.shiftKey && event.preventDefault()}>
			<table className="bq-table" data-dense={dense ? "" : undefined} aria-label={label} aria-busy={loading}>
				<thead>
					<tr>
						{picks && <th className="bq-cell-check"><Check label={t.selectAll} state={count === 0 ? "off" : count === rows.length ? "on" : "some"} onToggle={() => onSelect?.(new Set(count === rows.length ? [] : rows.map(rowKey)))} /></th>}
						{columns.map((column) => {
							const active = sort?.key === column.key;
							return (
								<th key={column.key} scope="col" data-align={column.align} data-drop={column.drop} aria-sort={active ? (sort.down ? "descending" : "ascending") : undefined}>
									{column.sort ? <button type="button" className="bq-sort" data-active={active ? "" : undefined} data-down={active && sort.down ? "" : undefined} onClick={() => setSort({ key: column.key, down: active ? !sort.down : false })}>{column.label}<Icon name="sortUp" size={14} /></button> : column.label}
								</th>
							);
						})}
						{actions && <th className="bq-cell-menu"><span className="bq-hidden">{t.actions}</span></th>}
					</tr>
				</thead>
				<tbody ref={body}>
					{loading ? Array.from({ length: 5 }, (_, i) => <tr key={i}>{Array.from({ length: width }, (_, j) => <td key={j}><span className="bq-skeleton" style={{ width: `${j === 0 && !picks ? 60 : 30 + ((i * 7 + j * 13) % 35)}%` }} /></td>)}</tr>) : sorted.map((row, index) => {
						const key = rowKey(row);
						const on = !!selected?.has(key);
						return (
							<tr key={key} data-key={key} data-selected={on ? "" : undefined} data-opens={href || onOpen ? "" : undefined}>
								{picks && <td className="bq-cell-check"><Check label={t.select(rowName(row))} state={on ? "on" : "off"} onToggle={(shift) => toggleRow(index, shift)} /></td>}
								{columns.map((column, i) => (
									<td key={column.key} data-align={column.align} data-drop={column.drop}>
										{i === 0 && href ? <Link className="bq-table-open" href={href(row)}>{column.cell(row)}</Link> : i === 0 && onOpen ? <button type="button" className="bq-table-open" onClick={() => onOpen(row)}>{column.cell(row)}</button> : column.cell(row)}
									</td>
								))}
								{actions && <td className="bq-cell-menu"><Menu trigger={<Button variant="quiet" size="small" icon="more" aria-label={t.actionsFor(rowName(row))} />} items={actions(row)} /></td>}
							</tr>
						);
					})}
				</tbody>
			</table>
			{!loading && rows.length === 0 && empty}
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
	const near = Array.from({ length: pages }, (_, i) => i + 1).filter((n) => n === 1 || n === pages || Math.abs(n - page) <= 1);
	return (
		<nav className="bq-pagination" aria-label={t.pages}>
			<span className="bq-caption bq-num">{t.range((page - 1) * size + 1, Math.min(page * size, total), total)}</span>
			<div>
				<IconButton size="small" icon="previous" label={t.back} disabled={page === 1} onClick={() => onChange(page - 1)} />
				{near.map((n, i) => <span key={n} className="bq-page-slot">{i > 0 && n - near[i - 1] > 1 && <span className="bq-page-gap">…</span>}<button type="button" className="bq-page bq-num" aria-current={n === page ? "page" : undefined} aria-label={t.page(n)} onClick={() => onChange(n)}>{n}</button></span>)}
				<IconButton size="small" icon="next" label={t.forward} disabled={page === pages} onClick={() => onChange(page + 1)} />
			</div>
		</nav>
	);
}
