import { Component, type ComponentProps, type ReactNode, type RefObject, useRef } from "react";

/** Fast enough that nobody waits for it, long enough to see where things went. */
const MOVE = { duration: 260, easing: "cubic-bezier(.25, .9, .3, 1)" };
const LEAVE_MS = 110;
const SHIFT = 20;

/** Marks for one window or area: the box that changes height, and its parts that swap. */
export const MORPH_ROOT = { "data-morph-root": "" };
export const MORPH_PART = { "data-morph-part": "" };
const LAYER = "data-morph-layer";

type Box = { left: number; top: number; width: number; height: number; font: number };
type Before = {
	height: number;
	focused: boolean;
	shared: Map<string, Box>;
	parts: { copy: HTMLElement; opacity: string; slides: boolean }[];
	stop?: () => void;
};
/** What is flying right now, and how to end it at once. */
const running = new WeakMap<HTMLElement, { flying: Map<string, HTMLElement>; stop: () => void }>();

/** Elements of this area only: not of one nested in it, and not the pictures of a morph still running. */
const own = (root: HTMLElement, selector: string) =>
	[...root.querySelectorAll<HTMLElement>(selector)].filter(
		(element) => element.closest("[data-morph-root]") === root && !element.closest(`[${LAYER}]`),
	);
const sharedIn = (root: HTMLElement) => new Map(own(root, "[data-morph]").map((element) => [element.dataset.morph!, element]));

function boxIn(element: HTMLElement, root: HTMLElement): Box {
	const inner = element.getBoundingClientRect();
	const outer = root.getBoundingClientRect();
	// Something in flight is scaled, so its text looks that much smaller or larger.
	const scale = element.offsetHeight ? inner.height / element.offsetHeight : 1;
	return {
		left: inner.left - outer.left + root.scrollLeft,
		top: inner.top - outer.top + root.scrollTop,
		width: inner.width,
		height: inner.height,
		font: Number.parseFloat(getComputedStyle(element).fontSize) * scale,
	};
}

/** A still picture of an element, in the place it had. */
function picture(element: HTMLElement, box: Box) {
	const copy = element.cloneNode(true) as HTMLElement;
	// Typed text lives outside the markup, so it has to be carried over.
	const fields = element.querySelectorAll<HTMLInputElement>("input, textarea, select");
	copy.querySelectorAll<HTMLInputElement>("input, textarea, select").forEach((field, i) => {
		if (field.type !== "file") field.value = fields[i].value;
	});
	// An embedded page would load again inside the picture, and it may be a bank's payment form.
	for (const live of copy.querySelectorAll("iframe, video, audio, object, embed")) {
		const blank = document.createElement("div");
		blank.className = live.className;
		blank.style.cssText = (live as HTMLElement).style.cssText;
		live.replaceWith(blank);
	}
	for (const named of [copy, ...copy.querySelectorAll("[id]")]) named.removeAttribute("id");
	copy.removeAttribute("data-morph-part");
	// offsetWidth rounds down, and a fraction of a pixel less is enough to wrap a word.
	const width = element.offsetWidth + (element.dataset.morph ? 1 : 0);
	Object.assign(copy.style, { position: "absolute", margin: "0", left: `${box.left}px`, top: `${box.top}px`, width: `${width}px`, height: `${element.offsetHeight}px` });
	return copy;
}

/** Everything as it looks right now, even halfway through another morph. */
function capture(root: HTMLElement): Before | null {
	if (!root.animate || matchMedia("(prefers-reduced-motion: reduce)").matches) return null;
	const previous = running.get(root);
	return {
		height: root.offsetHeight,
		focused: root.contains(document.activeElement),
		shared: new Map([...sharedIn(root)].map(([id, element]) => [id, boxIn(previous?.flying.get(id) ?? element, root)])),
		parts: own(root, "[data-morph-part]").map((part) => ({
			copy: picture(part, boxIn(part, root)),
			opacity: getComputedStyle(part).opacity,
			slides: part.dataset.morphPart !== "still",
		})),
		stop: previous?.stop,
	};
}

