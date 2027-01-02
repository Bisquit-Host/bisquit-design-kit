import { describe, expect, test } from "bun:test";
import { niceMax } from "../src/components/charts";
import { accent, amber, dark, light, series, springAt, springs } from "../tokens";

const rgb = (hex: string) => [1, 3, 5].map((i) => Number.parseInt(hex.slice(i, i + 2), 16));
const luminance = (hex: string) => {
	const [r, g, b] = rgb(hex).map((v) => {
		const c = v / 255;
		return c <= 0.03928 ? c / 12.92 : ((c + 0.055) / 1.055) ** 2.4;
	});
	return 0.2126 * r + 0.7152 * g + 0.0722 * b;
};
const contrast = (a: string, b: string) => {
	const [hi, lo] = [luminance(a), luminance(b)].sort((x, y) => y - x);
	return (hi + 0.05) / (lo + 0.05);
};
/** `top` at `alpha` over `under`, for tinted badges. */
const mix = (top: string, under: string, alpha: number) => {
	const [t, u] = [rgb(top), rgb(under)];
	return `#${t.map((v, i) => Math.round(v * alpha + u[i] * (1 - alpha)).toString(16).padStart(2, "0")).join("")}`;
};

for (const [name, mode] of Object.entries({ dark, light })) {
	test(`${name} checkbox outline is visible on cards, dialogs and hovered rows`, () => {
		const fill = mode === light ? "#d6d6d6" : mode.raisedHover;
		for (const weight of mode === light ? [0.48, 0.55] : [0.36, 0.44]) {
			const edge = mix(mode.text, fill, weight);
			for (const bg of [mode.surface, mode.overlay, mode.raised, mode.raisedHover])
				expect(contrast(edge, bg)).toBeGreaterThanOrEqual(3);
		}
	});
	describe(`${name} mode text is readable (WCAG AA, 4.5:1)`, () => {
		for (const bg of ["page", "surface", "overlay", "raised"] as const) {
			for (const fg of ["text", "textSecondary", "textMuted", "link", "success", "progress", "attention", "danger"] as const) {
				test(`${fg} on ${bg}`, () => {
					expect(contrast(mode[fg], mode[bg])).toBeGreaterThanOrEqual(4.5);
				});
			}
		}
		for (const tone of ["success", "progress", "attention", "danger"] as const) {
			test(`${tone} badge`, () => {
				expect(contrast(mode[tone], mix(mode[tone], mode.surface, 0.12))).toBeGreaterThanOrEqual(4.5);
			});
		}
		test("amber badge", () => {
			expect(contrast(mode.link, mix(accent.base, mode.surface, 0.15))).toBeGreaterThanOrEqual(4.5);
		});
	});
}

test("button text is readable at rest and on hover", () => {
	expect(contrast(accent.on, accent.base)).toBeGreaterThanOrEqual(4.5);
	expect(contrast(accent.on, accent.hover)).toBeGreaterThanOrEqual(4.5);
});

test("the amber scale only gets darker", () => {
	const steps = Object.values(amber).map(luminance);
	expect(steps).toEqual([...steps].sort((a, b) => b - a));
});

test("metric colours stand out from cards", () => {
	for (const mode of [dark, light]) {
		for (const metric of ["cpu", "ram", "disk"] as const) expect(contrast(mode[metric], mode.surface)).toBeGreaterThanOrEqual(4.5);
	}
});

test("springs arrive, and only the reward visibly bounces", () => {
	const peak = (name: keyof typeof springs) => Math.max(...Array.from({ length: 200 }, (_, i) => springAt(springs[name], i / 200)));
	for (const name of ["flick", "snap", "settle", "bounce"] as const) expect(springAt(springs[name], 1.5)).toBeCloseTo(1, 2);
	expect(peak("flick")).toBeLessThan(1.02);
	expect(peak("snap")).toBeLessThan(1.05);
	expect(peak("settle")).toBeLessThan(1.05);
	expect(peak("bounce")).toBeGreaterThan(1.1);
});

for (const [name, mode] of Object.entries({ dark, light })) {
	test(`${name} mode gray controls are visible on the page, on cards and in dialogs`, () => {
		expect(contrast(mode.raised, mode.page)).toBeGreaterThanOrEqual(1.12);
		expect(contrast(mode.raised, mode.surface)).toBeGreaterThanOrEqual(1.12);
		expect(contrast(mode.raisedHover, mode.overlay)).toBeGreaterThanOrEqual(1.2);
	});
	test(`${name} mode notice and delete buttons stand out and stay readable`, () => {
		for (const tone of ["attention", "danger", "success", "progress"] as const) {
			const button = mix(mode[tone], mode.surface, 0.34);
			expect(contrast(button, mix(mode[tone], mode.surface, 0.11))).toBeGreaterThanOrEqual(1.35);
			expect(contrast(mode.text, button)).toBeGreaterThanOrEqual(4.5);
		}
		for (const under of [mode.page, mode.surface, mode.overlay]) expect(contrast(mode.danger, mix(mode.danger, under, 0.19))).toBeGreaterThanOrEqual(4.5);
		expect(contrast(mode.textSecondary, mode.raisedHover)).toBeGreaterThanOrEqual(4.5);
	});
}

test("chart axes end on round numbers above the data", () => {
	expect([0, 0.7, 7, 97, 211, 250, 1287].map(niceMax)).toEqual([1, 0.8, 8, 100, 250, 300, 1500]);
	for (let value = 1; value < 5000; value += 7) expect(niceMax(value)).toBeGreaterThan(value);
});

test("chart series are visible on cards", () => {
	expect(series.dark.length).toBe(series.light.length);
	for (const hex of series.dark) expect(contrast(hex, dark.surface)).toBeGreaterThanOrEqual(3);
	for (const hex of series.light) expect(contrast(hex, light.surface)).toBeGreaterThanOrEqual(2);
});

test("scroll areas leave the trackpad's swipe back alone", async () => {
	const css = await Bun.file(new URL("../src/kit.css", import.meta.url)).text();
	expect(css.match(/overscroll-behavior(?!-y)[^;]*;/g)).toBeNull();
	// Both axes at once lets a stray pixel scroll sideways.
	const both = [...css.matchAll(/([^{}]+)\{[^}]*overflow: auto/g)].map(([, selector]) => selector.trim().split("\n").at(-1));
	expect(both).toEqual([".bq-chart-table"]);
});
