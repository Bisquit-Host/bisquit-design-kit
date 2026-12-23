import {
	createContext,
	type KeyboardEvent,
	type PointerEvent,
	type ReactNode,
	use,
	useId,
	useLayoutEffect,
	useMemo,
	useRef,
	useState,
} from "react";
import { Card, Icon, IconButton, type IconLike } from "./basics.tsx";
import { useKit } from "./provider.tsx";
import { Table } from "./table.tsx";

export type Series = {
	key: string;
	label: string;
	/** A CSS colour: a metric's own, or one of --bq-series-1 to 4. */ color: string;
	format?: (value: number, index: number) => string;
	values: (number | null)[];
};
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
	return runs
		.filter((run) => run.length > 0)
		.map((run) => {
			const slope = run.slice(1).map(([x, y], i) => (y - run[i][1]) / (x - run[i][0]));
			const tangent = run.map((_, i) => {
				const [a, b] = [slope[i - 1], slope[i]];
				if (a === undefined || b === undefined || a * b <= 0) return 0;
				return (2 * a * b) / (a + b);
			});
			return run
				.map(([x, y], i) => {
					if (i === 0) return `M${x.toFixed(2)} ${y.toFixed(2)}`;
					const [px, py] = run[i - 1];
					const third = (x - px) / 3;
					return `C${(px + third).toFixed(2)} ${(py + tangent[i - 1] * third).toFixed(2)} ${(x - third).toFixed(2)} ${(y - tangent[i] * third).toFixed(2)} ${x.toFixed(2)} ${y.toFixed(2)}`;
				})
				.join("");
		});
}

/** One interval across zero, including charts with refunds below zero. */
export function chartTicks(minimum: number, maximum: number) {
	const raw = (Math.max(0, maximum) - Math.min(0, minimum)) / 4 || 0.25;
	const magnitude = 10 ** Math.floor(Math.log10(raw));
	const step = ([1, 2, 2.5, 5, 10].find((n) => n * magnitude >= raw) ?? 10) * magnitude;
	const first = Math.floor(Math.min(0, minimum) / step);
	const last = Math.ceil(Math.max(0, maximum) / step);
	return Array.from({ length: Math.max(last - first, 1) + 1 }, (_, i) => Number(((first + i) * step).toPrecision(12)));
}

export function Metric({
	label,
	value,
	delta,
	note,
}: {
	label: ReactNode;
	value: ReactNode;
	delta?: ReactNode;
	note?: ReactNode;
}) {
	return (
		<div className="bq-metric">
			<div className="bq-caption">{label}</div>
			<div>
				<strong>{value}</strong>
				{delta}
			</div>
			{note && <div className="bq-caption">{note}</div>}
		</div>
	);
}
export function Metrics({ children, className = "" }: { children: ReactNode; className?: string }) {
	return <div className={`bq-metrics ${className}`}>{children}</div>;
}

function useWidth(asTable: boolean) {
	const ref = useRef<HTMLDivElement>(null);
	const [width, setWidth] = useState(0);
	useLayoutEffect(() => {
		if (asTable || !ref.current) return;
		setWidth(ref.current.clientWidth);
		const observer = new ResizeObserver(([entry]) => setWidth(entry.contentRect.width));
		observer.observe(ref.current);
		return () => observer.disconnect();
	}, [asTable]);
	return [ref, width] as const;
}

const FOOT = 26;
const TOP = 10;

/**
 * Change over time, or amounts per period.
 * There is no floating tooltip: the numbers above the chart are the readout. They show the latest value,
 * or the whole period, and switch to the moment you point at. That keeps the data uncovered and works by touch.
 */
