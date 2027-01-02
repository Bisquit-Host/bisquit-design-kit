import { Metric, Metrics, Button, Card, Breakdown, Chart, Approval, ChatLog, CodeBlock, Composer, FileChip, Steps, CodeField, DateField, MultiSelect, NumberField, TagsField, TextArea } from "../index";
import { useState } from "react";
import { rubles } from "./format";
import { Page, Section } from "./pages";
import { useUploads } from "./screens/Ticket";
import { load, moments, percent } from "./screens/Vds";

export function FormsPage() {
	const [text, setText] = useState("Сервер для своих. Без читов и гриферства.");
	const [ram, setRam] = useState<number | null>(6);
	const [seconds, setSeconds] = useState<number | null>(30);
	const [events, setEvents] = useState(["crash", "backup"]);
	const [tags, setTags] = useState(["203.0.113.10", "203.0.113.24"]);
	const [date, setDate] = useState(new Date(2026, 11, 30));
	const [code, setCode] = useState("");
	const [codeState, setCodeState] = useState<"idle" | "busy" | "wrong" | "done">("idle");
	const checkCode = (value: string) => {
		setCodeState("busy");
		setTimeout(() => { if (value === "123456") setCodeState("done"); else { setCodeState("wrong"); setCode(""); } }, 700);
	};
	return (
		<Page title="Long forms" intro="For settings pages, where most of the work is reading. See them together on the panel settings screen.">
			<Section title="Text" note="Grows with what you write. The counter shows up only when the limit is near."><Card className="two"><TextArea label="Описание" value={text} maxLength={120} hint="Видно в списке серверов" onChange={(event) => setText(event.target.value)} /><TextArea label="Заметка" defaultValue="Для команды" rows={3} autosize={false} /></Card></Section>
			<Section title="Decimal input"><Card><NumberField label="Память" min={0} step={0.5} format={{maximumFractionDigits: 1}} hideControls unit="ГБ" value={ram} onChange={setRam} /></Card></Section>
			<Section title="Numbers" note="Hold a button to run through values, or drag the label sideways. The unit sits inside the field."><Card className="two"><NumberField label="Память" unit="ГБ" value={ram} min={1} max={32} onChange={setRam} /><NumberField label="Ждать перед остановкой" unit="секунд" value={seconds} min={0} max={600} step={5} onChange={setSeconds} /></Card></Section>
			<Section title="Several values" note="Left: picks from a list, type to filter it. Right: free values. Paste a whole list and every address becomes a tag. Backspace marks the last tag first, and removes it the second time."><Card className="two"><MultiSelect label="Уведомлять, когда" value={events} onChange={setEvents} options={[{ value: "start", label: "Сервер запустился" }, { value: "crash", label: "Сервер упал" }, { value: "backup", label: "Бэкап готов" }, { value: "disk", label: "Заканчивается место" }]} /><TagsField label="Разрешённые адреса" value={tags} onChange={setTags} placeholder="203.0.113.10" check={(tag) => (/^(\d{1,3}\.){3}\d{1,3}$/.test(tag) ? undefined : `«${tag}» не похоже на адрес`)} /></Card></Section>
			<Section title="Date"><Card className="two"><DateField label="Включить с" value={date} min={new Date(2026, 11, 23)} onChange={setDate} /><DateField time label="Истекает" value={date} onChange={setDate} /></Card></Section>
			<Section title="Sign-in code" note="Paste works, and the last digit sends it. Here 123456 is right and anything else is wrong."><Card className="stack"><CodeField label="Код из приложения" value={code} disabled={codeState === "busy" || codeState === "done"} error={codeState === "wrong" ? "Код не подошёл. Возьмите новый." : undefined} onChange={(value) => { setCode(value); if (codeState === "wrong" && value) setCodeState("idle"); }} onComplete={checkCode} /><span className="bq-caption">{codeState === "busy" ? "Проверяем" : codeState === "done" ? "Код верный" : "Код меняется каждые 30 секунд"}</span></Card></Section>
		</Page>
	);
}

const MONTHS = ["янв", "фев", "мар", "апр", "май", "июн", "июл", "авг", "сен", "окт", "ноя", "дек"];
const thousands = (value: number) => (value >= 1000 ? `${(value / 1000).toLocaleString("ru-RU")} тыс.` : value.toLocaleString("ru-RU"));
const INCOME = [["game", "Игровые", "var(--bq-series-1)", [82, 78, 91, 88, 97, 120, 131, 126, 104, 110, 118, 142]], ["cloud", "Облачные", "var(--bq-series-2)", [41, 44, 46, 52, 55, 58, 57, 63, 70, 74, 79, 84]], ["bot", "Боты", "var(--bq-series-3)", [12, 12, 14, 15, 15, 17, 18, 18, 19, 21, 22, 24]]] as const;

