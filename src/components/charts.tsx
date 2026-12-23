import { createContext, type KeyboardEvent, type PointerEvent, type ReactNode, use, useId, useLayoutEffect, useMemo, useRef, useState } from "react";
import type { IconName } from "../../icons";
import { Card, Icon, IconButton } from "./basics";
import { Table } from "./table";

export type Series = { key: string; label: string; /** A CSS colour: a metric's own, or one of --bq-series-1 to 4. */ color: string; values: (number | null)[] };
type Pointer = { index: number | null; point: (index: number | null) => void };
const Shared = createContext<Pointer | null>(null);

/** Charts inside point at the same moment together. */
export function ChartGroup({ children }: { children: ReactNode }) {
	const [index, point] = useState<number | null>(null);
	return <Shared value={useMemo(() => ({ index, point }), [index])}>{children}</Shared>;
}

/** The next round number above `value`, so gridlines land on numbers people use. */
export function niceMax(value: number): number {
	if (value <= 0) return 1;
	const unit = 10 ** Math.floor(Math.log10(value));
	return ([1, 1.5, 2, 2.5, 3, 4, 5, 6, 8, 10].find((step) => step * unit >= value * 1.02) ?? 10) * unit;
}

/** Smooth, but never above or below the real points. Breaks where data is missing. */
function curve(points: ([number, number] | null)[]): string[] {
	const runs: [number, number][][] = [[]];
	for (const point of points) point ? runs.at(-1)?.push(point) : runs.push([]);
	return runs.filter((run) => run.length > 0).map((run) => {
		const slope = run.slice(1).map(([x, y], i) => (y - run[i][1]) / (x - run[i][0]));
		const tangent = run.map((_, i) => {
			const [a, b] = [slope[i - 1], slope[i]];
			if (a === undefined || b === undefined || a * b <= 0) return 0;
			return (2 * a * b) / (a + b);
		});
		return run.map(([x, y], i) => {
			if (i === 0) return `M${x.toFixed(2)} ${y.toFixed(2)}`;
			const [px, py] = run[i - 1];
			const third = (x - px) / 3;
			return `C${(px + third).toFixed(2)} ${(py + tangent[i - 1] * third).toFixed(2)} ${(x - third).toFixed(2)} ${(y - tangent[i] * third).toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}`;
		}).join("");
	});
}

