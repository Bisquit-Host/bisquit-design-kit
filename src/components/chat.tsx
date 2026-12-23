import { type DragEvent, Fragment, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Avatar, Button, Icon, IconButton, Loader } from "./basics.tsx";
import { useKit } from "./provider.tsx";

export type Attachment = { id: string; name: string; size: string; /** Set for pictures. */ preview?: string; /** 0 to 100 while uploading. */ progress?: number };
export type Message = { id: string; from: string; /** Shown beside the name, for example "Support". */ role?: string; mine?: boolean; at: Date; text?: string; files?: Attachment[]; state?: "sending" | "failed" };
export type LogItem = Message | { id: string; at: Date; event: string };

const time = (at: Date, locale: string) => at.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
const day = (at: Date, { t, locale }: Pick<ReturnType<typeof useKit>, "t" | "locale">) => {
	const today = new Date();
	const back = Math.round((new Date(today.toDateString()).getTime() - new Date(at.toDateString()).getTime()) / 86_400_000);
	return back === 0 ? t.today : back === 1 ? t.yesterday : at.toLocaleDateString(locale, { day: "numeric", month: "long" });
};
/** Messages of one person within five minutes read as one turn. */
const together = (a?: LogItem, b?: LogItem) => !!a && !!b && !("event" in a) && !("event" in b) && a.from === b.from && a.at.toDateString() === b.at.toDateString() && Math.abs(b.at.getTime() - a.at.getTime()) < 300_000;

export function FileChip({ file, onRemove }: { file: Attachment; onRemove?: () => void }) {
	const { t } = useKit();
	const busy = file.progress !== undefined && file.progress < 100;
	return (
		<span className="bq-file" data-picture={file.preview ? "" : undefined} style={{ "--done": `${file.progress ?? 100}%` } as React.CSSProperties}>
			{file.preview ? <img src={file.preview} alt={file.name} /> : <><Icon name="file" size={20} /><span><b>{file.name}</b><small>{busy ? t.uploading(Math.round(file.progress ?? 0)) : file.size}</small></span></>}
			{busy && <i className="bq-file-progress" />}
			{onRemove && <button type="button" className="bq-file-remove" aria-label={t.removeItem(file.name)} onClick={onRemove}><Icon name="close" size={13} /></button>}
		</span>
	);
}

/** Keeps the end in view while you are at the end, and leaves you alone when you have scrolled up to read. */
export function Scroller({ follow, children }: { follow: unknown; children: ReactNode }) {
	const { t } = useKit();
	const box = useRef<HTMLDivElement>(null);
	const inner = useRef<HTMLDivElement>(null);
	const atEnd = useRef(true);
	const [below, setBelow] = useState(false);
	const toEnd = (smooth: boolean) => box.current?.scrollTo({ top: box.current.scrollHeight, behavior: smooth ? "smooth" : "instant" });
	useLayoutEffect(() => {
		if (atEnd.current) toEnd(false);
		else setBelow(true);
	}, [follow]);
	useEffect(() => {
		const observer = new ResizeObserver(() => atEnd.current && toEnd(false));
		if (inner.current) observer.observe(inner.current);
		if (box.current) observer.observe(box.current);
		return () => observer.disconnect();
	}, []);
	const check = () => {
		const el = box.current;
		if (!el) return;
		atEnd.current = el.scrollHeight - el.scrollTop - el.clientHeight < 48;
		if (atEnd.current) setBelow(false);
	};
	return (
		<div className="bq-scroller">
			<div className="bq-scroller-box" ref={box} onScroll={check} tabIndex={0} role="log" aria-label={t.conversation}><div ref={inner}>{children}</div></div>
			<div className="bq-below" data-open={below ? "" : undefined} inert={!below}><Button size="small" icon="down" onClick={() => { atEnd.current = true; toEnd(true); }}>{t.newMessages}</Button></div>
		</div>
	);
}