export function ChartsPage() {
	const { labels, axis } = moments("day");
	const gap: (number | null)[] = load(1, 40, 25, "day");
	gap.fill(null, 24, 30);
	return (
		<Page title="Charts" intro="The numbers above a chart are its readout. Point anywhere and they switch to that moment, so nothing ever covers the line.">
			<Section title="Metrics"><Card><Metrics><Metric label="Доход" value="15 600 ₽" delta="+4%" note="За месяц"/><Metric label="Серверов" value="328" /></Metrics></Card></Section>
<Section title="One value over time" note="Metrics keep their own colors. A gap means there is no data, not zero. Arrow keys work too."><Chart title="Процессор" icon="cpu" labels={labels} axis={axis} format={percent} max={100} limit={{ value: 80, label: "Предупреждение: 80%" }} summaryLabel="сейчас" series={[{ key: "cpu", label: "Процессор", color: "var(--bq-cpu)", values: gap }]} /></Section>
			<Section title="Amounts per month" note="Up to four series in this fixed order, checked for color-blind readers. More than that becomes “Other”. At rest the readout shows the whole year."><Chart title="Доход" kind="bar" labels={MONTHS.map((month) => `${month} 2026`)} axis={MONTHS} format={thousands} summaryLabel="за год" summary={(one) => thousands(one.values.reduce<number>((sum, value) => sum + (value ?? 0), 0))} height={240} series={INCOME.map(([key, label, color, values]) => ({ key, label, color, values: values.map((value) => value * 1000) }))} /></Section>
			<Section title="Parts of a whole" note="A bar instead of a pie: lengths are easier to compare than angles."><Card><Breakdown label="Расходы" format={rubles} parts={[{ key: "game", label: "Игровые серверы", value: 1720, color: "var(--bq-series-1)" }, { key: "cloud", label: "Облачные серверы", value: 890, color: "var(--bq-series-2)" }, { key: "bot", label: "Боты", value: 210, color: "var(--bq-series-3)" }]} /></Card></Section>
			<Section title="Rules" note="CPU, RAM and disk never share one chart: blue and violet look alike to some people. A limit is a dashed line with its name and number. Every chart can turn into a table with the button in its corner."><span /></Section>
		</Page>
	);
}

export function ChatPage() {
	const uploads = useUploads();
	const [answer, setAnswer] = useState<"yes" | "no">();
	const at = (minutes: number) => new Date(Date.now() - minutes * 60_000);
	return (
		<Page title="Chat" intro="Support and the assistant share one input and one rhythm. People speak in bubbles; the assistant writes on the page, because its answers are long.">
			<Section title="People" note="Messages sent within five minutes join into one turn, with one face and one time.">
				<Card flush className="chat-sample"><ChatLog typing="Дарья" onRetry={() => {}} items={[{ id: "a", from: "Дарья", role: "Поддержка", at: at(9), actions:[{label:"Скопировать",onSelect:()=>navigator.clipboard.writeText("Проверила ноду, там был сбой сети.")}], text: "Проверила ноду, там был сбой сети." }, { id: "b", from: "Дарья", role: "Поддержка", at: at(8), text: "Сейчас всё должно работать." }, { id: "c", from: "Вы", mine: true, at: at(3), text: "Да, запустился!" }, { id: "d", from: "Вы", mine: true, at: at(2), text: "Спасибо", state: "failed" }]} /></Card>
			</Section>
			<Section title="Input" note="Enter sends, Shift Enter adds a line. Drop or paste files straight into it."><Composer placeholder="Напишите сообщение" onSend={uploads.clear} files={uploads.files} onAddFiles={uploads.add} onRemoveFile={uploads.remove} /><div className="demo"><FileChip file={{ id: "1", name: "latest.log", size: "88 КБ" }} /><FileChip file={{ id: "2", name: "world-backup.tar.gz", size: "1,2 ГБ", progress: 46 }} /></div></Section>
			<Section title="Assistant" note="Work folds into one line. Before changing anything it asks, and the answer stays in the conversation.">
				<Card className="stack"><Steps steps={[{ id: "1", label: "Прочитал лог падения", detail: "crash.txt", state: "done" }, { id: "2", label: "Открыл настройки", detail: "server.properties", state: "done" }, { id: "3", label: "Не смог открыть", detail: "world/level.dat", state: "failed" }]} /><CodeBlock name="server.properties" code={"view-distance=8\nsimulation-distance=6"} /><Approval title="Перезапустить Survival?" confirm="Перезапустить" danger answer={answer} onAnswer={(yes) => setAnswer(yes ? "yes" : "no")}>На сервере 12 игроков, их отключит на минуту.</Approval>{answer && <div><Button size="small" variant="quiet" onClick={() => setAnswer(undefined)}>Reset</Button></div>}</Card>
			</Section>
		</Page>
	);
}
