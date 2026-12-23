import { type FormEvent, useEffect, useRef, useState } from "react";
import { Button, Card, CopyText, Icon, IconButton, Logo } from "../../components/basics";
import { Nav, type NavEntry } from "../../components/controls";
import { ConfirmDialog, Menu, type Metric, Spark, Status, type Tone, useToast } from "../../components/feedback";

const NAV: NavEntry[] = [
	{ id: "console", label: "Консоль", icon: "console" }, { id: "files", label: "Файлы", icon: "files" }, { id: "databases", label: "Базы данных", icon: "databases" },
	{ id: "backups", label: "Бэкапы", icon: "backups" }, { id: "schedules", label: "Расписания", icon: "schedules" }, { id: "network", label: "Сеть", icon: "network" },
	{ title: "Minecraft" }, { id: "plugins", label: "Плагины", icon: "plugins" }, { id: "mods", label: "Моды", icon: "mods" },
];
const decimal = (v: number) => v.toFixed(1).replace(".", ",");
type Power = "offline" | "starting" | "running" | "stopping" | "restarting";
const POWER: Record<Power, [Tone, string]> = { offline: ["neutral", "Выключен"], starting: ["progress", "Запускается"], running: ["success", "Работает"], stopping: ["progress", "Останавливается"], restarting: ["progress", "Перезапускается"] };
const BOOT = ["Starting minecraft server version 1.21.4", "Loading properties", "Preparing level \"world\"", "Preparing spawn area: 47%", "Preparing spawn area: 98%", "Done (3.412s)! For help, type \"help\""];
const HALT = ["Stopping the server", "Saving worlds", "Server closed"];
const CHAT = ["turbo joined the game", "[LuckPerms] Synced 12 users", "Saved the game", "<turbo> всем привет", "[EssentialsX] Kit starter given to turbo", "yolki joined the game"];
const LIMITS: Record<Metric, [string, (v: number) => string, string]> = {
	cpu: ["CPU", (v) => `${Math.round(v * 3)}%`, "из 300%"],
	ram: ["RAM", (v) => `${decimal((v / 100) * 8)} ГБ`, "из 8 ГБ"],
	disk: ["Диск", (v) => `${decimal((v / 100) * 40)} ГБ`, "из 40 ГБ"],
};
const FLAT = { cpu: Array<number>(24).fill(0), ram: Array<number>(24).fill(0), disk: Array<number>(24).fill(22) };
const TARGET = { cpu: 30, ram: 62, disk: 23 };
const clock = (date = new Date()) => date.toLocaleTimeString("ru-RU");

