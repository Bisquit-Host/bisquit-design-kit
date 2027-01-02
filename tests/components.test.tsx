import { FileChip } from "../src/components/chat.tsx";
import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import {
	Choices,
	Empty,
	DateField,
	IconButton,
	Tabs,
	Segmented,
	Chart,
	ChatLog,
	Composer,
	KitProvider,
	type Language,
	Money,
	Morph,
	StepBox,
	Notice,
	NumberField,
	TextArea,
	Pagination,
	SaveBar,
	Sidebar,
	Table,
	Tip,
} from "../src/index";

test("standalone fields keep the visible editor accessible and accept initial text", () => {
	const html = renderToStaticMarkup(
		<>
			<NumberField value={12} onChange={() => {}} hideControls inputProps={{ "aria-label": "Quota" }}
				prefix={<span>Before</span>} suffix={<span>After</span>} />
			<TextArea defaultValue="Initial" autosize={false} rows={3} maxLength={10} />
		</>,
	);
	expect(html).toContain('aria-label="Quota"');
	expect(html).toContain("Before");
	expect(html).toContain("After");
	expect(html).not.toContain("bq-stepper");
	expect(html).toContain('rows="3"');
	expect(html).toContain("field-sizing:fixed");
	expect(html).toContain(">Initial</textarea>");
});

test("a disabled tip keeps the original accessible trigger", () => {
	const button = renderToStaticMarkup(<IconButton icon="edit" label="Edit" tooltip={false} />);
	expect(button).toContain('aria-label="Edit"');
	expect(button).not.toContain('data-popup-open');
	const html = renderToStaticMarkup(<Tip disabled label="Help" delay={350}><button aria-label="Info">?</button></Tip>);
	expect(html).toContain('aria-label="Info"');
	expect(html).not.toContain('role="tooltip"');
});

const page = (language: Language) =>
	renderToStaticMarkup(
		<KitProvider language={language} link={(props) => <a data-router="" {...props} />}>
			<Table
				label="Servers"
				rows={[{ id: "a" }]}
				columns={[{ key: "id", label: "Id", renderCell: (row) => row.id }]}
				rowKey={(row) => row.id}
				rowName={(row) => row.id}
				href={(row) => `/servers/${row.id}`}
				selected={new Set()}
				onSelect={() => {}}
				actions={() => []}
				bulk={<i />}
			/>
			<Empty title="No servers" action={<button>Retry</button>} />
			<Pagination page={2} total={90} size={10} onChange={() => {}} />
			<Sidebar
				home="/overview"
				label="Main"
				items={[{ id: "x", label: "Home", icon: "home", href: "/" }]}
				current="x"
				onRailChange={() => {}}
			/>
			<Chart
				title="Load"
				labels={["a", "b"]}
				axis={["a", "b"]}
				series={[{ key: "l", label: "Load", color: "red", values: [1, null] }]}
				format={String}
				summaryLabel="now"
			/>
			<ChatLog items={[{ id: "1", from: "Ann", mine: true, at: new Date(), text: "Hi", state: "failed" }]} typing="Ann" />
			<Composer placeholder="Write" onSend={() => {}} onAddFiles={() => {}} />
			<SaveBar changes={2} onSave={() => {}} onReset={() => {}} />
			<Money value={-1214.5} currency="EUR" />
		</KitProvider>,
	);

test("empty lists hide selection and bulk actions while keeping multi-page navigation", () => {
	const render = (loading: boolean) => renderToStaticMarkup(
		<Table rows={[]} columns={[{ key: "name", label: "Name", renderCell: String }]}
			rowKey={String} loading={loading} empty="No rows" selected={new Set(["hidden"])} bulk={<button>Act on selection</button>}
			pagination={{ page: 1, pages: 2, onChange: () => {} }} />,
	);
	expect(render(false)).toContain("No rows");
	expect(render(false)).not.toMatch(/<table|checkbox|Act on selection/);
	expect(render(false)).toMatch(/No rows.*<nav/);
	const pending = render(true);
	expect(pending).toContain("<thead>");
	expect(pending).toContain("bq-skeleton");
	expect(pending).toContain("data-disabled");
	expect(pending).not.toContain("No rows");
});

test("a stale empty page keeps a way back without displaying an impossible range", () => {
	const page = (page: number, total: number) => renderToStaticMarkup(
		<Table rows={[]} columns={[]} rowKey={String} empty="Empty"
			pagination={{ page, total, size: 25, onChange: () => {} }} />,
	);
	expect(page(1, 0)).not.toContain("<nav");
	for (const total of [0, 4, 100]) {
		const html = page(5, total);
		expect(html).toMatch(/Empty.*<nav/);
		expect(html).toContain(">1</button>");
		expect(html).not.toContain("bq-caption");
	}
});

