import { useState } from "react";
import { Button } from "../../components/basics";
import { Select, Switch, TextField } from "../../components/controls";
import { ConfirmDialog, Reveal, useToast } from "../../components/feedback";
import { MultiSelect, NumberField, type Pair, PairsField, SaveBar, Setting, Settings, TagsField, TextArea } from "../../components/forms";
import { PageHeader } from "../../components/navigation";
import { PANEL_NAV, Shell } from "../Shell";

const START = {
	name: "Survival", about: "Ванильное выживание с друзьями. Заходите с 1.21.4.", zone: "msk", memory: 6 as number | null, sleep: true, after: 15 as number | null,
	allowed: ["turbo", "yolki"], events: ["start", "crash"],
	pairs: [{ id: "1", key: "SERVER_JARFILE", value: "server.jar" }, { id: "2", key: "MINECRAFT_VERSION", value: "1.21.4" }, { id: "3", key: "ONLINE_MODE", value: "true" }] as Pair[],
};
const EVENTS = [["start", "Сервер запустился"], ["stop", "Сервер остановился"], ["crash", "Сервер упал"], ["backup", "Бэкап готов"], ["disk", "Заканчивается место"], ["join", "Игрок зашёл"]].map(([value, label]) => ({ value, label }));

export function SettingsScreen() {
	const [saved, setSaved] = useState(START);
	const [form, setForm] = useState(START);
	const [state, setState] = useState<"idle" | "busy" | "done">("idle");
	const toast = useToast();
	const set = <K extends keyof typeof START>(key: K, value: (typeof START)[K]) => setForm((old) => ({ ...old, [key]: value }));
	const changes = (Object.keys(form) as (keyof typeof START)[]).filter((key) => JSON.stringify(form[key]) !== JSON.stringify(saved[key])).length;
	const nameError = form.name.trim() ? undefined : "Без имени сервер не найти в списке";
	const save = () => {
		setState("busy");
		setTimeout(() => { setSaved(form); setState("done"); }, 900);
		setTimeout(() => setState("idle"), 1900);
	};
	return (
		<Shell label="Разделы сервера" items={[...PANEL_NAV.slice(0, 6), { id: "settings", label: "Настройки", icon: "settings" }, ...PANEL_NAV.slice(6)]} start="settings">
			<PageHeader title="Настройки" trail={[{ label: "Серверы", href: "#services" }, { label: "Survival", href: "#server" }]} />
			<div className="settings-column">
				<Settings title="Основное">
					<Setting title="Имя" detail="Видно вам и тем, кому вы дали доступ."><TextField aria-label="Имя" value={form.name} error={nameError} onChange={(event) => set("name", event.target.value)} /></Setting>
					<Setting title="Описание"><TextArea aria-label="Описание" value={form.about} maxLength={160} onChange={(event) => set("about", event.target.value)} /></Setting>
					<Setting title="Часовой пояс" detail="По нему работают расписания."><Select label="" value={form.zone} onChange={(zone) => set("zone", zone)} options={[{ value: "msk", label: "Москва, UTC+3" }, { value: "ber", label: "Берлин, UTC+1" }, { value: "utc", label: "UTC" }]} /></Setting>
				</Settings>
				<Settings title="Запуск">
					<Setting title="Память для игры" detail="Оставьте 1–2 ГБ системе, иначе сервер может упасть."><NumberField value={form.memory} min={1} max={8} unit="из 8 ГБ" onChange={(memory) => set("memory", memory)} error={form.memory === 8 ? "Системе ничего не останется" : undefined} /></Setting>
					<Setting title="Останавливать без игроков" detail="Проснётся, когда кто-нибудь зайдёт."><Switch checked={form.sleep} onCheckedChange={(sleep) => set("sleep", sleep)}><span className="bq-hidden">Останавливать без игроков</span></Switch></Setting>
					<Reveal open={form.sleep}><Setting title="Через сколько"><NumberField value={form.after} min={5} max={120} step={5} unit="минут" onChange={(after) => set("after", after)} /></Setting></Reveal>
					<Setting wide title="Переменные" detail="Первые две нужны серверу, их имена менять нельзя."><PairsField pairs={form.pairs} fixed={new Set(["SERVER_JARFILE", "MINECRAFT_VERSION"])} onChange={(pairs) => set("pairs", pairs)} /></Setting>
				</Settings>
				<Settings title="Доступ и уведомления">
					<Setting title="Белый список" detail="Ники через запятую или пробел. Можно вставить сразу весь список."><TagsField value={form.allowed} placeholder="Ник игрока" check={(tag) => (/^\w{3,16}$/.test(tag) ? undefined : `«${tag}»: в нике от 3 до 16 латинских букв и цифр`)} onChange={(allowed) => set("allowed", allowed)} /></Setting>
					<Setting title="Писать в Telegram, когда"><MultiSelect value={form.events} options={EVENTS} placeholder="Ничего" onChange={(events) => set("events", events)} /></Setting>
				</Settings>
				<Settings title="Опасное">
					<Setting title="Переустановить сервер" detail="Файлы ядра скачаются заново. Мир и плагины останутся."><ConfirmDialog title="Переустановить Survival?" confirm="Переустановить" onConfirm={() => toast("progress", "Переустановка началась")} trigger={<Button variant="danger">Переустановить</Button>}>Сервер остановится на несколько минут, 12 игроков будут отключены.</ConfirmDialog></Setting>
				</Settings>
			</div>
			<SaveBar changes={nameError ? 0 : changes} state={state} onSave={save} onReset={() => setForm(saved)} />
		</Shell>
	);
}
