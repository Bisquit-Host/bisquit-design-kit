import { Menu, type MenuEntry } from "./feedback.tsx";
import { type DragEvent, Fragment, type ReactNode, useEffect, useLayoutEffect, useRef, useState } from "react";
import { Avatar, Button, Icon, IconButton, Loader } from "./basics.tsx";
import { useKit } from "./provider.tsx";

export type Attachment = {
	id: string;
	name: string;
	size?: string;
	onOpen?: () => void;
	/** Set for pictures: the address, or a function that fetches it once the picture comes near the screen. */
	preview?: string | (() => Promise<string>);
	/** 0 to 100 while uploading. */ progress?: number;
};
export type Message = {
	id: string;
	from: string;
	authorId?: string;
	avatar?: ReactNode;
	body?: ReactNode;
	meta?: ReactNode;
	actions?: MenuEntry[];
	/** Shown beside the name, for example "Support". */ role?: string;
	mine?: boolean;
	at: Date;
	text?: string;
	files?: Attachment[];
	state?: "sending" | "failed";
};
export type LogItem = Message | { id: string; at: Date; event: string };

const time = (at: Date, locale: string) => at.toLocaleTimeString(locale, { hour: "2-digit", minute: "2-digit" });
const day = (at: Date, { t, locale }: Pick<ReturnType<typeof useKit>, "t" | "locale">) => {
	const today = new Date();
	const back = Math.round((new Date(today.toDateString()).getTime() - new Date(at.toDateString()).getTime()) / 86_400_000);
	return back === 0 ? t.today : back === 1 ? t.yesterday : at.toLocaleDateString(locale, { day: "numeric", month: "long" });
};
/** Messages of one person within five minutes read as one turn. */
const together = (a?: LogItem, b?: LogItem) =>
	!!a &&
	!!b &&
	!("event" in a) &&
	!("event" in b) &&
	(a.authorId ?? a.from) === (b.authorId ?? b.from) &&
	!!a.mine === !!b.mine &&
	!a.state &&
	!b.state &&
	a.at.toDateString() === b.at.toDateString() &&
	Math.abs(b.at.getTime() - a.at.getTime()) < 300_000;

/** Takes its full size at once, so a picture that arrives late moves nothing. */
function Picture({ file, onFail }: { file: Attachment; onFail: () => void }) {
	const { preview } = file;
	const box = useRef<HTMLSpanElement>(null);
	const latest = useRef({ preview, onFail });
	latest.current = { preview, onFail };
	const [loaded, setLoaded] = useState<string>();
	const src = typeof preview === "string" ? preview : loaded;
	const waits = typeof preview === "function";
	useEffect(() => {
		if (!waits || !box.current) return;
		let gone = false;
		const observer = new IntersectionObserver(
			([entry]) => {
				const load = latest.current.preview;
				if (!entry?.isIntersecting || typeof load !== "function") return;
				observer.disconnect();
				load().then(
					(url) => !gone && setLoaded(url),
					() => !gone && latest.current.onFail(),
				);
			},
			{ rootMargin: "400px 0px" },
		);
		observer.observe(box.current);
		return () => {
			gone = true;
			observer.disconnect();
		};
	}, [waits, file.id]);
	return (
		<span className="bq-file-picture" ref={box}>
			{src && <img src={src} alt={file.name} onError={onFail} />}
		</span>
	);
}

export function FileChip({ file, onRemove }: { file: Attachment; onRemove?: () => void }) {
	const { t } = useKit();
	const busy = file.progress !== undefined && file.progress < 100;
	// A picture that can't be shown is still a file with a name.
	const [failed, setFailed] = useState(false);
	const picture = file.preview && !failed ? <Picture file={file} onFail={() => setFailed(true)} /> : undefined;
	return (
		<span
			className="bq-file"
			data-picture={picture ? "" : undefined}
			style={{ "--done": `${file.progress ?? 100}%` } as React.CSSProperties}
		>
			{file.onOpen ? (
				<button type="button" className="bq-file-open" aria-label={picture ? file.name : undefined} onClick={file.onOpen}>
					{picture ?? (
						<>
							<Icon name="file" size={20} />
							<span>
								<b>{file.name}</b>
								<small>{busy ? t.uploading(Math.round(file.progress ?? 0)) : file.size}</small>
							</span>
						</>
					)}
				</button>
			) : (
				picture ?? (
					<>
						<Icon name="file" size={20} />
						<span>
							<b>{file.name}</b>
							<small>{busy ? t.uploading(Math.round(file.progress ?? 0)) : file.size}</small>
						</span>
					</>
				)
			)}
			{busy && <i className="bq-file-progress" />}
			{onRemove && (
				<button type="button" className="bq-file-remove" aria-label={t.removeItem(file.name)} onClick={onRemove}>
					<Icon name="close" size={13} />
				</button>
			)}
		</span>
	);
}