/** Yours on the right in a touch of amber, everyone else on the left in gray. */
export function ChatLog({ items, typing, onRetry }: { items: LogItem[]; /** Who is writing right now. */ typing?: string; onRetry?: (id: string) => void }) {
	const kit = useKit();
	const { t, locale } = kit;
	return (
		<Scroller follow={`${items.length}${typing}`}>
			<div className="bq-log">
				{items.map((item, i) => {
					const [before, after] = [items[i - 1], items[i + 1]];
					const newDay = !before || before.at.toDateString() !== item.at.toDateString();
					if ("event" in item) return <Fragment key={item.id}>{newDay && <span className="bq-day-mark">{day(item.at, kit)}</span>}<span className="bq-event">{item.event}, {time(item.at, locale)}</span></Fragment>;
					const [joined, continues] = [together(before, item), together(item, after)];
					return (
						<Fragment key={item.id}>
							{newDay && <span className="bq-day-mark">{day(item.at, kit)}</span>}
							<article className="bq-message" data-mine={item.mine ? "" : undefined} data-joined={joined ? "" : undefined} data-continues={continues ? "" : undefined} data-state={item.state} aria-label={`${item.mine ? t.you : item.from}, ${time(item.at, locale)}`}>
								{!item.mine && <span className="bq-message-face">{!continues && <Avatar name={item.from} />}</span>}
								<div>
									{!joined && !item.mine && <span className="bq-message-name"><b>{item.from}</b>{item.role && <span className="bq-caption">{item.role}</span>}</span>}
									{item.text && <p className="bq-bubble">{item.text}</p>}
									{!!item.files?.length && <div className="bq-message-files">{item.files.map((file) => <FileChip key={file.id} file={file} />)}</div>}
									{item.state === "failed" ? <button type="button" className="bq-failed" onClick={() => onRetry?.(item.id)}><Icon name="danger" size={14} />{t.retry}</button> : !continues && <span className="bq-caption bq-message-time">{item.state === "sending" ? t.sending : time(item.at, locale)}</span>}
								</div>
							</article>
						</Fragment>
					);
				})}
				{typing && <div className="bq-message" data-typing="" aria-label={t.typing(typing)}><span className="bq-message-face"><Avatar name={typing} /></span><div><span className="bq-bubble bq-typing"><i /><i /><i /></span></div></div>}
			</div>
		</Scroller>
	);
}

/** Enter sends, Shift Enter starts a line. Files can be dropped anywhere on it or pasted. */
export function Composer({ placeholder, onSend, onStop, files = [], onAddFiles, onRemoveFile, disabled }: { placeholder: string; onSend: (text: string) => void; /** While an answer is being written, the send button becomes a stop button. */ onStop?: () => void; files?: Attachment[]; onAddFiles?: (files: File[]) => void; onRemoveFile?: (id: string) => void; disabled?: boolean }) {
	const { t } = useKit();
	const [text, setText] = useState("");
	const [over, setOver] = useState(false);
	const picker = useRef<HTMLInputElement>(null);
	const field = useRef<HTMLTextAreaElement>(null);
	const depth = useRef(0);
	const loading = files.some((file) => file.progress !== undefined && file.progress < 100);
	const ready = !disabled && !loading && (!!text.trim() || files.length > 0);
	const send = () => {
		if (!ready || onStop) return;
		onSend(text.trim());
		setText("");
		field.current?.focus();
	};
	const drag = (event: DragEvent, by: number) => {
		if (!onAddFiles || !event.dataTransfer.types.includes("Files")) return;
		event.preventDefault();
		depth.current = Math.max(0, depth.current + by);
		setOver(depth.current > 0);
	};
	return (
		<div className="bq-composer" data-over={over ? "" : undefined} onDragEnter={(event) => drag(event, 1)} onDragLeave={(event) => drag(event, -1)} onDragOver={(event) => drag(event, 0)} onDrop={(event) => { if (!onAddFiles) return; event.preventDefault(); depth.current = 0; setOver(false); onAddFiles([...event.dataTransfer.files]); }}>
			{files.length > 0 && <div className="bq-composer-files">{files.map((file) => <FileChip key={file.id} file={file} onRemove={() => onRemoveFile?.(file.id)} />)}</div>}
			<div className="bq-composer-row">
				{onAddFiles && <><input ref={picker} type="file" multiple hidden onChange={(event) => { onAddFiles([...(event.target.files ?? [])]); event.target.value = ""; }} /><IconButton icon="attach" label={t.attach} disabled={disabled} onClick={() => picker.current?.click()} /></>}
				<textarea ref={field} rows={1} aria-label={placeholder} placeholder={placeholder} disabled={disabled} value={text} onChange={(event) => setText(event.target.value)} onKeyDown={(event) => { if (event.key === "Enter" && !event.shiftKey && !event.nativeEvent.isComposing) { event.preventDefault(); send(); } }} onPaste={(event) => { const pasted = [...event.clipboardData.files]; if (pasted.length && onAddFiles) { event.preventDefault(); onAddFiles(pasted); } }} />
				{onStop ? <IconButton icon="stop" label={t.stop} variant="neutral" onClick={onStop} /> : <IconButton icon="send" label={t.send} variant="main" disabled={!ready} onClick={send} />}
			</div>
			<div className="bq-composer-drop" aria-hidden={!over}><Icon name="upload" size={22} />{t.drop}</div>
		</div>
	);
}

