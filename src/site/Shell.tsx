import { type ReactNode, useState } from "react";
import { Avatar, Button, Logo } from "../components/basics";
import { AccountButton, Drawer, Nav, type NavEntry, Sidebar } from "../components/navigation";

/** A product page: sidebar on wide screens, a drawer with the same menu on phones. */
export function Shell({ label, items, start, children }: { label: string; items: NavEntry[]; start: string; children: ReactNode }) {
	const [current, setCurrent] = useState(start);
	const [rail, setRail] = useState(() => innerWidth < 1180);
	const account = <AccountButton name="Мария Орлова" detail="maria@example.com" avatar={<Avatar name="Мария Орлова" />} items={[{ label: "Настройки", icon: "settings" }, { label: "Поддержка", icon: "support" }, "separator", { label: "Выйти", icon: "signOut" }]} />;
	return (
		<div className="screen">
			<div className="screen-side"><Sidebar label={label} items={items} current={current} onSelect={setCurrent} rail={rail} onRailChange={setRail} footer={account} /></div>
			<div className="screen-main">
				<div className="screen-phone"><Drawer title="Меню" trigger={<Button icon="menu" aria-label="Меню" />}>{(close) => <Nav label={label} items={items} current={current} onSelect={(id) => { setCurrent(id); close(); }} />}</Drawer><Logo /></div>
				{children}
			</div>
		</div>
	);
}

export const PANEL_NAV: NavEntry[] = [
	{ id: "console", label: "Консоль", icon: "console" }, { id: "files", label: "Файлы", icon: "files" }, { id: "databases", label: "Базы данных", icon: "databases" },
	{ id: "backups", label: "Бэкапы", icon: "backups", badge: 5 }, { id: "schedules", label: "Расписания", icon: "schedules" },
	{ id: "network", label: "Сеть", icon: "network", items: [{ id: "ports", label: "Порты" }, { id: "firewall", label: "Файрвол" }, { id: "domains", label: "Домены" }] },
	{ title: "Minecraft" }, { id: "plugins", label: "Плагины", icon: "plugins" }, { id: "mods", label: "Моды", icon: "mods" },
];
export const CLIENT_NAV: NavEntry[] = [
	{ id: "home", label: "Главная", icon: "home" },
	{ id: "cloud", label: "Облачные серверы", icon: "cloud", items: [{ id: "cloud-list", label: "Мои серверы" }, { id: "cloud-new", label: "Арендовать" }] },
	{ id: "game", label: "Игровые серверы", icon: "game", items: [{ id: "game-list", label: "Мои серверы" }, { id: "game-new", label: "Арендовать" }] },
	{ id: "bot", label: "Боты", icon: "bot" }, { id: "finances", label: "Финансы", icon: "finances" },
	{ id: "settings", label: "Настройки", icon: "settings", items: [{ id: "profile", label: "Профиль" }, { id: "security", label: "Безопасность" }, { id: "look", label: "Внешний вид" }] },
	{ id: "support", label: "Поддержка", icon: "support", badge: 1 },
];