function useWidth() {
	const ref = useRef<HTMLDivElement>(null);
	const [width, setWidth] = useState(0);
	useLayoutEffect(() => {
		if (!ref.current) return;
		setWidth(ref.current.clientWidth);
		const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, []);
	return [ref, width] as const;
}

const FOOT = 26;
const TOP = 10;

/**
 * Change over time, or amounts per period.
 * There is no floating tooltip: the numbers above the chart are the readout. They show the latest value,
 * or the whole period, and switch to the moment you point at. That keeps the data uncovered and works by touch.
 */
export function Chart({ title, icon, series, labels, axis, format, tick = format, kind = "line", summary, summaryLabel, max, limit, height = 200, loading }: {
	title: string; icon?: IconName; series: Series[];
	/** Full name of each moment, for the readout. */
	labels: string[];
	/** Short name under the axis. Only some are drawn. */
	axis: string[];
	format: (value: number) => string; /** Shorter numbers for the axis, when the unit is clear from the readout. */ tick?: (value: number) => string; kind?: "line" | "bar";
	/** What the readout shows at rest, when that isn't the latest value. */
	summary?: (series: Series) => string; summaryLabel: string;
	max?: number; limit?: { value: number; label: string }; height?: number; loading?: boolean;
}) {
	const id = useId();
	const shared = use(Shared);
	const own = useState<number | null>(null);
	const [index, point] = shared ? [shared.index, shared.point] : own;
	const [asTable, setAsTable] = useState(false);
	const [box, width] = useWidth();
	const lastWidth = useRef(width);
	const resized = lastWidth.current !== width;
	useLayoutEffect(() => { lastWidth.current = width; });

	const count = labels.length;
	const totals = labels.map((_, i) => series.reduce((sum, one) => sum + (one.values[i] ?? 0), 0));
	const top = max ?? niceMax(Math.max(limit?.value ?? 0, ...(kind === "bar" ? totals : series.flatMap((one) => one.values.map((v) => v ?? 0)))));
	const GUTTER = Math.max(...[0, top / 2, top].map((value) => tick(value).length)) * 7 + 14;
	const plotW = Math.max(0, width - GUTTER);
	const plotH = height - FOOT - TOP;
	const y = (value: number) => TOP + plotH - (Math.min(value, top) / top) * plotH;
	const slot = plotW / count;
	const x = (i: number) => GUTTER + (kind === "bar" ? slot * (i + 0.5) : (plotW * i) / Math.max(1, count - 1));
	const every = Math.max(1, Math.ceil(count / Math.max(2, Math.floor(plotW / (kind === "bar" ? 46 : 84)))));
	const at = index !== null && index < count ? index : null;

	const find = (event: PointerEvent<SVGSVGElement>) => {
		const px = event.clientX - event.currentTarget.getBoundingClientRect().left - GUTTER;
		const raw = kind === "bar" ? Math.floor(px / slot) : Math.round((px / plotW) * (count - 1));
		point(Math.max(0, Math.min(count - 1, raw)));
	};
	const press = (event: KeyboardEvent) => {
		const to = { ArrowLeft: (at ?? count) - 1, ArrowRight: (at ?? -1) + 1, Home: 0, End: count - 1, Escape: null }[event.key];
		if (to === undefined) return;
		event.preventDefault();
		point(to === null ? null : Math.max(0, Math.min(count - 1, to)));
	};
	const read = (one: Series) => {
		if (at === null) return summary ? summary(one) : format(one.values.findLast((v) => v !== null) ?? 0);
		const value = one.values[at];
		return value === null ? "нет данных" : format(value);
	};
	const barWidth = Math.min(24, Math.max(3, slot - 2));

	return (
		<Card className="bq-chart" aria-busy={loading} style={series.length === 1 ? ({ "--tone": series[0].color } as React.CSSProperties) : undefined}>
			<div className="bq-chart-top">
				<div>
					<h3 className="bq-chart-title">{icon && <Icon name={icon} />}{title}</h3>
					<div className="bq-readout" aria-live="polite">
						{series.map((one) => <span key={one.key} style={{ "--tone": one.color } as React.CSSProperties}>{series.length > 1 && <i data-kind={kind} />}{series.length > 1 && <span className="bq-secondary">{one.label}</span>}<b className="bq-num">{read(one)}</b></span>)}
						<span className="bq-caption">{at === null ? summaryLabel : labels[at]}</span>
					</div>
				</div>
				<IconButton size="small" icon={asTable ? "chart" : "table"} label={asTable ? "Показать графиком" : "Показать таблицей"} onClick={() => setAsTable(!asTable)} />
			</div>
			{asTable ? (
				<div className="bq-chart-table" style={{ height }}><Table label={title} dense rows={labels.map((label, i) => ({ label, i })).reverse()} rowKey={(row) => String(row.i)} rowName={(row) => row.label} columns={[{ key: "at", label: "Время", cell: (row) => row.label }, ...series.map((one) => ({ key: one.key, label: series.length > 1 ? one.label : "Значение", align: "end" as const, cell: (row: { i: number }) => { const value = one.values[row.i]; return value === null ? "нет данных" : format(value); } }))]} /></div>
			) : (
				<div ref={box} className="bq-plot" style={{ height }}>
					{width > 0 && (
						<svg width={width} height={height} tabIndex={0} role="application" aria-label={`${title}. Стрелки влево и вправо показывают значения.`} onPointerMove={find} onPointerDown={find} onPointerLeave={() => point(null)} onBlur={() => point(null)} onKeyDown={press} data-still={resized ? "" : undefined}>
							{[0, 0.25, 0.5, 0.75, 1].map((part) => <g key={part}><line x1={GUTTER} x2={width} y1={y(top * part)} y2={y(top * part)} className="bq-grid" />{part % 0.5 === 0 && <text x={GUTTER - 10} y={y(top * part) + 4} textAnchor="end" className="bq-axis">{tick(top * part)}</text>}</g>)}
							{axis.map((name, i) => (count - 1 - i) % every === 0 && <text key={i} x={x(i)} y={height - 6} textAnchor={kind === "line" && i === count - 1 ? "end" : kind === "line" && i === 0 ? "start" : "middle"} className="bq-axis">{name}</text>)}
							{limit && <g><line x1={GUTTER} x2={width} y1={y(limit.value)} y2={y(limit.value)} className="bq-limit" /><text x={width} y={y(limit.value) + (y(limit.value) < 24 ? 15 : -6)} textAnchor="end" className="bq-axis bq-limit-name">{limit.label}</text></g>}
							{kind === "line" ? series.map((one) => {
								const points = one.values.map((value, i): [number, number] | null => (value === null ? null : [x(i), y(value)]));
								const runs = curve(points);
								const ends = points.reduce<[number, number][]>((all, p, i) => { if (p && !points[i - 1]) all.push([p[0], p[0]]); else if (p) all[all.length - 1][1] = p[0]; return all; }, []);
								return (
									<g key={one.key} style={{ "--tone": one.color } as React.CSSProperties}>
										{series.length === 1 && <linearGradient id={id} x1="0" x2="0" y1={TOP} y2={height - FOOT} gradientUnits="userSpaceOnUse"><stop stopColor="var(--tone)" stopOpacity=".2" /><stop offset="1" stopColor="var(--tone)" stopOpacity="0" /></linearGradient>}
										{series.length === 1 && runs.map((run, i) => <path key={`a${i}`} d={`${run}L${ends[i][1].toFixed(2)} ${height - FOOT}L${ends[i][0].toFixed(2)} ${height - FOOT}Z`} fill={`url(#${id})`} />)}
										{runs.map((run, i) => <path key={`l${i}`} d={run} className="bq-line-mark" />)}
									</g>
								);
							}) : labels.map((label, i) => {
								let base = 0;
								const shown = series.filter((one) => (one.values[i] ?? 0) > 0);
								return (
									<g key={label} className="bq-bars" data-dim={at !== null && at !== i ? "" : undefined}>
										{shown.map((one, s) => {
											const value = one.values[i] ?? 0;
											const [low, high] = [y(base), y(base + value)];
											base += value;
											const h = Math.max(1, low - high - (s < shown.length - 1 ? 2 : 0));
											const r = s === shown.length - 1 ? Math.min(4, h, barWidth / 2) : 0;
											const [l, w, t] = [x(i) - barWidth / 2, barWidth, low - h];
											return <path key={one.key} fill={one.color} d={`M${l} ${low}V${t + r}Q${l} ${t} ${l + r} ${t}H${l + w - r}Q${l + w} ${t} ${l + w} ${t + r}V${low}Z`} />;
										})}
									</g>
								);
							})}
							{at !== null && kind === "line" && <g className="bq-cross"><line x1={x(at)} x2={x(at)} y1={TOP} y2={height - FOOT} />{series.map((one) => { const value = one.values[at]; return value !== null && <circle key={one.key} cx={x(at)} cy={y(value)} r="5" fill={one.color} />; })}</g>}
						</svg>
					)}
				</div>
			)}
		</Card>
	);
}

/** One whole split into parts: where the disk space or the money went. */
export function Breakdown({ parts, format, label }: { parts: { key: string; label: string; value: number; color: string }[]; format: (value: number) => string; label: string }) {
	const [active, setActive] = useState<string | null>(null);
	const sum = parts.reduce((all, part) => all + part.value, 0);
	return (
		<div className="bq-breakdown" onPointerLeave={() => setActive(null)}>
			<div className="bq-breakdown-bar" role="img" aria-label={`${label}: ${parts.map((part) => `${part.label} ${format(part.value)}`).join(", ")}`}>
				{parts.filter((part) => part.value > 0).map((part) => <i key={part.key} style={{ flexGrow: part.value, background: part.color }} data-dim={active && active !== part.key ? "" : undefined} onPointerEnter={() => setActive(part.key)} />)}
			</div>
			<ul>{parts.map((part) => <li key={part.key} data-dim={active && active !== part.key ? "" : undefined} onPointerEnter={() => setActive(part.key)}><i style={{ background: part.color }} /><span>{part.label}</span><span className="bq-caption bq-num">{Math.round((part.value / sum) * 100)}%</span><b className="bq-num">{format(part.value)}</b></li>)}</ul>
		</div>
	);
}
