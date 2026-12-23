import { useEffect, useMemo, useState } from "react";
import type { IconName } from "../../../icons";
import { Button, Card, Empty, Icon, IconButton } from "../../components/basics";
import { TextField } from "../../components/controls";
import { ConfirmDialog, useToast } from "../../components/feedback";
import { Breadcrumbs, PageHeader } from "../../components/navigation";
import { type Column, NameCell, Table } from "../../components/table";
import { PANEL_NAV, Shell } from "../Shell";

type Entry = { name: string; icon: IconName; bytes?: number; hours: number };
const FILES: Entry[] = [
	{ name: "config", icon: "folder", hours: 30 }, { name: "logs", icon: "folder", hours: 0.05 }, { name: "plugins", icon: "folder", hours: 5 }, { name: "world", icon: "folder", hours: 0.02 }, { name: "world_nether", icon: "folder", hours: 0.4 },
	{ name: "bukkit.yml", icon: "code", bytes: 1_240, hours: 900 }, { name: "paper-global.yml", icon: "code", bytes: 8_310, hours: 410 }, { name: "server.jar", icon: "file", bytes: 48_900_000, hours: 410 }, { name: "server.properties", icon: "code", bytes: 1_390, hours: 2 }, { name: "server-icon.png", icon: "image", bytes: 9_870, hours: 1900 }, { name: "whitelist.json", icon: "code", bytes: 412, hours: 26 }, { name: "world-backup.tar.gz", icon: "archiveFile", bytes: 1_210_000_000, hours: 74 },
];
const TREE: Record<string, Entry[]> = {
	"": FILES,
	plugins: [{ name: "EssentialsX", icon: "folder", hours: 5 }, { name: "LuckPerms", icon: "folder", hours: 5 }, { name: "EssentialsX.jar", icon: "file", bytes: 2_900_000, hours: 410 }, { name: "LuckPerms.jar", icon: "file", bytes: 1_600_000, hours: 410 }],
	"plugins/LuckPerms": [{ name: "translations", icon: "folder", hours: 410 }, { name: "config.yml", icon: "code", bytes: 27_400, hours: 26 }, { name: "luckperms-h2.db", icon: "file", bytes: 184_000, hours: 5 }],
	"plugins/LuckPerms/translations": [{ name: "repository", icon: "folder", hours: 410 }],
	"plugins/LuckPerms/translations/repository": [{ name: "ru.properties", icon: "code", bytes: 48_200, hours: 410 }],
	logs: [{ name: "latest.log", icon: "file", bytes: 88_000, hours: 0.02 }, { name: "2026-12-22-1.log.gz", icon: "archiveFile", bytes: 14_300, hours: 27 }],
	config: [{ name: "paper-global.yml", icon: "code", bytes: 8_310, hours: 410 }],
};
const size = (bytes?: number) => {
	if (bytes === undefined) return "";
	const step = Math.min(3, Math.floor(Math.log10(Math.max(1, bytes)) / 3));
	return `${(bytes / 1000 ** step).toLocaleString("ru-RU", { maximumFractionDigits: 1 })} ${["Б", "КБ", "МБ", "ГБ"][step]}`;
};
const ago = (hours: number) => {
	const format = new Intl.RelativeTimeFormat("ru", { numeric: "auto" });
	if (hours < 1) return format.format(-Math.max(1, Math.round(hours * 60)), "minute");
	return hours < 24 ? format.format(-Math.round(hours), "hour") : format.format(-Math.round(hours / 24), "day");
};
const COLUMNS: Column<Entry>[] = [
	{ key: "name", label: "Имя", sort: (row) => `${row.bytes === undefined ? 0 : 1}${row.name}`, cell: (row) => <NameCell icon={<Icon name={row.icon} size={19} />} name={row.name} /> },
	{ key: "size", label: "Размер", align: "end", drop: 2, sort: (row) => row.bytes ?? -1, cell: (row) => size(row.bytes) },
	{ key: "changed", label: "Изменён", align: "end", drop: 1, sort: (row) => row.hours, cell: (row) => ago(row.hours) },
];

export function FilesScreen() {
	const [tree, setTree] = useState<Record<string, Entry[]>>();
	const [path, setPath] = useState<string[]>([]);
	const folder = path.join("/");
	const files = tree && (tree[folder] ?? []);
	const [find, setFind] = useState("");
	const [selected, setSelected] = useState<Set<string>>(new Set());
	const toast = useToast();
	useEffect(() => {
		const timer = setTimeout(() => setTree(TREE), 700);
		return () => clearTimeout(timer);
	}, []);
	const shown = useMemo(() => (files ?? []).filter((file) => file.name.toLowerCase().includes(find.trim().toLowerCase())), [files, find]);
	const remove = (names: Iterable<string>) => {
		const gone = new Set(names);
		setTree((old) => old && { ...old, [folder]: (old[folder] ?? []).filter((file) => !gone.has(file.name)) });
		setSelected(new Set());
		toast("success", gone.size === 1 ? "Файл удалён" : `Удалено: ${gone.size}`, "Лежит в корзине 7 дней");
	};
	const open = (next: string[]) => {
		setPath(next);
		setSelected(new Set());
		setFind("");
	};
	return (
		<Shell label="Разделы сервера" items={PANEL_NAV} start="files">
			<PageHeader title="Файлы" detail="9 из 40 ГБ" trail={[{ label: "Серверы", href: "#services" }, { label: "Survival", href: "#server", siblings: [{ label: "Survival", checked: true }, { label: "Lobby" }, { label: "Creative" }] }]}>
				<TextField icon="search" aria-label="Найти в папке" placeholder="Найти в папке" value={find} onChange={(event) => setFind(event.target.value)} />
				<IconButton icon="upload" label="Загрузить" variant="neutral" />
				<Button variant="main" icon="add">Создать</Button>
			</PageHeader>
			<Card flush>
				<div className="path"><Breadcrumbs path label="Папка" items={["home", ...path].map((name, i) => ({ label: name, onSelect: () => open(path.slice(0, i)) }))} /></div>
				<Table
					label="Файлы сервера" rows={shown} columns={COLUMNS} rowKey={(row) => row.name} rowName={(row) => row.name} dense loading={!files} defaultSort={{ key: "name", down: false }}
					onOpen={(row) => (row.icon === "folder" ? open([...path, row.name]) : toast("neutral", row.name, "Здесь открылся бы редактор"))} selected={selected} onSelect={setSelected}
					actions={(row) => [{ label: "Переименовать", icon: "edit" }, { label: "Скачать", icon: "download" }, "separator", { label: "Удалить", icon: "delete", danger: true, onSelect: () => remove([row.name]) }]}
					bulk={<><Button size="small" icon="archiveFile">Архивировать</Button><ConfirmDialog title={`Удалить выбранное (${selected.size})?`} confirm="Удалить" onConfirm={() => remove(selected)} trigger={<Button size="small" variant="danger" icon="delete">Удалить</Button>}>Файлы полежат в корзине 7 дней, потом пропадут.</ConfirmDialog></>}
					empty={find ? <Empty icon="search" title={`Ничего не нашлось по запросу «${find}»`} action={<Button size="small" onClick={() => setFind("")}>Показать все файлы</Button>} /> : <Empty icon="files" title="Здесь пока пусто" action={<Button size="small" icon="upload">Загрузить файлы</Button>}>Загрузите сборку сервера или создайте файл.</Empty>}
				/>
			</Card>
		</Shell>
	);
}
