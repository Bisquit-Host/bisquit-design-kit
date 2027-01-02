import { Avatar, Button, Card, Empty, IconButton, Kbd, Tabs, Status, type Tone, Accordion, AccountButton, Breadcrumbs, Drawer, PageHeader, Nav, Sidebar, SiteHeader, type SiteLink, type Column, NameCell, Pagination, Table } from "../index";
import { useState } from "react";
import { rubles } from "./format";
import { Page, Section } from "./pages";
import { CLIENT_NAV, PANEL_NAV } from "./Shell";

type Backup = { name: string; files: number; size: number; tone: Tone; state: string };
const BACKUPS: Backup[] = [
	{ name: "Перед обновлением", files: 6210, size: 1.2, tone: "success", state: "Готов" }, { name: "Ночной, 22 декабря", files: 6188, size: 1.2, tone: "success", state: "Готов" },
	{ name: "Ночной, 21 декабря", files: 5904, size: 1.1, tone: "danger", state: "Не удался" }, { name: "Новый мир", files: 312, size: 0.1, tone: "progress", state: "Создаётся" },
];
const BACKUP_COLUMNS: Column<Backup>[] = [
	{ key: "name", label: "Название", sort: (row) => row.name, renderCell: (row) => <NameCell name={row.name} detail={`${row.files.toLocaleString("ru-RU")} файлов`} /> },
	{ key: "state", label: "Состояние", drop: 2, sort: (row) => row.state, renderCell: (row) => <Status tone={row.tone}>{row.state}</Status> },
	{ key: "size", label: "Размер", align: "end", sort: (row) => row.size, renderCell: (row) => `${row.size.toLocaleString("ru-RU")} ГБ` },
];
type Operation = { id: number; title: string; date: string; sum: number };
const OPERATIONS: Operation[] = [{ id: 1, title: "Продление Survival", date: "20 декабря", sum: -690 }, { id: 2, title: "Пополнение с карты", date: "19 декабря", sum: 1000 }, { id: 3, title: "Аренда Lobby", date: "2 декабря", sum: -290 }];

export function TablesPage() {
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const [operations, setOperations] = useState<Set<string>>(new Set());
	const [state, setState] = useState("rows");
	const [page, setPage] = useState(4);
	return (
		<Page title="Tables" intro="The same rows as in any list, only with columns. No lines between them, no bold header, no arrow at the end: the whole row opens.">
			<Section title="Sort, pick, act" note={<>Click a header to sort and watch the rows travel. Hold <Kbd>Shift</Kbd> to pick a range.</>}>
				<Card flush><Table label="Бэкапы" rows={BACKUPS} columns={BACKUP_COLUMNS} rowKey={(row) => row.name} rowName={(row) => row.name} onOpen={() => {}} selected={selected} onSelect={setSelected} actions={() => [{ label: "Восстановить", inline: true }, { label: "Скачать", icon: "download", inline: "icon" }, "separator", { label: "Удалить", icon: "delete", danger: true }]} bulk={<><Button size="small" icon="download">Скачать</Button><Button size="small" variant="danger" icon="delete">Удалить</Button></>} /></Card>
			</Section>
			<Section title="Nothing here, or not yet" note="Loading keeps the header and disables selection. An empty list shows just the empty state.">
				<div><Tabs label="State" value={state} onChange={setState} tabs={[{ value: "rows", label: "Rows" }, { value: "loading", label: "Loading" }, { value: "empty", label: "Empty" }]} /></div>
				<Card flush><Table label="Операции" selected={operations} onSelect={setOperations} rows={state === "rows" ? OPERATIONS : []} loading={state === "loading"} rowKey={(row) => String(row.id)} rowName={(row) => row.title} columns={[{ key: "title", label: "Операция", renderCell: (row) => <NameCell name={row.title} /> }, { key: "date", label: "Дата", drop: 2, renderCell: (row) => row.date }, { key: "sum", label: "Сумма", align: "end", renderCell: (row) => rubles(row.sum) }]} empty={<Empty icon="finances" title="Операций пока нет" action={<Button variant="main" size="small">Пополнить баланс</Button>}>Здесь появятся пополнения и списания.</Empty>} /></Card>
			</Section>
			<Section title="Pages" note="Only when there are more rows than fit. Numbers near the current one, plus the first and last."><Card flush><Pagination page={page} pages={12} total={292} size={25} onChange={setPage} /></Card></Section>
			<Section title="How to choose columns" note="Start with the name. Put what rarely matters under it in gray. Keep a column only for what people compare: state, date, size, price. When space runs out, columns marked as optional leave first."><span /></Section>
		</Page>
	);
}