function play(root: HTMLElement, before: Before, direction: 1 | -1) {
	before.stop?.();
	const shared = sharedIn(root);
	// Measured before anything moves, or every place would be off by the slide.
	const places = new Map([...shared].map(([id, element]) => [id, boxIn(element, root)]));
	const layer = document.createElement("div");
	layer.setAttribute(LAYER, "");
	layer.setAttribute("aria-hidden", "true");
	layer.inert = true;

	const moves = [root.animate([{ height: `${before.height}px`, overflow: "hidden" }, { height: `${root.offsetHeight}px`, overflow: "hidden" }], MOVE)];
	const slide = (slides: boolean, by: number) => `translateX(${slides ? by * direction : 0}px)`;
	for (const { copy, opacity, slides } of before.parts) {
		for (const element of copy.querySelectorAll<HTMLElement>("[data-morph]"))
			if (shared.has(element.dataset.morph!)) element.style.visibility = "hidden";
		layer.append(copy);
		moves.push(copy.animate([{ opacity }, { opacity: 0, transform: slide(slides, -SHIFT) }], { duration: LEAVE_MS, easing: "ease-out", fill: "forwards" }));
	}
	for (const part of own(root, "[data-morph-part]"))
		moves.push(part.animate([{ opacity: 0, transform: slide(part.dataset.morphPart !== "still", SHIFT) }, { opacity: 1, transform: "none" }], MOVE));

	const flying = new Map<string, HTMLElement>();
	for (const [id, element] of shared) {
		const from = before.shared.get(id);
		const to = places.get(id)!;
		if (!from) continue;
		const copy = picture(element, to);
		// Out of its parent it would lose what it inherits.
		const { color, font, letterSpacing } = getComputedStyle(element);
		Object.assign(copy.style, { color, font, letterSpacing, transformOrigin: "0 0" });
		const scale = element.querySelector("img, svg, video") ? from.width / to.width : from.font / to.font;
		layer.append(copy);
		element.style.visibility = "hidden";
		flying.set(id, copy);
		moves.push(copy.animate([{ transform: `translate(${from.left - to.left}px, ${from.top - to.top}px) scale(${scale})` }, { transform: "none" }], MOVE));
	}
	root.append(layer);

	const stop = () => {
		running.delete(root);
		for (const move of moves) move.cancel();
		for (const id of flying.keys()) shared.get(id)!.style.visibility = "";
		layer.remove();
	};
	running.set(root, { flying, stop });
	moves[0].onfinish = stop;
}

/** The pressed button left with its step. Going back returns to the row you came from, otherwise focus stays in the window. */
function keepFocus(root: HTMLElement, before: Before, direction: 1 | -1) {
	if (!before.focused || root.contains(document.activeElement)) return;
	const origin = direction < 0 && [...sharedIn(root)].find(([id]) => before.shared.has(id))?.[1].closest<HTMLElement>("button, a");
	(origin || root).focus({ preventScroll: true });
}

export type StepKey = string | number;
/**
 * Watches `step` and morphs `root` when it changes. A class, because only getSnapshotBeforeUpdate sees the old step
 * after the new one is decided and before it is drawn.
 */
export class StepMorph extends Component<{ step?: StepKey; root: RefObject<HTMLElement | null>; children: ReactNode }> {
	/** Steps on the way here. Returning to one of them means going back. */
	trail = [this.props.step];
	getSnapshotBeforeUpdate(previous: { step?: StepKey }) {
		return previous.step !== this.props.step && this.props.root.current ? capture(this.props.root.current) : null;
	}
	componentDidUpdate(previous: { step?: StepKey }, _: unknown, before: Before | null) {
		const { step, root } = this.props;
		if (previous.step === step) return;
		const known = this.trail.indexOf(step);
		if (known < 0) this.trail.push(step);
		else this.trail.length = known + 1;
		if (!before || !root.current) return;
		const direction = known < 0 ? 1 : -1;
		keepFocus(root.current, before, direction);
		play(root.current, before, direction);
	}
	componentWillUnmount() {
		if (this.props.root.current) running.get(this.props.root.current)?.stop();
	}
	render() {
		return this.props.children;
	}
}

/**
 * The same thing in two steps. Give it the same `id` in both, and it travels from its old place to the new one:
 * a row's name becomes the title, an avatar grows into the profile.
 */
export function Morph({ id, className = "", ...props }: Omit<ComponentProps<"span">, "id"> & { id: StepKey }) {
	return <span {...props} className={`bq-morph ${className}`} data-morph={id} />;
}

/** Steps inside a card, popover or drawer. Dialog does the same with its own `step`. */
export function StepBox({ step, className = "", children, ...props }: Omit<ComponentProps<"div">, "ref"> & { step: StepKey }) {
	const root = useRef<HTMLDivElement>(null);
	return (
		<div {...props} {...MORPH_ROOT} ref={root} tabIndex={-1} className={`bq-step-box ${className}`}>
			<StepMorph step={step} root={root}>
				<div {...MORPH_PART}>{children}</div>
			</StepMorph>
		</div>
	);
}
