import { useState } from "react";
import { Button, Card, Icon, IconButton, Logo, Row } from "../../components/basics";
import { Choices, Nav, type NavEntry, Switch, TextField } from "../../components/controls";
import { Money, Notice, Reveal, rubles, Status, useToast } from "../../components/feedback";

const NAV: NavEntry[] = [
	{ id: "home", label: "Главная", icon: "home" }, { id: "cloud", label: "Облачные серверы", icon: "cloud" }, { id: "game", label: "Игровые серверы", icon: "game" }, { id: "bot", label: "Боты", icon: "bot" },
	{ id: "finances", label: "Финансы", icon: "finances" }, { id: "settings", label: "Настройки", icon: "settings" }, { id: "support", label: "Поддержка", icon: "support" },
];
const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
type Operation = { id: number; title: string; date: string; amount: number; isNew?: boolean };

export function FinancesScreen() {
	const [section, setSection] = useState("finances");
	const [balance, setBalance] = useState(214.5);
	const [amount, setAmount] = useState("500");
	const [method, setMethod] = useState("card");
	const [pay, setPay] = useState<"idle" | "busy" | "done">("idle");
	const [operations, setOperations] = useState<Operation[]>([
		{ id: 3, title: "Продление Survival", date: "20 декабря", amount: -690 }, { id: 2, title: "Пополнение", date: "19 декабря", amount: 1000 }, { id: 1, title: "Аренда Lobby", date: "2 декабря", amount: -290 },
	]);
	const short = balance < 690;
	// The notice keeps its own number while it folds away.
	const [shortBalance, setShortBalance] = useState(balance);
	if (short && shortBalance !== balance) setShortBalance(balance);
	const toast = useToast();
	const value = Number(amount.replace(",", "."));
	const error = !amount ? undefined : Number.isNaN(value) ? "Введите сумму цифрами" : value < 50 ? "Минимум 50 ₽" : value > 100_000 ? "Максимум 100 000 ₽" : undefined;

	const topUp = async () => {
		setPay("busy");
		await wait(1400);
		setPay("done");
		setBalance((old) => old + value);
		setOperations((old) => [{ id: old[0].id + 1, title: "Пополнение", date: "Только что", amount: value, isNew: true }, ...old].slice(0, 5));
		toast("success", "Баланс пополнен", `Зачислено ${rubles(value)}`);
		await wait(1300);
		setPay("idle");
	};
	return (
		<div className="screen">
			<aside className="screen-side"><Logo /><Nav label="Разделы кабинета" items={NAV} current={section} onSelect={setSection} /></aside>
			<div className="screen-main">
				<h2 className="bq-title">Финансы</h2>
				<Reveal open={short} gap={16}><Notice tone="attention" title="25 декабря не хватит на продление" action={<Button size="small" onClick={() => setAmount("500")}>Добавить 500 ₽</Button>}>Survival стоит 690 ₽ в месяц, на балансе {rubles(shortBalance)}.</Notice></Reveal>
				<div className="finances">
					<div className="stack">
						<Card>
							<span className="bq-secondary">Баланс</span>
							<div className="bq-display"><Money value={balance} /></div>
							<div className="topup">
								<TextField label="Сумма пополнения" inputMode="decimal" value={amount} error={error} suffix="₽" onChange={(e) => setAmount(e.target.value)} />
								<div className="inline">{[300, 500, 1000, 3000].map((sum) => <Button key={sum} size="small" onClick={() => setAmount(String(sum))}>{sum.toLocaleString("ru-RU")} ₽</Button>)}</div>
								<Choices label="Способ оплаты" value={method} onChange={setMethod} min={170} options={[{ value: "card", label: "Карта •• 4242", detail: "МИР, до 12/29", icon: <Icon name="card" size={24} /> }, { value: "sbp", label: "СБП", detail: "По QR-коду", icon: <Icon name="pay" size={24} /> }]} />
								<Button variant="main" size="large" block state={pay} disabled={!amount || !!error} onClick={topUp}>Пополнить{amount && !error ? ` на ${value.toLocaleString("ru-RU")} ₽` : ""}</Button>
							</div>
						</Card>
					</div>
					<div className="stack">
						<Card flush>
							<h3 className="bq-heading card-title">Операции</h3>
							{operations.map((op) => <Row key={op.id} isNew={op.isNew} title={op.title} detail={op.date} icon={<Icon name={op.amount > 0 ? "moneyIn" : "moneyOut"} />}><span className="bq-num" style={{ fontWeight: 600, color: op.amount > 0 ? "var(--bq-success)" : undefined }}>{op.amount > 0 && "+"}{rubles(op.amount)}</span></Row>)}
						</Card>
						<Card flush>
							<h3 className="bq-heading card-title">Услуги</h3>
							<Row title="Survival" detail="690 ₽, до 25 декабря" icon={<Icon name="game" />}><Status tone="success">Работает</Status></Row>
							<Row title="Lobby" detail="290 ₽, до 2 января" icon={<Icon name="game" />}><Status tone="success">Работает</Status></Row>
							<div className="card-foot"><Switch defaultChecked>Продлевать автоматически</Switch></div>
						</Card>
					</div>
				</div>
			</div>
		</div>
	);
}
