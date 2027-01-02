/** A tap lasts a few milliseconds. The press stays at least this long, so it is seen. */
const SHORTEST_PRESS = 110;
const held = new WeakMap<Element, () => void>();

/**
 * Keeps a button pressed until the pointer lets go, and never shorter than the eye needs. `:active` can't do either:
 * it ends with the tap, and Chrome drops it the moment a menu opens.
 */
export function holdPress(button: Element) {
	held.get(button)?.();
	const started = performance.now();
	let timer: ReturnType<typeof setTimeout> | undefined;
	const forget = () => {
		clearTimeout(timer);
		removeEventListener("pointerup", release, true);
		removeEventListener("pointercancel", release, true);
		held.delete(button);
	};
	const release = () => {
		timer = setTimeout(() => {
			forget();
			button.removeAttribute("data-press-held");
		}, Math.max(0, SHORTEST_PRESS - (performance.now() - started)));
	};
	button.setAttribute("data-press-held", "");
	addEventListener("pointerup", release, true);
	addEventListener("pointercancel", release, true);
	held.set(button, forget);
}
