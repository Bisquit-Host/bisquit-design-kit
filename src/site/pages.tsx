import { Badge, Button, Card, CopyText, Icon, IconButton, Loader, Row, Checkbox, Choices, Segmented, Select, Slider, Switch, Tabs, TextField, Dialog, Popover, ConfirmDialog, Menu, Meter, Money, Morph, Notice, Status, StepBox, TextArea, Tip, useToast } from "../index";
import { type ReactNode, useEffect, useState } from "react";
import { type IconName, icons } from "../../icons";
import { amber, dark, exit, light, type Mode, radius, space, springCss, springs, type } from "../../tokens";

export function Page({ title, intro, children }: { title: string; intro: string; children: ReactNode }) {
	return <><header className="page-head"><h1 className="bq-display">{title}</h1><p>{intro}</p></header>{children}</>;
}
export function Section({ title, note, children }: { title: string; note?: ReactNode; children: ReactNode }) {
	return <section><h2 className="bq-heading">{title}</h2>{note && <p className="bq-secondary">{note}</p>}{children}</section>;
}
const capital = (text: string) => text[0].toUpperCase() + text.slice(1);

const regions = [
	{ label: "Европа", options: [{ value: "de", label: "Германия", description: "Франкфурт" }, { value: "nl", label: "Нидерланды", disabled: true }] },
	{ label: "Азия", options: [{ value: "sg", label: "Сингапур" }, { value: "jp", label: "Япония" }] },
];
function SearchExamples() {
	const [region, setRegion] = useState<string | null>("de");
	const [server, setServer] = useState<string | null>(null);
	const [search, setSearch] = useState("");
	const [results, setResults] = useState("");
	useEffect(() => {
		const timer = setTimeout(() => setResults(search), 700);
		return () => clearTimeout(timer);
	}, [search]);
	return <Card className="two">
		<Select label="Регион" placeholder="Выберите регион" searchable clearable value={region} options={regions} onChange={setRegion} />
		<Select label="Сервер" placeholder="Найти сервер" searchable clearable value={server} search={search}
			onSearchChange={setSearch} loading={results !== search} onChange={setServer}
			options={["Survival", "Creative", "Лобби"].filter(name => name.toLowerCase().includes(results.toLowerCase())).map(name => ({ value: name, label: name }))} />
		<Select label="Пустой список" searchable value={null} options={[]} onChange={setServer} placeholder="Нет серверов" />
		<Select label="Загрузка" searchable loading value={null} options={[]} onChange={setServer} placeholder="Поиск серверов" />
	</Card>;
}

