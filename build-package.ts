/** Builds what products install: plain ES modules with types, and the styles with their fonts. */
import { $ } from "bun";

process.chdir(import.meta.dir);
await $`rm -rf dist && bun generate.ts`.quiet();
await $`bunx tsc -p tsconfig.build.json`;
await $`mkdir -p dist/fonts && cp fonts/* dist/fonts/`;

const read = (path: string) => Bun.file(path).text();
const tokens = `${await read("generated/bisquit.css")}\n${await read("generated/charts.css")}`.replaceAll("../fonts/", "./fonts/");
const components = (await read("src/kit.css")).replaceAll(/^@import .*\n/gm, "");
await Bun.write("dist/tokens.css", tokens);
await Bun.write("dist/styles.css", `@layer bq-base, bq;\n@layer bq, components, utilities;\n${tokens}\n${components.replace("@layer bq-base, bq;\n", "")}`);
const entries = ["tailwind.css", "parts/controls.css", "parts/table.css", "parts/navigation.css"];
await Bun.write("dist/tailwind.css", (await Promise.all(entries.map(file => read("src/" + file)))).join("\n"));
await Bun.write("dist/base.css", await read("src/base.css"));
await Bun.write("dist/THIRD_PARTY_NOTICES.txt", `Icons: Lucide, https://lucide.dev, ISC License\n\n${await read("licenses/lucide.txt")}\nFonts: Onest and JetBrains Mono, SIL Open Font License 1.1. The licenses are next to the fonts.\n`);
if ((await read("dist/styles.css")).includes("@import")) throw new Error("styles.css still imports another file");
for (const name of ["styles", "base", "tailwind"]) {
	const css = (await read(`dist/${name}.css`)).replaceAll(/\/\*[\s\S]*?\*\//g, "").trim();
	if (!css.startsWith("@layer bq-base, bq;\n@layer bq, components, utilities;")) throw new Error(`Missing layer order in ${name}.css`);
}
console.log("dist is ready");
