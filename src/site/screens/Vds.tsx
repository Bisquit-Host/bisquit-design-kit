import { useEffect, useMemo, useState } from "react";
import { Button, Card, CopyText } from "../../components/basics";
import { Breakdown, Chart, ChartGroup, type Series } from "../../components/charts";
import { Tabs } from "../../components/controls";
import { Menu, Status } from "../../components/feedback";
import { PageHeader } from "../../components/navigation";
import { CLIENT_NAV, Shell } from "../Shell";

const RANGES = { hour: ["Час", 60], day: ["Сутки", 1440], week: ["Неделя", 10_080], month: ["Месяц", 43_200] } as const;
export type Range = keyof typeof RANGES;
const POINTS = 61;
const END = new Date(2026, 11, 23, 4, 30).getTime();
/** Made-up load that looks like a real server: a daily wave, some noise, a few spikes. */
export function load(seed: number, base: number, swing: number, range: Range): number[] {
	const minutes = RANGES[range][1];
	return Array.from({ length: POINTS }, (_, i) => {
		const at = (i / (POINTS - 1)) * minutes;
		const wave = Math.sin(((at + seed * 97) / 1440) * Math.PI * 2);
		const noise = Math.sin(i * 1.7 + seed * 3) * 0.4 + Math.sin(i * 0.63 + seed) * 0.6;
		const spike = (i * 7 + seed * 13) % 29 === 0 ? 1.6 : 0;
		return Math.max(0, base + swing * (wave * 0.6 + noise * 0.45 + spike));
	});
}
export function moments(range: Range) {
	const at = Array.from({ length: POINTS }, (_, i) => new Date(END - (1 - i / (POINTS - 1)) * RANGES[range][1] * 60_000));
	const short: Intl.DateTimeFormatOptions = range === "hour" || range === "day" ? { hour: "2-digit", minute: "2-digit" } : { day: "numeric", month: "short" };
	return { labels: at.map((date) => date.toLocaleString("ru-RU", { day: "numeric", month: "long", hour: "2-digit", minute: "2-digit" })), axis: at.map((date) => date.toLocaleString("ru-RU", short).replace(".", "")) };
}
const number = (value: number, digits = 1) => value.toLocaleString("ru-RU", { maximumFractionDigits: digits });
export const percent = (value: number) => `${number(value, 0)}%`;
export const gigabytes = (value: number) => `${number(value)} ГБ`;
const megabits = (value: number) => `${number(value, 0)} Мбит/с`;

export function VdsScreen() {
	const [range, setRange] = useState<Range>("day");
	const [shown, setShown] = useState<Range>("day");
	const { labels, axis } = useMemo(() => moments(shown), [shown]);
	// New numbers take a moment. The old ones stay, dimmed, so nothing jumps.
	useEffect(() => {
		const timer = setTimeout(() => setShown(range), 350);
		return () => clearTimeout(timer);
	}, [range]);
	const common = { labels, axis, loading: range !== shown, summaryLabel: "сейчас" };
	const one = (key: string, color: string, values: (number | null)[]): Series[] => [{ key, label: key, color, values }];
	const cpu: (number | null)[] = load(1, 34, 22, shown);
	if (shown === "week") cpu.fill(null, 20, 25);
	return (
		<Shell label="Разделы кабинета" items={CLIENT_NAV} start="cloud-list">
			<PageHeader title="vps-prod" detail={<CopyText text="203.0.113.11" />} trail={[{ label: "Облачные серверы", href: "#vds", siblings: [{ label: "vps-prod", checked: true }, { label: "vps-test" }] }]}>
				<Status tone="success">Работает</Status><Button icon="console">Консоль</Button><Menu trigger={<Button icon="more" aria-label="Ещё" />} items={[{ label: "Перезагрузить", icon: "restart" }, { label: "Сменить тариф", icon: "subscriptions" }, "separator", { label: "Переустановить", icon: "delete", danger: true }]} />
			</PageHeader>
			<div><Tabs label="Период" value={range} onChange={(value) => setRange(value as Range)} tabs={(Object.keys(RANGES) as Range[]).map((value) => ({ value, label: RANGES[value][0] }))} /></div>
			<ChartGroup>
				<div className="chart-grid">
					<Chart {...common} title="Процессор" icon="cpu" series={one("Процессор", "var(--bq-cpu)", cpu)} format={percent} max={100} />
					<Chart {...common} title="Память" icon="ram" series={one("Память", "var(--bq-ram)", load(2, 5.1, 0.8, shown).map((v) => Math.min(v, 7.8)))} format={gigabytes} max={10} limit={{ value: 8, label: "Тариф: 8 ГБ" }} />
					<Chart {...common} title="Сеть" icon="network" series={[{ key: "in", label: "Входящая", color: "var(--bq-series-1)", values: load(3, 42, 30, shown) }, { key: "out", label: "Исходящая", color: "var(--bq-series-2)", values: load(5, 96, 58, shown) }]} format={megabits} tick={(value) => number(value, 0)} />
					<Card className="disk-card"><div><h3 className="bq-chart-title">Диск</h3><b className="bq-title">61 из 80 ГБ</b></div><Breakdown label="Диск" format={gigabytes} parts={[{ key: "db", label: "Базы данных", value: 31, color: "var(--bq-series-1)" }, { key: "docker", label: "Docker", value: 17.5, color: "var(--bq-series-2)" }, { key: "logs", label: "Логи", value: 8.2, color: "var(--bq-series-3)" }, { key: "other", label: "Остальное", value: 4.3, color: "var(--bq-series-other)" }]} /></Card>
				</div>
			</ChartGroup>
		</Shell>
	);
}