export function Controls() {
	const [pay, setPay] = useState<"idle" | "busy" | "done">("idle");
	const [ram, setRam] = useState(8);
	const [place, setPlace] = useState("de");
	const [core, setCore] = useState("paper");
	const [tab, setTab] = useState("ports");
	const [days, setDays] = useState<number | null>(null);
	const [port, setPort] = useState("99999");
	const run = () => {
		setPay("busy");
		setTimeout(() => setPay("done"), 1400);
		setTimeout(() => setPay("idle"), 2800);
	};
	return (
		<Page title="Buttons and forms" intro="Press things. Every control answers right away, then settles.">
			<Section title="Buttons" note="One amber button per screen or card: the thing you came to do. Everything else is gray, quiet or red.">
				<Card className="demo"><Button variant="main" icon="add">Создать сервер</Button><Button icon="restart">Перезапустить</Button><Button variant="quiet">Отмена</Button><Button variant="danger" icon="delete">Удалить</Button><Button variant="main" disabled>Сохранить</Button></Card>
				<Card className="demo"><Button size="large" variant="main">Large, 48px</Button><Button>Medium, 40px</Button><Button size="small">Small, 32px</Button><Tip label="Переименовать"><IconButton icon="edit" label="Переименовать" tooltip={false} /></Tip><IconButton icon="settings" label="Настройки" variant="neutral" /></Card>
			</Section>
			<Section title="Waiting" note="The button keeps its width, shows a spinner, then a check. Click it.">
				<Card className="demo"><Button variant="main" size="large" state={pay} onClick={run}>Оплатить 690 ₽</Button></Card>
			</Section>
			<Section title="Choosing" note="Up to four options worth comparing are cards. Longer lists are a select.">
				<Card className="stack">
					<Choices label="Ядро" value={core} onChange={setCore} min={180} options={[{ value: "paper", label: "Paper", detail: "Плагины" }, { value: "fabric", label: "Fabric", detail: "Моды" }, { value: "vanilla", label: "Vanilla", detail: "Без изменений" }]} />
					<div className="two"><Select label="Локация" value={place} onChange={setPlace} options={[{label:"Европа", options:[{ value: "de", label: "Германия",detail:"18 мс" }, { value: "nl", label: "Нидерланды", disabled:true }]}, { value: "ru", label: "Россия" }]} /><div className="bq-field"><span className="bq-field-label">Память, <b className="bq-num">{ram} ГБ</b></span><Slider label="Память" min={2} max={32} step={2} value={ram} onValueChange={setRam} /></div></div>
				</Card>
			</Section>
			<Section title="Search" note="Filter regions locally or search for a server remotely."><SearchExamples /></Section>
			<Section title="Filling in" note="Errors appear under the field and say how to fix it.">
				<Card className="two"><TextField label="Имя сервера" defaultValue="Survival" /><TextField label="Порт" value={port} onChange={(e) => setPort(e.target.value)} error={Number(port) > 0 && Number(port) < 65_536 ? undefined : "Порт от 1 до 65535"} /></Card>
			</Section>
			<Section title="On and off" note="A switch works at once. A checkbox waits for the form to be sent.">
				<Card className="two"><Switch defaultChecked>Продлевать автоматически</Switch><Checkbox defaultChecked>Сделать бэкап перед установкой</Checkbox></Card>
			</Section>
			<Section title="Tabs" note="Use page for main sections, href for routes and a track for nested panels or radio choices.">
				<Tabs page label="Раздел" value={tab} onChange={setTab} tabs={[{ value: "ports", label: "Порты", icon: "network" }, { value: "firewall", label: "Файрвол", icon: "protection" }, { value: "domains", label: "Домены", icon: "globe" }]} />
				<Card className="demo"><Tabs compact label="Сеть" value={tab} onChange={setTab} tabs={[{ value: "ports", label: "Порты", icon: "network" }, { value: "firewall", label: "Файрвол", icon: "protection" }, { value: "domains", label: "Домены", icon: "globe" }]} /></Card>
				<Card className="demo"><Segmented label="Срок" value={days} onChange={setDays} options={[{ value: 7, label: "7 дней" }, { value: 30, label: "30 дней" }, { value: 90, label: "90 дней" }]} /></Card>
			</Section>
		</Page>
	);
}