export function Chart({
	title,
	icon,
	series,
	labels,
	axis,
	format,
	tick = format,
	kind = "line",
	summary,
	summaryLabel,
	max,
	limit,
	height = 200,
	loading,
	embedded,
	renderReadout,
}: {
	title: string;
	icon?: IconLike;
	series: Series[];
	/** Inside an existing card with a visible title. */
	embedded?: boolean;
	/** Include related values that have no line of their own. Null means the pointer is outside the plot. */
	renderReadout?: (index: number | null) => ReactNode;
	/** Full name of each moment, for the readout. */
	labels: string[];
	/** Short name under the axis. Only some are drawn. */
	axis: string[];
	format: (value: number) => string;
	/** Shorter numbers for the axis, when the unit is clear from the readout. */ tick?: (value: number) => string;
	kind?: "line" | "bar";
	/** What the readout shows at rest, when that isn't the latest value. */
	summary?: (series: Series) => string;
	summaryLabel: string;
	max?: number;
	limit?: { value: number; label: string };
	height?: number;
	loading?: boolean;
}) {
	const { t } = useKit();
	const id = useId();
	const shared = use(Shared);
	const own = useState<number | null>(null);
	const [index, point] = shared ? [shared.index, shared.point] : own;
	const [asTable, setAsTable] = useState(false);
	const [box, width] = useWidth(asTable);
	const lastWidth = useRef(width);
	const resized = lastWidth.current !== width;
	useLayoutEffect(() => {
		lastWidth.current = width;
	});

	const count = labels.length;
	// Refunds can put a period below zero. Stack each side of the baseline independently.
	const extents = labels.map((_, i) => {
		const values = series.map((one) => one.values[i] ?? 0);
		if (kind === "line") return [Math.min(0, ...values), Math.max(0, ...values)];
		return [values.reduce((sum, v) => sum + Math.min(0, v), 0), values.reduce((sum, v) => sum + Math.max(0, v), 0)];
	});
	const minimum = Math.min(0, ...extents.map(([low]) => low));
	const ticks =
		max && minimum >= 0
			? [0, max / 4, max / 2, max * 0.75, max]
			: chartTicks(minimum, Math.max(limit?.value ?? 0, ...extents.map(([, high]) => high)));
	const bottom = ticks[0];
	const top = ticks.at(-1) ?? 1;
	const GUTTER = Math.max(...[bottom, top / 2, top].map((value) => tick(value).length)) * 7 + 14;
	const plotW = Math.max(0, width - GUTTER);
	const plotH = height - FOOT - TOP;
	const y = (value: number) => TOP + plotH - ((Math.min(value, top) - bottom) / (top - bottom)) * plotH;
	const slot = plotW / Math.max(1, count);
	const x = (i: number) => GUTTER + (kind === "bar" ? slot * (i + 0.5) : (plotW * i) / Math.max(1, count - 1));
	const labelWidth = Math.max(kind === "bar" ? 46 : 84, ...axis.map((name) => name.length * 7 + 12));
	const every = Math.max(1, Math.ceil(count / Math.max(1, Math.floor(plotW / (labelWidth * 1.35)))));
	const at = index !== null && index >= 0 && index < count ? index : null;

	const find = (event: PointerEvent<SVGSVGElement>) => {
		if (!count || !plotW) return;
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
		if (at === null && summary) return summary(one);
		const i = at ?? count - 1;
		const value = one.values[i];
		return value == null ? t.noData : (one.format ?? format)(value, i);
	};
	const barWidth = Math.min(24, Math.max(3, slot - 2));

	return (
		<Card
			className="bq-chart"
			data-embedded={embedded ? "" : undefined}
			aria-busy={loading}
			style={series.length === 1 ? ({ "--tone": series[0].color } as React.CSSProperties) : undefined}
		>
			<div className="bq-chart-top">
				<div>
					<h3 className="bq-chart-title">
						{icon && <Icon name={icon} />}
						{title}
					</h3>
					<div className="bq-readout" aria-live="polite">
						{renderReadout ? (
							renderReadout(at)
						) : (
							<>
								{series.map((one) => (
									<span key={one.key} style={{ "--tone": one.color } as React.CSSProperties}>
										{series.length > 1 && <i data-kind={kind} />}
										{series.length > 1 && <span className="bq-secondary">{one.label}</span>}
										<b className="bq-num">{read(one)}</b>
									</span>
								))}
								<span className="bq-caption">{at === null ? summaryLabel : labels[at]}</span>
							</>
						)}
					</div>
				</div>
				<IconButton
					size="small"
					icon={asTable ? "chart" : "table"}
					label={asTable ? t.asChart : t.asTable}
					onClick={() => setAsTable(!asTable)}
				/>
			</div>
			{asTable ? (
				<div className="bq-chart-table" style={{ height }}>
					<Table
						label={title}
						dense
						rows={labels.map((label, i) => ({ label, i })).reverse()}
						rowKey={(row) => String(row.i)}
						rowName={(row) => row.label}
						columns={[
							{ key: "at", label: t.time, renderCell: (row) => row.label },
							...series.map((one) => ({
								key: one.key,
								label: series.length > 1 ? one.label : t.value,
								align: "end" as const,
								renderCell: (row: { i: number }) => {
									const value = one.values[row.i];
									return value == null ? t.noData : (one.format ?? format)(value, row.i);
								},
							})),
						]}
					/>
				</div>
			) : (
				<div ref={box} className="bq-plot" style={{ height }}>
					{width > 0 && (
						<svg
							width={width}
							height={height}
							tabIndex={0}
							role="application"
							aria-label={t.chartHelp(title)}
							onPointerMove={find}
							onPointerDown={find}
							onPointerLeave={() => point(null)}
							onBlur={() => point(null)}
							onKeyDown={press}
							data-still={resized ? "" : undefined}
						>
							{ticks.map((value, i) => (
								<g key={i}>
									<line x1={GUTTER} x2={width} y1={y(value)} y2={y(value)} className="bq-grid" />
									<text x={GUTTER - 10} y={y(value) + 4} textAnchor="end" className="bq-axis">
										{tick(value)}
									</text>
								</g>
							))}
							{axis.map(
								(name, i) =>
									(count - 1 - i) % every === 0 && (
										<text
											key={i}
											x={x(i)}
											y={height - 6}
											textAnchor={
												i === count - 1 && (kind === "line" || slot < labelWidth) ? "end" : i === 0 ? "start" : "middle"
											}
											className="bq-axis"
										>
											{name}
										</text>
									),
							)}
							{limit && (
								<g>
									<line x1={GUTTER} x2={width} y1={y(limit.value)} y2={y(limit.value)} className="bq-limit" />
									<text
										x={width}
										y={y(limit.value) + (y(limit.value) < 24 ? 15 : -6)}
										textAnchor="end"
										className="bq-axis bq-limit-name"
									>
										{limit.label}
									</text>
								</g>
							)}
							{kind === "line"
								? series.map((one) => {
										const points = one.values.map((value, i): [number, number] | null =>
											value === null ? null : [x(i), y(value)],
										);
										const runs = curve(points);
										const ends = points.reduce<[number, number][]>((all, p, i) => {
											if (p && !points[i - 1]) all.push([p[0], p[0]]);
											else if (p) all[all.length - 1][1] = p[0];
											return all;
										}, []);
										return (
											<g key={one.key} style={{ "--tone": one.color } as React.CSSProperties}>
												{series.length === 1 && (
													<linearGradient id={id} x1="0" x2="0" y1={TOP} y2={height - FOOT} gradientUnits="userSpaceOnUse">
														<stop stopColor="var(--tone)" stopOpacity=".2" />
														<stop offset="1" stopColor="var(--tone)" stopOpacity="0" />
													</linearGradient>
												)}
												{series.length === 1 &&
													runs.map((run, i) => (
														<path
															key={`a${i}`}
															d={`${run}L${ends[i][1].toFixed(2)} ${y(0)}L${ends[i][0].toFixed(2)} ${y(0)}Z`}
															fill={`url(#${id})`}
														/>
													))}
												{runs.map((run, i) => (
													<path key={`l${i}`} d={run} className="bq-line-mark" />
												))}
											</g>
										);
									})
								: labels.map((label, i) => {
										let positive = 0,
											negative = 0;
										const shown = series.filter((one) => (one.values[i] ?? 0) !== 0);
										return (
											<g key={i} className="bq-bars" data-dim={at !== null && at !== i ? "" : undefined}>
												{shown.map((one, s) => {
													const value = one.values[i] ?? 0;
													const base = value < 0 ? negative : positive;
													if (value < 0) negative += value;
													else positive += value;
													const low = y(Math.min(base, base + value)),
														high = y(Math.max(base, base + value));
													const h = Math.max(1, low - high - (s < shown.length - 1 ? 2 : 0));
													const r = s === shown.length - 1 ? Math.min(4, h, barWidth / 2) : 0;
													const [l, w, t] = [x(i) - barWidth / 2, barWidth, low - h];
													return (
														<path
															key={one.key}
															fill={one.color}
															d={`M${l} ${low}V${t + r}Q${l} ${t} ${l + r} ${t}H${l + w - r}Q${l + w} ${t} ${l + w} ${t + r}V${low}Z`}
														/>
													);
												})}
											</g>
										);
									})}
							{at !== null && kind === "line" && (
								<g className="bq-cross">
									<line x1={x(at)} x2={x(at)} y1={TOP} y2={height - FOOT} />
									{series.map((one) => {
										const value = one.values[at];
										return value !== null && <circle key={one.key} cx={x(at)} cy={y(value)} r="5" fill={one.color} />;
									})}
								</g>
							)}
						</svg>
					)}
				</div>
			)}
		</Card>
	);
}

