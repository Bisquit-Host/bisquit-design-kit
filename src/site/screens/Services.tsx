import { useState } from "react";
import { Button, Card } from "../../components/basics";
import { Tabs } from "../../components/controls";
import { Notice, Status, type Tone, useToast } from "../../components/feedback";
import { rubles } from "../format";
import { PageHeader } from "../../components/navigation";
import { type Column, NameCell, Pagination, Table } from "../../components/table";
import { CLIENT_NAV, Shell } from "../Shell";

type Service = { id: string; name: string; plan: string; place: string; price: number; days: number; tone: Tone; state: string };
const NAMES = ["Survival", "Lobby", "Creative", "SkyBlock", "Test 1.21", "Arena", "Build", "Hardcore", "Modded", "Event", "Proxy", "Archive"];
const SERVICES: Service[] = Array.from({ length: 23 }, (_, i) => {
	const [tone, state]: [Tone, string] = i === 2 ? ["attention", "Ждёт оплаты"] : i === 5 ? ["progress", "Устанавливается"] : i === 8 ? ["neutral", "Выключен"] : ["success", "Работает"];
	const ram = [8, 2, 4, 12, 4, 6][i % 6];
	return { id: `game-${i}`, name: `${NAMES[i % NAMES.length]}${i >= NAMES.length ? " 2" : ""}`, plan: `${ram} ГБ, ${ram * 5} ГБ диск`, place: i % 3 === 1 ? "Москва" : "Франкфурт", price: ram * 85 + 10, days: i === 2 ? 0 : ((i * 11) % 60) + 2, tone, state };
});
const date = (days: number) => new Date(Date.UTC(2026, 11, 23 + days)).toLocaleDateString("ru-RU", { day: "numeric", month: "long", timeZone: "UTC" });
const COLUMNS: Column<Service>[] = [
	{ key: "name", label: "Сервер", sort: (row) => row.name, cell: (row) => <NameCell name={row.name} detail={`${row.place}, ${row.plan}`} /> },
	{ key: "state", label: "Состояние", sort: (row) => row.state, cell: (row) => <Status tone={row.tone}>{row.state}</Status> },
	{ key: "until", label: "Оплачен до", align: "end", drop: 1, sort: (row) => row.days, cell: (row) => row.days === 0 ? "Сегодня" : date(row.days) },
	{ key: "price", label: "В месяц", align: "end", drop: 2, sort: (row) => row.price, cell: (row) => rubles(row.price) },
];
const SIZE = 8;

export function ServicesScreen() {
	const [page, setPage] = useState(1);
	const [filter, setFilter] = useState("all");
	const toast = useToast();
	const rows = filter === "all" ? SERVICES : SERVICES.filter((row) => row.tone !== "success");
	return (
		<Shell label="Разделы кабинета" items={CLIENT_NAV} start="game-list">
			<PageHeader title="Игровые серверы" detail={`${SERVICES.length} сервера`}><Button variant="main" icon="add">Арендовать</Button></PageHeader>
			<Notice tone="attention" title="Creative остановится сегодня" action={<Button size="small">Продлить за 350 ₽</Button>}>На балансе достаточно денег, автопродление выключено.</Notice>
			<div><Tabs label="Показать" value={filter} onChange={(value) => { setFilter(value); setPage(1); }} tabs={[{ value: "all", label: "Все" }, { value: "other", label: "Не работают" }]} /></div>
			<Card flush>
				<Table label="Игровые серверы" rows={rows.slice((page - 1) * SIZE, page * SIZE)} columns={COLUMNS} rowKey={(row) => row.id} rowName={(row) => row.name} onOpen={(row) => toast("neutral", row.name, "Здесь открылась бы страница сервера")} actions={() => [{ label: "Открыть панель", icon: "open" }, { label: "Продлить", icon: "calendar" }, { label: "Сменить тариф", icon: "subscriptions" }]} />
				{rows.length > SIZE && <Pagination page={page} pages={Math.ceil(rows.length / SIZE)} total={rows.length} size={SIZE} onChange={setPage} />}
			</Card>
		</Shell>
	);
}
