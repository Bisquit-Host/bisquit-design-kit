import { useEffect, useRef, useState } from "react";
import { Button, Card } from "../../components/basics";
import { type Attachment, ChatLog, Composer, type LogItem } from "../../components/chat";
import { ConfirmDialog, Status } from "../../components/feedback";
import { PageHeader } from "../../components/navigation";
import { CLIENT_NAV, Shell } from "../Shell";

const ago = (minutes: number) => new Date(Date.now() - minutes * 60_000);
const START: LogItem[] = [
	{ id: "1", from: "Мария Орлова", mine: true, at: ago(1530), text: "Привет! После смены тарифа сервер не запускается." },
	{ id: "2", from: "Мария Орлова", mine: true, at: ago(1529), text: "В консоли вот это:", files: [{ id: "f1", name: "latest.log", size: "88 КБ" }] },
	{ id: "3", from: "Дарья", role: "Поддержка", at: ago(1505), text: "Здравствуйте! Вижу в логе, что серверу не хватает памяти: в настройках запуска осталось 2 ГБ от старого тарифа." },
	{ id: "4", from: "Дарья", role: "Поддержка", at: ago(1504), text: "Поставьте 6 ГБ в «Настройки → Память для игры» и запустите ещё раз." },
	{ id: "5", at: ago(1480), event: "Тариф изменён на 8 ГБ" },
	{ id: "6", from: "Мария Орлова", mine: true, at: ago(12), text: "Заработало, спасибо! А можно перенести мир со старого сервера?" },
];
const ANSWERS = ["Да, конечно. Скачайте папку world со старого сервера и загрузите в «Файлы» нового.", "Если мир больше 2 ГБ, напишите сюда, перенесём сами."];

/** Pretends to upload: fills a file's progress over a second or so. */
export function useUploads() {
	const [files, setFiles] = useState<Attachment[]>([]);
	const loading = files.some((file) => (file.progress ?? 100) < 100);
	useEffect(() => {
		if (!loading) return;
		const timer = setInterval(() => setFiles((all) => all.map((file) => ({ ...file, progress: Math.min(100, (file.progress ?? 100) + 14) }))), 140);
		return () => clearInterval(timer);
	}, [loading]);
	const add = (added: File[]) => setFiles((all) => [...all, ...added.map((file) => ({ id: crypto.randomUUID(), name: file.name, size: `${Math.max(1, Math.round(file.size / 1000)).toLocaleString("ru-RU")} КБ`, preview: file.type.startsWith("image/") ? URL.createObjectURL(file) : undefined, progress: 0 }))]);
	return { files, add, remove: (id: string) => setFiles((all) => all.filter((file) => file.id !== id)), clear: () => setFiles([]) };
}

export function TicketScreen() {
	const [items, setItems] = useState(START);
	const [typing, setTyping] = useState(false);
	const [closed, setClosed] = useState(false);
	const uploads = useUploads();
	const sent = useRef(0);
	const timers = useRef<ReturnType<typeof setTimeout>[]>([]);
	useEffect(() => () => timers.current.forEach(clearTimeout), []);
	const later = (ms: number, run: () => void) => timers.current.push(setTimeout(run, ms));
	const mark = (id: string, state?: "sending" | "failed") => setItems((all) => all.map((item) => (item.id === id && !("event" in item) ? { ...item, state } : item)));
	const answer = () => {
		later(900, () => setTyping(true));
		later(2600, () => {
			const text = ANSWERS[sent.current++ % ANSWERS.length];
			setTyping(false);
			setItems((all) => [...all, { id: crypto.randomUUID(), from: "Дарья", role: "Поддержка", at: new Date(), text }]);
		});
	};
	const send = (text: string) => {
		const id = crypto.randomUUID();
		// "ошибка" shows what a message that didn't get through looks like.
		const fails = text.toLowerCase().includes("ошибка");
		setItems((all) => [...all, { id, from: "Мария Орлова", mine: true, at: new Date(), text: text || undefined, files: uploads.files.map(({ progress, ...file }) => file), state: "sending" }]);
		uploads.clear();
		later(700, () => { mark(id, fails ? "failed" : undefined); if (!fails) answer(); });
	};
	return (
		<Shell label="Разделы кабинета" items={CLIENT_NAV} start="support">
			<PageHeader title="Сервер не запускается" detail="#601" trail={[{ label: "Поддержка", href: "#ticket" }]}>
				<Status tone={closed ? "neutral" : "success"}>{closed ? "Закрыто" : "Открыто"}</Status>
				{closed ? <Button onClick={() => setClosed(false)}>Открыть снова</Button> : <ConfirmDialog variant="main" title="Вопрос решён?" confirm="Закрыть обращение" onConfirm={() => { setClosed(true); setItems((all) => [...all, { id: crypto.randomUUID(), at: new Date(), event: "Вы закрыли обращение" }]); }} trigger={<Button icon="check">Вопрос решён</Button>}>Если понадобится, его можно открыть снова.</ConfirmDialog>}
			</PageHeader>
			<Card flush className="chat-card">
				<ChatLog items={items} typing={typing ? "Дарья" : undefined} onRetry={(id) => { mark(id, "sending"); later(700, () => { mark(id); answer(); }); }} />
				<Composer placeholder={closed ? "Обращение закрыто" : "Напишите сообщение"} disabled={closed} onSend={send} files={uploads.files} onAddFiles={uploads.add} onRemoveFile={uploads.remove} />
			</Card>
		</Shell>
	);
}