export function StatusPage() {
	const [load, setLoad] = useState(62);
	const [sum, setSum] = useState(1214.5);
	const [online, setOnline] = useState(true);
	return (
		<Page title="Status and data" intro="Four colors, four meanings. A word always goes with them.">
			<Section title="Status">
				<Card flush>
					<Row title="Category" detail="Labels describe a role or type"><Badge>Администратор</Badge></Row>
					<Row title="Green" detail="It works: online, paid, saved"><Status tone="success" pill>Работает</Status></Row>
					<Row title="Blue" detail="Something is happening, no need to act: starting, installing"><Status tone="progress" pill>Запускается</Status></Row>
					<Row title="Orange" detail="You need to do something: unpaid, expiring"><Status tone="attention" pill>Ждёт оплаты</Status></Row>
					<Row title="Red" detail="It broke, or is about to be deleted"><Status tone="danger" pill>Ошибка</Status></Row>
					<Row title="Gray" detail="Off, and that's fine"><Status tone="neutral" pill>Выключен</Status></Row>
				</Card>
				<Card className="demo"><Status tone={online ? "success" : "neutral"}>{online ? "Работает" : "Выключен"}</Status><Button size="small" onClick={() => setOnline(!online)}>{online ? "Выключить" : "Включить"}</Button><span className="bq-caption">Coming online ripples once, then the dot stays still.</span></Card>
			</Section>
			<Section title="Notices">
				<div className="stack"><Notice icon="servers" tone="attention" title="Сервер остановится 25 декабря" action={<Button size="small">Продлить</Button>}>На балансе не хватает 476 ₽.</Notice><Notice tone="danger" title="Банк отклонил карту">Выберите другой способ оплаты.</Notice></div>
			</Section>
			<Section title="Server load" note="CPU is always blue, RAM violet, disk teal, in every product.">
				<Card className="stack"><Meter metric="cpu" label="CPU" value={load / 2} text={`${Math.round(load * 1.5)}% из 300%`} /><Meter metric="ram" label="RAM" value={load} text={`${((load / 100) * 8).toFixed(1).replace(".", ",")} из 8 ГБ`} /><Meter metric="disk" label="Диск" value={22} text="9 из 40 ГБ" /><div><Button size="small" icon="restart" onClick={() => setLoad(20 + Math.random() * 75)}>Change load</Button></div></Card>
			</Section>
			<Section title="Money" note="Amounts roll to the new value, so a payment is felt.">
				<Card className="demo"><span className="bq-display"><Money value={sum} /></span><Button size="small" onClick={() => setSum(sum + 500)}>+ 500 ₽</Button><Button size="small" onClick={() => setSum(Math.max(0, sum - 690))}>− 690 ₽</Button></Card>
			</Section>
			<Section title="Loading" note="A spinner when the wait is short or the result unknown. Known layouts use a skeleton instead.">
				<div className="two"><Card className="center"><div className="bq-loader-page"><Loader />Загружаем файлы</div></Card><Card className="stack"><span className="bq-skeleton" style={{ width: "45%" }} /><span className="bq-skeleton" /><span className="bq-skeleton" style={{ width: "70%" }} /></Card></div>
			</Section>
		</Page>
	);
}