/** Keeps the end in view while you are at the end, and leaves you alone when you have scrolled up to read. */
export function Scroller({
	follow,
	children,
	scrollRef,
}: {
	follow: unknown;
	children: ReactNode;
	scrollRef?: React.RefObject<HTMLDivElement | null>;
}) {
	const { t } = useKit();
	const fallback = useRef<HTMLDivElement>(null);
	const box = scrollRef ?? fallback;
	const inner = useRef<HTMLDivElement>(null);
	const atEnd = useRef(true);
	const [below, setBelow] = useState(false);
	const toEnd = (smooth: boolean) =>
		box.current?.scrollTo({
			top: box.current.scrollHeight,
			behavior: smooth && !matchMedia("(prefers-reduced-motion: reduce)").matches ? "smooth" : "instant",
		});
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
			<div
				aria-live="polite"
				aria-relevant="additions"
				className="bq-scroller-box"
				ref={box}
				onScroll={check}
				tabIndex={0}
				role="log"
				aria-label={t.conversation}
			>
				<div ref={inner}>{children}</div>
			</div>
			<div className="bq-below" data-open={below ? "" : undefined} inert={!below}>
				<Button
					size="small"
					icon="down"
					onClick={() => {
						atEnd.current = true;
						toEnd(true);
					}}
				>
					{t.newMessages}
				</Button>
			</div>
		</div>
	);
}

/** Yours on the right in a touch of amber, everyone else on the left in gray. */
export function ChatLog({
	items,
	typing,
	onRetry,
	scrollRef,
	renderList,
	empty,
}: {
	items: LogItem[];
	typing?: string;
	onRetry?: (id: string) => void;
	empty?: ReactNode;
	scrollRef?: React.RefObject<HTMLDivElement | null>;
	/** Supply a windowed list for long conversations. The caller owns measurement. */
	renderList?: (renderRow: (index: number) => ReactNode) => ReactNode;
}) {
	const kit = useKit();
	const ownAuthors = new Set(items.flatMap((item) => ("event" in item || !item.mine ? [] : [item.authorId ?? item.from])));
	const renderRow = (i: number) => {
		const item = items[i],
			before = items[i - 1];
		if (!item) return null;
		const newDay = !before || before.at.toDateString() !== item.at.toDateString();
		return (
			<Fragment key={item.id}>
				{newDay && <span className="bq-day-mark">{day(item.at, kit)}</span>}
				{"event" in item ? (
					<span className="bq-event">
						{item.event}, {time(item.at, kit.locale)}
					</span>
				) : (
					<Turn
						showAuthor={!item.mine || ownAuthors.size > 1}
						item={item}
						joined={together(before, item)}
						continues={together(item, items[i + 1])}
						onRetry={onRetry}
					/>
				)}
			</Fragment>
		);
	};
	return (
		<Scroller scrollRef={scrollRef} follow={items.at(-1)?.id + ":" + typing}>
			<div className="bq-log">
				{items.length === 0 ? empty : renderList ? renderList(renderRow) : items.map((_, i) => renderRow(i))}
				{typing && (
					<div className="bq-message" data-typing="" aria-label={kit.t.typing(typing)}>
						<span className="bq-message-face">
							<Avatar name={typing} />
						</span>
						<div>
							<span className="bq-bubble bq-typing">
								<i />
								<i />
								<i />
							</span>
						</div>
					</div>
				)}
			</div>
		</Scroller>
	);
}
function Turn({
	showAuthor,
	item,
	joined,
	continues,
	onRetry,
}: {
	showAuthor: boolean;
	item: Message;
	joined: boolean;
	continues: boolean;
	onRetry?: (id: string) => void;
}) {
	const { t, locale } = useKit();
	const [open, setOpen] = useState(false);
	const timer = useRef<ReturnType<typeof setTimeout> | undefined>(undefined);
	const cancel = () => clearTimeout(timer.current);
	useEffect(() => cancel, []);
	const actions = item.actions?.length ? item.actions : undefined;
	return (
		<article
			className="bq-message"
			data-message-id={item.id}
			data-mine={item.mine ? "" : undefined}
			data-joined={joined ? "" : undefined}
			data-continues={continues ? "" : undefined}
			data-state={item.state}
			aria-label={item.from + ", " + time(item.at, locale)}
			onPointerDown={(event) => {
				if (actions && event.pointerType === "touch" && !(event.target as Element).closest("a,button,input,textarea"))
					timer.current = setTimeout(() => setOpen(true), 500);
			}}
			onPointerMove={cancel}
			onPointerCancel={cancel}
			onPointerUp={cancel}
			onContextMenu={(event) => {
				if (actions && !window.getSelection()?.toString() && !(event.target as Element).closest("a,button,input,textarea")) {
					event.preventDefault();
					setOpen(true);
				}
			}}
		>
			{showAuthor && <span className="bq-message-face">{!continues && (item.avatar ?? <Avatar name={item.from} />)}</span>}
			<div>
				{showAuthor && !joined && (
					<span className="bq-message-name">
						<b>{item.from}</b>
						{item.role && <span className="bq-caption">{item.role}</span>}
					</span>
				)}
				{item.body ? (
					<div className="bq-bubble" data-rich="">
						{item.body}
					</div>
				) : (
					item.text && <p className="bq-bubble">{item.text}</p>
				)}
				{!!item.files?.length && (
					<div className="bq-message-files">
						{item.files.map((file) => (
							<FileChip key={file.id} file={file} />
						))}
					</div>
				)}
				{item.meta}
				{item.state === "failed" ? (
					<button type="button" className="bq-failed" onClick={() => onRetry?.(item.id)}>
						<Icon name="danger" size={14} />
						{t.retry}
					</button>
				) : (
					!continues && (
						<span className="bq-caption bq-message-time">{item.state === "sending" ? t.sending : time(item.at, locale)}</span>
					)
				)}
			</div>
			{actions && (
				<span className="bq-message-actions" data-open={open ? "" : undefined}>
					<Menu
						open={open}
						onOpenChange={setOpen}
						trigger={<Button size="small" variant="quiet" icon="more" aria-label={t.actions} />}
						items={actions}
					/>
				</span>
			)}
		</article>
	);
}