const LINKS: SiteLink[] = [
	{ label: "Услуги", items: [{ label: "Игровые серверы", detail: "Minecraft, Rust, Hytale и другие", href: "#navigation", icon: "game" }, { label: "VDS", detail: "Свой сервер с полным доступом", href: "#navigation", icon: "cloud" }, { label: "Хостинг ботов", detail: "Discord и Telegram", href: "#navigation", icon: "bot" }] },
	{ label: "Помощь", items: [{ label: "База знаний", detail: "Инструкции и ответы", href: "#navigation", icon: "file" }, { label: "Поддержка", detail: "Напишите нам", href: "#navigation", icon: "support" }] },
	{ label: "Статус", href: "#navigation" }, { label: "Приложение", href: "#navigation" },
];
const Bar = () => <SiteHeader links={LINKS} action={<Button variant="main">Личный кабинет</Button>}><IconButton icon="language" label="Язык" /></SiteHeader>;

export function NavigationPage() {
	const [rail, setRail] = useState(false);
	const [current, setCurrent] = useState("game-list");
	const [panel, setPanel] = useState("ports");
	return (
		<Page title="Navigation" intro="One highlight that slides to where you are. Everything else stays quiet.">
			<Section title="Sidebar" note={<>Groups fold in place, and a folded group keeps the highlight of its open page. Fold the whole thing with its button or <Kbd>Ctrl</Kbd> <Kbd>B</Kbd>: icons stay where they were, names move to tooltips and groups to a menu.</>}>
				<div className="side-demo">
					<Card><Sidebar home="/" label="Кабинет" items={CLIENT_NAV} current={current} onSelect={setCurrent} rail={rail} onRailChange={setRail} footer={<AccountButton showIdentity name="Мария Орлова" detail="maria@example.com" avatar={<Avatar name="Мария Орлова" />} items={[{ label: "Настройки", icon: "settings" }, { label: "Выйти", icon: "signOut" }]} />} /></Card>
					<Card><Sidebar label="Сервер, свёрнутое меню" items={PANEL_NAV} current={panel} onSelect={setPanel} rail footer={<AccountButton name="Мария Орлова" detail="maria@example.com" avatar={<Avatar name="Мария Орлова" />} items={[{ label: "Выйти", icon: "signOut" }]} />} /></Card>
				</div>
			</Section>
			<Section title="Breadcrumbs" note="Above a title they list only the parents, since the title is the last step. The small arrows jump sideways, to another server. As a folder path they also show where you are; long ones tuck the middle into a menu, and phones get a single step back.">
				<Card className="stack">
					<PageHeader title="Файрвол" trail={[{ label: "Серверы", onSelect: () => {} }, { label: "Survival", onSelect: () => {}, siblings: [{ label: "Survival", checked: true }, { label: "Lobby" }, { label: "Creative" }] }, { label: "Сеть", onSelect: () => {} }]}><Button icon="add">Правило</Button></PageHeader>
					<Breadcrumbs path label="Пример пути" items={["home", "plugins", "LuckPerms", "translations", "repository", "ru"].map((step) => ({ label: step, onSelect: () => {} }))} />
				</Card>
			</Section>
			<Section title="Drawer" note="On phones the same menu slides in from the left.">
				<Card className="demo"><Drawer title="Survival" trigger={<Button icon="menu">Открыть меню</Button>}>{(close) => <Nav label="Сервер" items={PANEL_NAV} current={panel} onSelect={(id) => { setPanel(id); close(); }} />}</Drawer></Card>
			</Section>
			<Section title="Landing top bar" note="Scroll inside: it tightens into a floating bar. Move between the two menus: one panel stretches from one to the other.">
				<div className="header-demo" tabIndex={0} role="region" aria-label="Landing example"><Bar /><div className="header-demo-hero"><span className="bq-display">Игровые серверы</span><span>Мощные процессоры и быстрые диски</span></div><div className="header-demo-rest" /></div>
				<div className="header-demo" data-phone="" tabIndex={0} role="region" aria-label="Landing on a phone"><Bar /><div className="header-demo-hero"><span className="bq-title">Игровые серверы</span></div><div className="header-demo-rest" /></div>
			</Section>
			<Section title="Accordion" note="For questions, and for settings most people skip.">
				<Card flush><Accordion items={[{ title: "Сколько хранится сервер без оплаты?", body: "Семь дней после отключения. Потом файлы удаляются без возможности восстановления." }, { title: "Есть ли пробный период?", body: "Да, напишите в поддержку и расскажите, что хотите запустить." }, { title: "Можно ли сменить тариф?", body: "В любой момент. Остаток пересчитается, файлы останутся на месте." }]} /></Card>
			</Section>
		</Page>
	);
}