export function ServerScreen() {
	const [section, setSection] = useState("console");
	const [power, setPower] = useState<Power>("running");
	const [history, setHistory] = useState(() => ({
		cpu: FLAT.cpu.map((_, i) => 28 + Math.sin(i / 2) * 9), ram: FLAT.ram.map((_, i) => 60 + Math.sin(i / 5) * 3), disk: FLAT.disk,
	}));
	const [lines, setLines] = useState(() => [...BOOT, ...CHAT, "Can't keep up! Is the server overloaded? Running 2041ms behind", "Saved the game", "<yolki> кто на арену?", "turbo has made the advancement [Stone Age]"].map((text, id, all) => ({ id, at: clock(new Date(Date.now() - (all.length - id) * 17_000)), text, mine: false })));
	const [command, setCommand] = useState("");
	const log = useRef<HTMLDivElement>(null);
	const toast = useToast();
	// The graphs keep one steady clock, whatever the power state does.
	const powerNow = useRef(power);
	powerNow.current = power;
	const print = (text: string, mine = false) => setLines((all) => [...all.slice(-60), { id: (all.at(-1)?.id ?? 0) + 1, at: clock(), text, mine }]);

	useEffect(() => {
		if (power === "offline" || power === "running") return;
		const script = { starting: BOOT, stopping: HALT, restarting: [...HALT, ...BOOT] }[power];
		let i = 0;
		const timer = setInterval(() => {
			print(script[i++]);
			if (i < script.length) return;
			clearInterval(timer);
			setPower(power === "stopping" ? "offline" : "running");
			if (power !== "stopping") toast("success", "Survival работает", "Можно заходить на сервер");
		}, 420);
		return () => clearInterval(timer);
	}, [power]);

	useEffect(() => {
		const timer = setInterval(() => {
			const power = powerNow.current;
			setHistory((old) => {
				const next = (metric: Metric) => {
					const last = old[metric].at(-1) ?? 0;
					const goal = metric === "disk" ? TARGET.disk : power === "offline" ? 0 : power === "starting" || power === "restarting" ? (metric === "cpu" ? 88 : 45) : TARGET[metric];
					const noise = power === "offline" || metric === "disk" ? 0 : (Math.random() - 0.5) * (metric === "cpu" ? 16 : 2);
					return [...old[metric].slice(1), Math.max(0, Math.min(98, last + (goal - last) * 0.45 + noise))];
				};
				return { cpu: next("cpu"), ram: next("ram"), disk: next("disk") };
			});
			if (power === "running" && Math.random() < 0.25) print(CHAT[Math.floor(Math.random() * CHAT.length)]);
		}, 1000);
		return () => clearInterval(timer);
	}, []);

	useEffect(() => { log.current?.scrollTo({ top: log.current.scrollHeight }); }, [lines]);

	const send = (event: FormEvent) => {
		event.preventDefault();
		if (!command.trim()) return;
		print(command, true);
		setCommand("");
	};
	const [tone, label] = POWER[power];
	return (
		<div className="screen">
			<aside className="screen-side"><Logo /><Nav label="Разделы сервера" items={NAV} current={section} onSelect={setSection} /></aside>
			<div className="screen-main">
				<header className="screen-head">
					<div>
						<div className="inline"><h2 className="bq-title">Survival</h2><Status tone={tone} pill>{label}</Status></div>
						<CopyText text="play.example.com:25565" />
					</div>
					<div className="inline">
						{power === "offline" || power === "starting" ? (
							<Button variant="main" icon="start" state={power === "starting" ? "busy" : "idle"} onClick={() => setPower("starting")}>Запустить</Button>
						) : (
							<>
								<Button icon="restart" state={power === "restarting" ? "busy" : "idle"} disabled={power === "stopping"} onClick={() => setPower("restarting")}>Перезапустить</Button>
								<ConfirmDialog title="Остановить Survival?" confirm="Остановить" onConfirm={() => setPower("stopping")} trigger={<Button variant="danger" icon="stop" disabled={power === "restarting"} state={power === "stopping" ? "busy" : "idle"}>Остановить</Button>}>Сейчас на сервере 12 игроков. Они будут отключены, мир сохранится.</ConfirmDialog>
							</>
						)}
						<Menu trigger={<IconButton icon="more" label="Ещё" variant="neutral" />} items={[{ label: "Переименовать", icon: "edit" }, { label: "Создать бэкап", icon: "backups", onSelect: () => toast("success", "Бэкап создан", "Survival, 1,2 ГБ") }, { label: "Открыть в биллинге", icon: "open" }, "separator", { label: "Переустановить", icon: "delete", danger: true }]} />
					</div>
				</header>
				<div className="metrics">
					{(Object.keys(LIMITS) as Metric[]).map((metric) => {
						const [name, format, limit] = LIMITS[metric];
						return (
							<Card key={metric} className="metric" data-metric={metric}>
								<span className="metric-name"><Icon name={metric} />{name}</span>
								<span className="bq-title bq-num">{format(history[metric].at(-1) ?? 0)}</span><span className="bq-caption">{limit}</span>
								<div className="metric-chart"><Spark points={history[metric]} metric={metric} /></div>
							</Card>
						);
					})}
				</div>
				<Card className="console">
					<div className="console-log bq-mono" ref={log} role="log" aria-label="Консоль" tabIndex={0}>
						{lines.map((line) => <div key={line.id} data-mine={line.mine ? "" : undefined}><time>{line.at}</time>{line.mine && "› "}{line.text}</div>)}
					</div>
					<form className="console-form" onSubmit={send}>
						<div className="bq-input"><Icon name="console" /><input className="bq-mono" aria-label="Команда" placeholder={{ running: "Введите команду", offline: "Сервер выключен", starting: "Сервер запускается", stopping: "Сервер останавливается", restarting: "Сервер перезапускается" }[power]} disabled={power !== "running"} value={command} onChange={(e) => setCommand(e.target.value)} /></div>
						<IconButton type="submit" icon="send" label="Отправить" variant="neutral" disabled={power !== "running" || !command.trim()} />
					</form>
				</Card>
			</div>
		</div>
	);
}