const TOPICS = [{ id: "start", title: "Сервер не запускается", hint: "Приложите последние строки консоли." }, { id: "pay", title: "Оплата не дошла", hint: "Укажите время и сумму платежа." }, { id: "move", title: "Перенести сервер к вам", hint: "Понадобится доступ к старому хостингу." }];
function StepsExample() {
	const [open, setOpen] = useState(false);
	const [topic, setTopic] = useState<(typeof TOPICS)[number] | null>(null);
	return (
		<Dialog open={open} onOpenChange={(next) => { setOpen(next); if (!next) setTopic(null); }} trigger={<Button data-example="steps" icon="support">Новое обращение</Button>}
			step={topic?.id ?? "topics"} onBack={topic ? () => setTopic(null) : undefined} title={topic ? <Morph id={topic.id}>{topic.title}</Morph> : "О чём вопрос?"}
			footer={topic && <><Button onClick={() => setOpen(false)}>Отмена</Button><Button variant="main" onClick={() => setOpen(false)}>Отправить</Button></>}>
			{topic ? <><Notice tone="attention">{topic.hint}</Notice><TextArea label="Сообщение" rows={6} /></> : <div>{TOPICS.map((item) => <button type="button" className="bq-item" style={{ width: "100%" }} key={item.id} onClick={() => setTopic(item)}><Morph id={item.id}>{item.title}</Morph></button>)}</div>}
		</Dialog>
	);
}
function StepBoxExample() {
	const [step, setStep] = useState<"menu" | "language">("menu");
	return (
		<StepBox step={step} style={{ width: 240 }}>
			{step === "menu" ? <button type="button" className="bq-item" style={{ width: "100%" }} onClick={() => setStep("language")}><Morph id="language">Язык</Morph></button>
				: <><button type="button" className="bq-item" style={{ width: "100%", fontWeight: 600 }} onClick={() => setStep("menu")}><Icon name="previous" /><Morph id="language">Язык</Morph></button>{["Русский", "English", "Deutsch"].map((name) => <button type="button" className="bq-item" style={{ width: "100%" }} key={name} onClick={() => setStep("menu")}>{name}</button>)}</>}
		</StepBox>
	);
}
export function Overlays() {
	const [editing, setEditing] = useState(false);
	const [enabled, setEnabled] = useState(true);
	const [name, setName] = useState("Survival");
	const toast = useToast();
	return (
		<Page title="Dialogs, menus, toasts" intro="They grow from what you clicked and leave faster than they came.">
			<Section title="Edit a server">
				<Card className="demo">
					<Tip delay={350} style={{ maxWidth: 260 }} label="Это имя видите только вы. Адрес сервера останется прежним."><Button icon="info">Об имени</Button></Tip>
					<Dialog open={editing} onOpenChange={setEditing} title={name} trigger={<Button data-example="edit" icon="edit">Изменить</Button>}
						footer={<><Button variant="quiet" onClick={()=>setEditing(false)}>Отмена</Button><Button variant="main" type="submit">Сохранить</Button></>} onSubmit={(event) => {
							event.preventDefault();
							setName(String(new FormData(event.currentTarget).get("server")));
							setEditing(false);
						}}>
							<TextField name="server" label="Имя сервера" defaultValue={name} required />
							<TextField type="password" autoComplete="new-password" label="Пароль" hint="Оставьте пустым, чтобы сохранить прежний" />

					</Dialog>
					<Popover trigger={<Button icon="info">Адрес</Button>} title={name}><CopyText text="203.0.113.10:25565" /></Popover>
					<Menu trigger={<Button icon="more">Параметры</Button>} items={[
						{ label: "Уведомления", checked: enabled, onCheckedChange: setEnabled },
						{ label: "Открыть панель", href: "#server" },
						{ label: "Восстановить", disabled: true },
					]} />
				</Card>
			</Section>
			<Section title="Steps" note="A longer task stays in one window. Change step and the window morphs; anything in a Morph with the same id travels to its new place. Going back plays it in reverse."><Card className="demo"><StepsExample /><Popover trigger={<Button data-example="step-box" icon="language">Язык и валюта</Button>}><StepBoxExample /></Popover></Card></Section>
			<Section title="Dialog" note="Only for things that can't be undone, or a short task. The button names the action."><Card className="demo"><ConfirmDialog trigger={<Button variant="danger" icon="delete">Удалить бэкап</Button>} title="Удалить бэкап?" confirm="Удалить" onConfirm={() => toast("success", "Бэкап удалён")}>«Перед обновлением», 1,2 ГБ. Восстановить его не получится.</ConfirmDialog></Card></Section>
			<Section title="Menu" note="Dangerous items go last, after a line."><Card className="demo"><Menu trigger={<Button icon="more">Действия</Button>} items={[{ label: "Переименовать", icon: "edit" }, { label: "Скачать", icon: "download" }, { label: "Скопировать адрес", icon: "copy" }, "separator", { label: "Удалить", icon: "delete", danger: true }]} /></Card></Section>
			<Section title="Toast" note="Confirms something that already happened. Swipe it away, or wait four seconds."><Card className="demo"><Button onClick={() => toast("success", "Настройки сохранены")}>Success</Button><Button onClick={() => toast("danger", "Не удалось сохранить", "Нет связи с сервером. Попробуйте ещё раз.")}>Error</Button></Card></Section>
			<Section title="Tooltip and copy" note="Every icon-only button has a tooltip."><Card className="demo"><IconButton icon="download" label="Скачать" variant="neutral" /><IconButton icon="restart" label="Перезапустить" variant="neutral" /><CopyText text="203.0.113.10:25565" /></Card></Section>
		</Page>
	);
}