test("components speak only the chosen language", () => {
	expect(page("en")).not.toMatch(/[А-Яа-яЁё]/);
	expect(page("ru")).toContain("Сохранить");
});

test("no component has words written into it", async () => {
	for (const name of ["basics", "charts", "chat", "controls", "feedback", "forms", "navigation", "table"]) {
		// " г." is what Russian dates end with. The code removes it.
		const text = (await Bun.file(`${import.meta.dir}/../src/components/${name}.tsx`).text()).replaceAll('" г."', "");
		expect(`${name}: ${text.match(/[А-Яа-яЁё]+/)?.[0] ?? "none"}`).toBe(`${name}: none`);
	}
});

test("a custom notice icon keeps the tone, action and dismiss button", () => {
	const html = renderToStaticMarkup(
		<Notice tone="danger" icon={props => <span {...props}>!</span>} action={<button>Retry</button>} onDismiss={() => {}} dismissLabel="Close">
			<strong>Failed</strong>
		</Notice>,
	);
	expect(html).toContain('data-tone="danger"');
	expect(html).toContain('class="bq-icon">!');
	expect(html).toContain("Retry");
	expect(html).toContain('aria-label="Close"');
});

test("links go through the product's router", () => {
	const html = page("en");
	expect(html).toContain('<a data-router="" href="/overview">');
	expect(html).toContain('data-ruled=""');
	expect(html).toMatch(/<a data-router="" class="bq-table-open" href="\/servers\/a">/);
	expect(html).toMatch(/<a data-router="" href="\/" class="bq-nav-item"/);
});

test("route tabs are router links with one current page", () => {
	const html = renderToStaticMarkup(
		<KitProvider link={(props) => <a data-router="" {...props} />}>
			<Tabs page label="Settings" value="security" tabs={[
				{ value: "general", label: "General", href: "/settings" },
				{ value: "security", label: "Security", href: "/settings/security" },
			]} />
		</KitProvider>,
	);
	expect(html).toContain('<nav class="bq-tabs" data-page="" aria-label="Settings"');
	expect(html).toMatch(/<a data-router="" href="\/settings\/security"[^>]+aria-current="page"/);
	expect(html.match(/aria-current/g)).toHaveLength(1);
	expect(html).not.toContain('role="tab');
});

test("segmented choices allow no selection and preserve numeric zero", () => {
	const field = (value: number | null) => renderToStaticMarkup(
		<Segmented label="Days" value={value} onChange={() => {}} options={[
			{ value: 0, label: "Today" }, { value: 7, label: "Week" },
		]} />,
	);
	expect(field(null)).toContain('role="radiogroup"');
	expect(field(null)).not.toContain('aria-checked="true"');
	expect(field(0)).toMatch(/aria-checked="true"[^>]*>Today/);
});

test("compact tabs keep names accessible and disabled destinations inert", () => {
	const html = renderToStaticMarkup(
		<Tabs
			compact
			value="active"
			label="Services"
			onChange={() => {}}
			tabs={[
				{ value: "active", label: "Active", icon: "servers" },
				{ value: "gone", label: "Deleted", icon: "cloud", disabled: true },
			]}
		/>,
	);
	expect(html).toContain('class="bq-sr-only">Deleted</span>');
	expect(html).toContain("data-disabled");
});

test("a menu value sits beside its name", () => {
	const html = renderToStaticMarkup(
		<Sidebar label="Main" current="home" items={[{ id: "finances", label: "Finances", icon: "finances", value: "12 €" }]} />,
	);
	expect(html).toContain('Finances</span><span class="bq-nav-value bq-num">12 €</span>');
});

test("a gap parts the menu's bottom items", () => {
	const html = renderToStaticMarkup(
		<Sidebar label="Main" current="home" items={[{ id: "home", label: "Home", icon: "home" }, { gap: true }, { id: "support", label: "Support", icon: "support" }]} />,
	);
	expect(html).toMatch(/Home<.*bq-nav-gap.*Support</);
});

test("choices can start empty, show plans as cards and keep disabled ones visible", () => {
	const html = renderToStaticMarkup(
		<Choices cards label="Plan" value={null} onChange={() => {}} options={[{ value: "a", label: "Start" }, { value: "b", label: "Pro", detail: "Sold out", disabled: true }]} />,
	);
	expect(html).toContain('data-cards=""');
	expect(html).toContain("Sold out");
	expect(html).toContain("data-disabled");
	expect(html).not.toContain("data-checked");
});

