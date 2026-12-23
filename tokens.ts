/**
 * The one place Bisquit colours, shape, type and motion are defined.
 * Change a value here and run `bun run generate`.
 */

export interface Mode {
	/** Behind everything. Sidebars sit directly on it. */
	page: string;
	/** Cards. */
	surface: string;
	/** Dialogs, menus and toasts. */
	overlay: string;
	/** Inputs, neutral buttons, tracks, anything inside a card. */
	raised: string;
	/** `raised` under the pointer. */
	raisedHover: string;
	/** Dividers between rows. Never an outline around a card. */
	border: string;
	text: string;
	textSecondary: string;
	textMuted: string;
	/** Amber as text or an icon. */
	link: string;
	/** Working, paid, online. */
	success: string;
	/** Something is happening: starting, installing, restoring. */
	progress: string;
	/** You need to do something: unpaid, expiring. */
	attention: string;
	/** Broken, or about to be deleted. */
	danger: string;
	/** The three server metrics always keep their own colour. */
	cpu: string;
	ram: string;
	disk: string;
}

export const accent = {
	base: "#ffb020",
	hover: "#ffc24d",
	/** Text and icons on amber. Never white. */
	on: "#1c1100",
};

export const amber = {
	50: "#fff9eb",
	100: "#ffefc7",
	200: "#ffdf8f",
	300: "#ffd06b",
	400: accent.hover,
	500: accent.base,
	600: "#c97f00",
	700: "#8a5200",
	800: "#663c00",
	900: "#472a00",
	950: "#241500",
};

export const dark: Mode = {
	page: "#0a0a0a",
	surface: "#161616",
	overlay: "#1d1d1d",
	raised: "#232323",
	raisedHover: "#2d2d2d",
	border: "#262626",
	text: "#fafafa",
	textSecondary: "#c2c2c2",
	textMuted: "#949494",
	link: amber[500],
	success: "#3ddc84",
	progress: "#62adff",
	attention: "#ff8f4a",
	danger: "#ff6b78",
	cpu: "#62adff",
	ram: "#b591ff",
	disk: "#3fd0c9",
};

export const light: Mode = {
	page: "#f5f5f5",
	surface: "#ffffff",
	overlay: "#ffffff",
	raised: "#e6e6e6",
	raisedHover: "#dadada",
	border: "#e2e2e2",
	text: "#141414",
	textSecondary: "#454545",
	textMuted: "#626262",
	link: amber[700],
	success: "#0b7238",
	progress: "#1762c4",
	attention: "#ad4200",
	danger: "#b01b31",
	cpu: "#1762c4",
	ram: "#7443d6",
	disk: "#0b7772",
};

export const radius = { small: 8, control: 12, card: 20, dialog: 28 };
export const height = { small: 32, medium: 40, large: 48 };
export const space = [4, 8, 12, 16, 20, 24, 32, 48];

export const font = {
	stack: '"Onest", system-ui, sans-serif',
	mono: '"JetBrains Mono", ui-monospace, monospace',
};

export const type = {
	display: { size: 44, line: 48, weight: 600, tracking: -0.03 },
	title: { size: 26, line: 32, weight: 600, tracking: -0.02 },
	heading: { size: 18, line: 24, weight: 600, tracking: -0.01 },
	body: { size: 15, line: 22, weight: 400, tracking: 0 },
	label: { size: 15, line: 20, weight: 500, tracking: 0 },
	caption: { size: 13, line: 18, weight: 400, tracking: 0 },
};

/** Physical values, so native apps can run the same springs. Mass is always 1. */
export const springs = {
	/** Anything you are waiting on: switches, checkboxes, menus, dialogs. Over before you look for it. */
	flick: { stiffness: 1100, damping: 58 },
	/** Presses and sliding highlights. Barely overshoots. */
	snap: { stiffness: 520, damping: 34 },
	/** Toasts arriving, amounts rolling, new rows. */
	settle: { stiffness: 300, damping: 28 },
	/** Small rewards: a check mark, a finished payment. */
	bounce: { stiffness: 420, damping: 17 },
};
/** Leaving is always faster than arriving, and never bounces. */
export const exit = { ms: 130, ease: "cubic-bezier(0.4, 0, 1, 1)" };

/** Position of a spring released at 0 and pulled to 1, `t` in seconds. */
export function springAt({ stiffness, damping }: { stiffness: number; damping: number }, t: number): number {
	const w = Math.sqrt(stiffness);
	const z = damping / (2 * w);
	const wd = w * Math.sqrt(1 - z * z);
	return 1 - Math.exp(-z * w * t) * (Math.cos(wd * t) + ((z * w) / wd) * Math.sin(wd * t));
}

/** The same spring as a CSS duration and `linear()` easing. */
export function springCss(spring: { stiffness: number; damping: number }) {
	const seconds = Math.log(500) / (spring.damping / 2);
	const points = Array.from({ length: 33 }, (_, i) => Number(springAt(spring, (seconds * i) / 32).toFixed(3)));
	points[0] = 0;
	points[32] = 1;
	return { ms: Math.round(seconds * 1000), ease: `linear(${points.join(", ")})` };
}

/**
 * Lines and bars that share one chart, in this order and never more than four; the rest becomes "Other".
 * Checked for colour-blind readers next to each other. CPU, RAM and disk are not, so they never share a chart.
 */
export const series = { dark: ["#3987e5", "#d95926", "#199e70", "#c98500"], light: ["#2a78d6", "#eb6834", "#1baf7a", "#eda100"], other: "#8a8a8a" };