const USES: Record<keyof Mode, [string, string]> = {
	page: ["Page", "Behind everything, including the sidebar"], surface: ["Card", "Content sits on it"], overlay: ["Overlay", "Dialogs, menus, toasts"], raised: ["Control", "Inputs, gray buttons, open nav item"], raisedHover: ["Control, hover", "The same under the pointer"], border: ["Divider", "Between rows, never around cards"],
	text: ["Text", "Titles and values"], textSecondary: ["Secondary text", "Descriptions, nav"], textMuted: ["Muted text", "Captions, placeholders"], link: ["Amber text", "Links and selected icons"],
	success: ["Success", "Working, paid"], progress: ["Progress", "Starting, installing"], attention: ["Attention", "Unpaid, expiring"], danger: ["Danger", "Broken, deleting"], cpu: ["CPU", "Load charts"], ram: ["RAM", "Load charts"], disk: ["Disk", "Load charts"],
};
export function Color() {
	const swatch = (hex: string) => <span className="swatch"><i style={{ background: hex }} /><CopyText text={hex} /></span>;
	return (
		<Page title="Color" intro="Gray carries the layout, separated by fill instead of outlines. Amber means one thing: this is what you came to do.">
			<Section title="Amber" note={<>Buttons are 500, hover is 400. Text on it is always <span className="bq-mono">#1c1100</span>. On white, amber text uses 700.</>}>
				<div className="amber">{Object.entries(amber).map(([step, hex]) => <div key={step} style={{ background: hex, color: Number(step) < 700 ? amber[950] : amber[50], flex: step === "500" ? 3 : 1 }}>{step}</div>)}</div>
			</Section>
			<Section title="Roles"><Card className="table-scroll"><table className="table"><thead><tr><th>Name</th><th>Dark</th><th>Light</th><th>Used for</th></tr></thead><tbody>{(Object.keys(USES) as (keyof Mode)[]).map((key) => <tr key={key}><td><b>{USES[key][0]}</b></td><td>{swatch(dark[key])}</td><td>{swatch(light[key])}</td><td className="bq-secondary">{USES[key][1]}</td></tr>)}</tbody></table></Card></Section>
		</Page>
	);
}

const SAMPLES: Record<keyof typeof type, string> = { display: "1 214,50 ₽", title: "Игровые серверы", heading: "Способ оплаты", body: "Сервер работает до 25 декабря, потом его нужно продлить.", label: "Сменить тариф", caption: "Обновлено 5 минут назад" };
export function Type() {
	return (
		<Page title="Type" intro="Onest for everything, including the logo. It was drawn with Cyrillic from the start, so Russian and English look equally at home.">
			<Section title="Sizes"><Card flush>{(Object.keys(type) as (keyof typeof type)[]).map((key) => { const { size, line, weight, tracking } = type[key]; return <div className="type-row" key={key}><span style={{ font: `${weight} ${size}px/${line}px var(--bq-font)`, letterSpacing: `${tracking}em` }}>{SAMPLES[key]}</span><span className="bq-caption">{capital(key)}, {size}/{line}, {weight}</span></div>; })}</Card></Section>
			<Section title="Code" note="JetBrains Mono for anything a machine wrote or will read: console, addresses, keys, paths."><Card className="bq-mono">java -Xmx8G -jar server.jar --nogui</Card></Section>
		</Page>
	);
}

export function Icons() {
	const [find, setFind] = useState("");
	const shown = (Object.keys(icons) as IconName[]).filter((name) => `${name} ${icons[name]}`.toLowerCase().includes(find.toLowerCase()));
	return (
		<Page title="Icons" intro="Lucide, one family for every product. Its lines are as heavy as the text beside them, and one idea always gets the same icon.">
			<Section title="Sizes" note="19 in navigation, 18 in buttons, 24 when it stands alone. Gray at rest, amber when selected. Only play and stop are solid.">
				<Card className="demo sizes">{[18, 19, 24].map((size) => <div key={size}><span className="inline"><Icon name="game" size={size} /><Icon name="servers" size={size} /><Icon name="finances" size={size} /></span><span className="bq-caption">{size}px</span></div>)}<div><span className="inline" style={{ color: "var(--bq-link)" }}><Icon name="game" size={24} /></span><span className="bq-caption">Selected</span></div><div><span className="inline"><Icon name="start" size={24} /><Icon name="stop" size={24} /></span><span className="bq-caption">Solid</span></div></Card>
			</Section>
			<Section title={`All ${Object.keys(icons).length}`} note="The small name is the one to look up at lucide.dev.">
				<div className="find"><TextField icon="search" aria-label="Find an icon" placeholder="Find an icon" value={find} onChange={(e) => setFind(e.target.value)} /></div>
				{shown.length ? <div className="icon-grid">{shown.map((name) => <div key={name} className="icon-cell" tabIndex={-1}><Icon name={name} size={24} /><b>{name}</b><small>{icons[name]}</small></div>)}</div> : <p className="bq-secondary">No icon called “{find}”. Pick one from Lucide and add it to icons.ts.</p>}
			</Section>
		</Page>
	);
}

const SPRING_USE: Record<keyof typeof springs, string> = { flick: "Switches, checkboxes, menus, dialogs", snap: "Presses, sliding highlights", settle: "Toasts arriving, amounts rolling, new rows", bounce: "Rewards: a check mark, a finished payment" };
export function Motion() {
	const [on, setOn] = useState(false);
	return (
		<Page title="Motion" intro="Springs, not timers. Things arrive with a little weight and leave quickly. Nothing moves just to decorate.">
			<Section title="Four springs" note={<Button size="small" icon="start" onClick={() => setOn(!on)}>Play</Button>}>
				<Card className="stack">{(Object.keys(springs) as (keyof typeof springs)[]).map((name) => <div className="spring" key={name}><div><b>{capital(name)}</b><p className="bq-caption">{SPRING_USE[name]}</p></div><div className="spring-lane" data-on={on ? "" : undefined}><i style={{ transition: `left var(--bq-${name})` }} /></div><span className="bq-caption bq-num">stiffness {springs[name].stiffness}<br />damping {springs[name].damping}<br />{springCss(springs[name]).ms} ms</span></div>)}</Card>
			</Section>
			<Section title="Rules"><Card flush>
				<Row title="Answer the press first" detail="Scale to 96% within 70 ms, before anything loads" /><Row title="Come from where you were called" detail="Menus grow out of their button, toasts from their corner" /><Row title={`Leave in ${exit.ms} ms`} detail="No bounce on the way out" /><Row title="Move one thing instead of two" detail="A single highlight slides between tabs; it doesn't fade out and in" /><Row title="Loop only while waiting" detail="Only spinners and skeletons repeat. Live graphs slide because time does" /><Row title="Respect reduced motion" detail="Everything lands instantly, the spinner fades instead of turning" />
			</Card></Section>
		</Page>
	);
}

export function Shape() {
	const uses = { small: "Checkboxes, tags", control: "Buttons, inputs", card: "Cards", dialog: "Dialogs" };
	return (
		<Page title="Shape" intro="Generous corners, no outlines. Whatever is nested is less round than what holds it.">
			<Section title="Corners"><Card className="shapes">{(Object.keys(uses) as (keyof typeof uses)[]).map((key, i) => <div key={key}><i style={{ width: 72 + i * 36, height: 48 + i * 24, borderRadius: radius[key] }} /><b>{radius[key]}px</b><span className="bq-caption">{uses[key]}</span></div>)}</Card></Section>
			<Section title="Spacing" note="20 inside cards, 12 between them, 48 between sections."><Card className="shapes">{space.map((s) => <div key={s}><i className="gap" style={{ width: s, height: s }} /><span className="bq-num">{s}</span></div>)}</Card></Section>
		</Page>
	);
}

export function Products() {
	const rows: [string, string, string][] = [["Clientarea", "The React components can be copied over nearly as they are: same React, same Base UI.", "On a branch, with the new tables and navigation"], ["Panel", "Colors and shape through the Brix theme. Icons through the panel's own icon replacement hook.", "On a branch, without the new tables and navigation"], ["Desktop", "Rust colors are generated. Springs are given as stiffness and damping, so they can match exactly.", "Not started"], ["Landing", "The same stylesheet, with Svelte around it.", "On a branch, without the new top bar"], ["Mobile", "Left alone for now.", "Unchanged"]];
	return (
		<Page title="In each product" intro="This kit is the original. Each product is a translation of it.">
			<Section title="Where things stand"><Card className="table-scroll"><table className="table"><thead><tr><th>Product</th><th>How it follows the kit</th><th>State</th></tr></thead><tbody>{rows.map(([name, how, state]) => <tr key={name}><td><b>{name}</b></td><td className="bq-secondary">{how}</td><td>{state}</td></tr>)}</tbody></table></Card></Section>
			<Section title="Where to look"><Card flush><Row title="tokens.ts" detail="Colors, corners, type, springs" /><Row title="icons.ts" detail="Which icon means what" /><Row title="src/kit.css" detail="Component styles, plain CSS" /><Row title="src/components" detail="Behavior, in React" /></Card></Section>
		</Page>
	);
}