test("money keeps its currency and a real minus", () => {
	expect(page("en")).toContain("−€1,214.50");
});

test("page defaults never win over components, whichever file loads first", async () => {
	for (const file of ["base.css", "kit.css", "tailwind.css"]) {
		const css = (await Bun.file(`${import.meta.dir}/../src/${file}`).text()).replaceAll(/\/\*[\s\S]*?\*\//g, "").trim();
		expect(css).toStartWith("@layer bq-base, bq;\n@layer bq, components, utilities;");
	}
});

test("steps mark what swaps and what travels", () => {
	const html = renderToStaticMarkup(
		<StepBox step="list">
			<Morph id={7}>Topic</Morph>
		</StepBox>,
	);
	expect(html).toContain("data-morph-root");
	expect(html).toContain("data-morph-part");
	expect(html).toContain('data-morph="7"');
});

test("a date with time shows both", () => {
	const value = new Date(2027, 0, 5, 3, 27);
	const html = renderToStaticMarkup(<DateField time aria-label="Expires" value={value} onChange={() => {}} />);
	expect(html).toContain("5 января 2027, 03:27");
	expect(html).toContain('aria-label="Expires"');
});

test("an inline action is a button, and the menu appears only when something is left for it", () => {
	const table = (rest: boolean) =>
		renderToStaticMarkup(
			<Table label="Servers" rows={[{ id: "1" }]} rowKey={(row) => row.id} columns={[{ key: "id", label: "ID", renderCell: (row) => row.id }]}
				actions={() => [{ label: "Panel", href: "https://panel.example", inline: true }, ...(rest ? [{ label: "Delete", danger: true }] : [])]} />,
		);
	expect(table(false)).toContain('href="https://panel.example"');
	expect(table(false)).not.toContain('aria-haspopup="menu"');
	expect(table(true)).toContain('aria-haspopup="menu"');
	const icon = renderToStaticMarkup(
		<Table label="Servers" rows={[{ id: "1" }]} rowKey={(row) => row.id} columns={[{ key: "id", label: "ID", renderCell: (row) => row.id }]}
			actions={() => [{ label: "Edit", icon: "edit", inline: "icon" }]} />,
	);
	expect(icon).toContain('aria-label="Edit"');
	expect(icon).not.toContain(">Edit<");
});

test("the shortest tap still shows the press, and a long one lasts until the pointer lets go", async () => {
	const { holdPress } = await import("../src/components/press");
	const attributes = new Set<string>();
	const button = { setAttribute: (name: string) => attributes.add(name), removeAttribute: (name: string) => attributes.delete(name) } as unknown as Element;
	holdPress(button);
	dispatchEvent(new Event("pointerup"));
	await Bun.sleep(40);
	expect(attributes.has("data-press-held")).toBe(true);
	await Bun.sleep(120);
	expect(attributes.has("data-press-held")).toBe(false);
	holdPress(button);
	await Bun.sleep(160);
	expect(attributes.has("data-press-held")).toBe(true);
	dispatchEvent(new Event("pointerup"));
	await Bun.sleep(20);
	expect(attributes.has("data-press-held")).toBe(false);
});

test("a picture keeps its place until it arrives, other files show their name", () => {
	const late = renderToStaticMarkup(<FileChip file={{ id: "1", name: "graph.png", preview: async () => "blob:1", onOpen() {} }} />);
	expect(late).toContain('data-picture=""');
	expect(late).toContain("bq-file-picture");
	expect(late).toContain('aria-label="graph.png"');
	expect(late).not.toContain("<img");
	expect(renderToStaticMarkup(<FileChip file={{ id: "2", name: "graph.png", preview: "/graph.png" }} />)).toContain('src="/graph.png"');
	const plain = renderToStaticMarkup(<FileChip file={{ id: "3", name: "receipt.pdf" }} />);
	expect(plain).toContain("receipt.pdf");
	expect(plain).not.toContain("data-picture");
});

test("the pinned link sits between the scrolling menu and the account", () => {
	const html = renderToStaticMarkup(
		<Sidebar
			label="Menu"
			current="/"
			items={[{ id: "/", label: "Home", icon: "home" }]}
			pinned={{ id: "/admin", label: "Admin", href: "/admin", icon: "home" }}
			footer={<i>account</i>}
		/>,
	);
	expect(html.indexOf("Home")).toBeLessThan(html.indexOf('href="/admin"'));
	expect(html.indexOf('href="/admin"')).toBeLessThan(html.indexOf("account"));
});