/** Enter sends, Shift Enter starts a line. Files can be dropped anywhere on it or pasted. */
export function Composer({
	placeholder,
	onSend,
	onStop,
	files = [],
	onAddFiles,
	onRemoveFile,
	disabled,
	value,
	onChange,
	inputRef,
	actions,
	sendWith = "enter",
	sendLabel,
	accept,
	busy,
	uploading,
	failed,
}: {
	value?: string;
	onChange?: (value: string) => void;
	inputRef?: React.RefObject<HTMLTextAreaElement | null>;
	actions?: ReactNode;
	sendWith?: "enter" | "mod-enter";
	sendLabel?: string;
	accept?: string;
	busy?: boolean;
	uploading?: boolean;
	failed?: boolean;
	placeholder: string;
	onSend: (text: string) => void;
	/** While an answer is being written, the send button becomes a stop button. */ onStop?: () => void;
	files?: Attachment[];
	onAddFiles?: (files: File[]) => void;
	onRemoveFile?: (id: string) => void;
	disabled?: boolean;
}) {
	const { t } = useKit();
	const [draft, setText] = useState("");
	const text = value ?? draft;
	const [over, setOver] = useState(false);
	const picker = useRef<HTMLInputElement>(null);
	const fallback = useRef<HTMLTextAreaElement>(null);
	const field = inputRef ?? fallback;
	const depth = useRef(0);
	// Grows with the text. Most browsers do it in CSS (field-sizing), the rest need the height set by hand.
	useLayoutEffect(() => {
		if (!field.current || CSS.supports("field-sizing", "content")) return;
		field.current.style.height = "auto";
		field.current.style.height = `${field.current.scrollHeight}px`;
	}, [text, field]);
	const loading = files.some((file) => file.progress !== undefined && file.progress < 100);
	const ready = !disabled && !busy && !uploading && !loading && (!!text.trim() || files.length > 0);
	const send = () => {
		if (!ready || onStop) return;
		onSend(text.trim());
		if (value === undefined) setText("");
		field.current?.focus();
	};
	const drag = (event: DragEvent, by: number) => {
		if (disabled || busy || !onAddFiles || !event.dataTransfer.types.includes("Files")) return;
		event.preventDefault();
		depth.current = Math.max(0, depth.current + by);
		setOver(depth.current > 0);
	};
	return (
		<div
			className="bq-composer"
			data-over={over ? "" : undefined}
			onDragEnter={(event) => drag(event, 1)}
			onDragLeave={(event) => drag(event, -1)}
			onDragOver={(event) => drag(event, 0)}
			onDrop={(event) => {
				event.preventDefault();
				if (disabled || busy || !onAddFiles) return;
				depth.current = 0;
				setOver(false);
				onAddFiles([...event.dataTransfer.files]);
			}}
		>
			{files.length > 0 && (
				<div className="bq-composer-files">
					{files.map((file) => (
						<FileChip key={file.id} file={file} onRemove={() => onRemoveFile?.(file.id)} />
					))}
				</div>
			)}
			<div className="bq-composer-row">
				{onAddFiles && (
					<>
						<input
							accept={accept}
							ref={picker}
							type="file"
							multiple
							hidden
							onChange={(event) => {
								onAddFiles([...(event.target.files ?? [])]);
								event.target.value = "";
							}}
						/>
						<IconButton
							icon="attach"
							label={t.attach}
							disabled={disabled || uploading || busy}
							onClick={() => picker.current?.click()}
						/>
					</>
				)}
				<textarea
					ref={field}
					rows={1}
					aria-label={placeholder}
					placeholder={placeholder}
					disabled={disabled}
					value={text}
					onChange={(event) => {
						setText(event.target.value);
						onChange?.(event.target.value);
					}}
					onKeyDown={(event) => {
						if (
							event.key === "Enter" &&
							(sendWith === "mod-enter" ? event.ctrlKey || event.metaKey : !event.shiftKey) &&
							!event.nativeEvent.isComposing &&
							event.keyCode !== 229
						) {
							event.preventDefault();
							send();
						}
					}}
					onPaste={(event) => {
						const pasted = [...event.clipboardData.files];
						if (pasted.length && onAddFiles) {
							event.preventDefault();
							onAddFiles(pasted);
						}
					}}
				/>
				{actions}
				{onStop ? (
					<IconButton icon="stop" label={t.stop} variant="neutral" onClick={onStop} />
				) : (
					<IconButton
						icon="send"
						label={sendLabel ?? t.send}
						state={busy ? "busy" : "idle"}
						variant="main"
						disabled={!ready}
						onClick={send}
					/>
				)}
			</div>
			{failed && (
				<span className="bq-failed" role="alert">
					{t.retry}
				</span>
			)}
			<div className="bq-composer-drop" aria-hidden={!over}>
				<Icon name="upload" size={22} />
				{t.drop}
			</div>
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
			<pre tabIndex={0}>
				<code>{code}</code>
			</pre>
			<IconButton
				size="small"
				icon={copied ? "check" : "copy"}
				label={copied ? t.copied : t.copy}
				onClick={async () => {
					await navigator.clipboard.writeText(code);
					setCopied(true);
					clearTimeout(timer.current);
					timer.current = setTimeout(() => setCopied(false), 1400);
				}}
			/>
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
				<span key={running?.id ?? "done"} className="bq-steps-label">
					{running ? running.label : steps.length === 1 ? last?.label : t.steps(steps.length)}
				</span>
				<Icon name="next" size={15} />
			</button>
			<div className="bq-nav-group" data-open={open ? "" : undefined} inert={!open}>
				<ol>
					{steps.map((step) => (
						<li key={step.id} data-state={step.state}>
							{step.state === "running" ? <Loader /> : <Icon name={step.state === "failed" ? "close" : "check"} size={15} />}
							<span>{step.label}</span>
							{step.detail && <span className="bq-mono">{step.detail}</span>}
						</li>
					))}
				</ol>
			</div>
		</div>
	);
}

/** The assistant asks before it changes anything. The buttons stay until one is pressed, then the answer does. */
export function Approval({
	title,
	children,
	confirm,
	danger,
	answer,
	onAnswer,
}: {
	title: string;
	children?: ReactNode;
	confirm: string;
	danger?: boolean;
	answer?: "yes" | "no";
	onAnswer: (yes: boolean) => void;
}) {
	const { t } = useKit();
	return (
		<div className="bq-approval" role="group" aria-label={title}>
			<b>{title}</b>
			{children && <div>{children}</div>}
			{answer ? (
				<span className="bq-approval-answer" data-yes={answer === "yes" ? "" : undefined}>
					<Icon name={answer === "yes" ? "check" : "close"} size={16} />
					{answer === "yes" ? t.allowed : t.refused}
				</span>
			) : (
				<div className="bq-approval-actions">
					<Button size="small" variant={danger ? "danger" : "main"} onClick={() => onAnswer(true)}>
						{confirm}
					</Button>
					<Button size="small" variant="quiet" onClick={() => onAnswer(false)}>
						{t.refuse}
					</Button>
				</div>
			)}
		</div>
	);
}