/** One whole split into parts: where the disk space or the money went. */
export function Breakdown({
	parts,
	format,
	label,
}: {
	parts: { key: string; label: string; value: number; color: string }[];
	format: (value: number) => string;
	label: string;
}) {
	const [active, setActive] = useState<string | null>(null);
	const sum = parts.reduce((all, part) => all + part.value, 0);
	return (
		<div className="bq-breakdown" onPointerLeave={() => setActive(null)}>
			<div
				className="bq-breakdown-bar"
				role="img"
				aria-label={`${label}: ${parts.map((part) => `${part.label} ${format(part.value)}`).join(", ")}`}
			>
				{parts
					.filter((part) => part.value > 0)
					.map((part) => (
						<i
							key={part.key}
							style={{ flexGrow: part.value, background: part.color }}
							data-dim={active && active !== part.key ? "" : undefined}
							onPointerEnter={() => setActive(part.key)}
						/>
					))}
			</div>
			<ul>
				{parts.map((part) => (
					<li
						key={part.key}
						data-dim={active && active !== part.key ? "" : undefined}
						onPointerEnter={() => setActive(part.key)}
					>
						<i style={{ background: part.color }} />
						<span>{part.label}</span>
						<span className="bq-caption bq-num">{Math.round((part.value / sum) * 100)}%</span>
						<b className="bq-num">{format(part.value)}</b>
					</li>
				))}
			</ul>
		</div>
	);
}