/** Code, a config or a command, with one button to copy it. */
export function CodeBlock({ code, name }: { code: string; name?: string }) {
	const { t } = useKit();
	const [copied, setCopied] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout>>(undefined);
	useEffect(() => () => clearTimeout(timer.current), []);
	return (
		<figure className="bq-code">
			{name && <figcaption className="bq-caption">{name}</figcaption>}
			<pre tabIndex={0}><code>{code}</code></pre>
			<IconButton size="small" icon={copied ? "check" : "copy"} label={copied ? t.copied : t.copy} onClick={async () => { await navigator.clipboard.writeText(code); setCopied(true); clearTimeout(timer.current); timer.current = setTimeout(() => setCopied(false), 1400); }} />
		</figure>
	);
}

export type Step = { id: string; label: string; detail?: string; state: "running" | "done" | "failed" };
/** What the assistant did, folded to one line once it is over. */
export function Steps({ steps }: { steps: Step[] }) {
	const { t } = useKit();
	const running = steps.find((step) => step.state === "running");
	const failed = steps.some((step) => step.state === "failed");
	const [open, setOpen] = useState(false);
	const last = steps.at(-1);
	return (
		<div className="bq-steps">
			<button type="button" className="bq-steps-top" aria-expanded={open} onClick={() => setOpen(!open)}>
				{running ? <Loader /> : <Icon name={failed ? "danger" : "wrench"} size={16} />}
				<span key={running?.id ?? "done"} className="bq-steps-label">{running ? running.label : steps.length === 1 ? last?.label : t.steps(steps.length)}</span>
				<Icon name="next" size={15} />
			</button>
			<div className="bq-nav-group" data-open={open ? "" : undefined} inert={!open}><ol>{steps.map((step) => <li key={step.id} data-state={step.state}>{step.state === "running" ? <Loader /> : <Icon name={step.state === "failed" ? "close" : "check"} size={15} />}<span>{step.label}</span>{step.detail && <span className="bq-mono">{step.detail}</span>}</li>)}</ol></div>
		</div>
	);
}

/** The assistant asks before it changes anything. The buttons stay until one is pressed, then the answer does. */
export function Approval({ title, children, confirm, danger, answer, onAnswer }: { title: string; children?: ReactNode; confirm: string; danger?: boolean; answer?: "yes" | "no"; onAnswer: (yes: boolean) => void }) {
	const { t } = useKit();
	return (
		<div className="bq-approval" role="group" aria-label={title}>
			<b>{title}</b>{children && <div>{children}</div>}
			{answer ? <span className="bq-approval-answer" data-yes={answer === "yes" ? "" : undefined}><Icon name={answer === "yes" ? "check" : "close"} size={16} />{answer === "yes" ? t.allowed : t.refused}</span> : <div className="bq-approval-actions"><Button size="small" variant={danger ? "danger" : "main"} onClick={() => onAnswer(true)}>{confirm}</Button><Button size="small" variant="quiet" onClick={() => onAnswer(false)}>{t.refuse}</Button></div>}
		</div>
	);
}
