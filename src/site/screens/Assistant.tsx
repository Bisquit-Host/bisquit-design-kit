import { useEffect, useRef, useState } from "react";
import { Button, Card, Icon } from "../../components/basics";
import { Approval, CodeBlock, Composer, Scroller, type Step, Steps } from "../../components/chat";
import { PageHeader } from "../../components/navigation";
import { PANEL_NAV, Shell } from "../Shell";

type Turn = { id: number; question: string; steps: Step[]; text: string; writing: boolean; stopped?: boolean; ask?: boolean; answer?: "yes" | "no"; after?: string };
const STEPS = [["Читает лог падения", "crash-2026-12-23.txt"], ["Смотрит список плагинов", "plugins/"], ["Проверяет настройки", "config/paper-global.yml"]];
const TEXT = "Сервер упал в 03:14 из-за нехватки памяти. Плагин WorldEdit пытался вставить постройку на 48 миллионов блоков, а предел в настройках не задан. Предлагаю ограничить одну операцию полумиллионом блоков:";
const PATCH = "limits:\n  max-blocks-changed:\n    default: 500000\n    maximum: 1000000";
const SUGGESTIONS = ["Почему сервер упал ночью?", "Сервер лагает, когда больше 20 игроков", "Делай бэкап каждые 6 часов"];

export function AssistantScreen() {
	const [turns, setTurns] = useState<Turn[]>([]);
	const run = useRef(0);
	const live = turns.at(-1);
	const busy = !!live && (live.writing || live.steps.some((step) => step.state === "running"));
	useEffect(() => () => { run.current++; }, []);
	const change = (id: number, part: Partial<Turn>) => setTurns((all) => all.map((turn) => (turn.id === id ? { ...turn, ...part } : turn)));
	const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));
	const write = async (id: number, text: string, key: "text" | "after", mine: number) => {
		const words = text.split(" ");
		for (let i = 1; i <= words.length; i++) {
			if (run.current !== mine) return false;
			change(id, { [key]: words.slice(0, i).join(" "), writing: i < words.length });
			await wait(38);
		}
		return true;
	};
	const ask = async (question: string) => {
		const mine = ++run.current;
		const id = Date.now();
		setTurns((all) => [...all, { id, question, steps: [], text: "", writing: true }]);
		for (let i = 0; i <= STEPS.length; i++) {
			if (run.current !== mine) return;
			change(id, { steps: STEPS.slice(0, i + 1).map(([label, detail], s) => ({ id: String(s), label, detail, state: s < i ? "done" : "running" })) });
			await wait(i < STEPS.length ? 850 : 0);
		}
		if (await write(id, TEXT, "text", mine)) change(id, { ask: true });
	};
	const decide = async (turn: Turn, yes: boolean) => {
		change(turn.id, { answer: yes ? "yes" : "no" });
		const mine = ++run.current;
		await wait(500);
		await write(turn.id, yes ? "Готово. Записал предел и перезапустил WorldEdit, сам сервер работал без перерыва." : "Хорошо, ничего не меняю. Файл остался прежним.", "after", mine);
	};
	const stop = () => {
		run.current++;
		if (live) change(live.id, { writing: false, stopped: true, steps: live.steps.filter((step) => step.state !== "running") });
	};
	return (
		<Shell label="Разделы сервера" items={[{ id: "assistant", label: "ИИ-помощник", icon: "assistant" }, ...PANEL_NAV]} start="assistant">
			<PageHeader title="ИИ-помощник" trail={[{ label: "Серверы", href: "#services" }, { label: "Survival", href: "#server" }]}>{turns.length > 0 && <Button icon="add" onClick={() => { run.current++; setTurns([]); }}>Новый чат</Button>}</PageHeader>
			<Card flush className="chat-card">
				{turns.length === 0 ? (
					<div className="assistant-start"><Icon name="assistant" size={30} /><h3 className="bq-title">Что случилось с Survival?</h3><p className="bq-secondary">Помощник читает логи и файлы сам, а перед изменениями спрашивает.</p><div>{SUGGESTIONS.map((text) => <button type="button" className="bq-row" key={text} onClick={() => ask(text)}><span className="bq-row-body">{text}</span><Icon name="next" size={16} /></button>)}</div></div>
				) : (
					<Scroller follow={turns}>
						<div className="bq-log assistant-log">
							{turns.map((turn) => (
								<div key={turn.id}>
									<article className="bq-message" data-mine=""><div><p className="bq-bubble">{turn.question}</p></div></article>
									<div className="bq-turn">
										{turn.steps.length > 0 && <Steps steps={turn.steps} />}
										{turn.text && <p data-writing={turn.writing && !turn.after ? "" : undefined}>{turn.text}</p>}
										{turn.ask && <><CodeBlock name="plugins/WorldEdit/config.yml" code={PATCH} /><Approval title="Записать это в config.yml?" confirm="Записать" answer={turn.answer} onAnswer={(yes) => decide(turn, yes)}>Прежняя версия сохранится в истории файла.</Approval></>}
										{turn.after && <p data-writing={turn.writing ? "" : undefined}>{turn.after}</p>}
										{turn.stopped && <span className="bq-caption">Вы остановили ответ</span>}
									</div>
								</div>
							))}
						</div>
					</Scroller>
				)}
				<Composer placeholder="Спросите о сервере" onSend={ask} onStop={busy ? stop : undefined} />
			</Card>
		</Shell>
	);
}
