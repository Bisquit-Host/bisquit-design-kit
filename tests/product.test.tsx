import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { useForm } from "react-hook-form";
import {
	ChatLog,
	Composer,
	Select,
	Pagination,
	chartTicks,
	Chart,
	KitProvider,
	Logo,
	Table,
	TextField,
	selectRange,
} from "../src/index";
import { useField } from "../src/form";
import { Button, TableLink } from "../src/index";

test("the configured brand reaches every logo and the default stays Bisquit", () => {
	const page = renderToStaticMarkup(
		<KitProvider brand={{ name: "Example", logo: "/brand.png" }}>
			<Logo />
		</KitProvider>,
	);
	expect(page).toContain('src="/brand.png"');
	expect(page).toContain(">Example<");
	expect(page).not.toContain("Bisquit");
	expect(renderToStaticMarkup(<Logo />)).toContain("Bisquit.Host");
});

test("the field keeps its caller's ID and describes its state in the selected language", () => {
	for (const [language, action] of [
		["ru", "Показать пароль"],
		["en", "Show password"],
	] as const) {
		const html = renderToStaticMarkup(
			<KitProvider language={language}>
				<TextField type="password" id="secret" label="Value" hint="Hint" disabled prefix="@" suffix="!" />
			</KitProvider>,
		);
		expect(html).toContain('for="secret"');
		expect(html).toContain('aria-describedby="secret-note"');
		expect(html).toContain('id="secret-note"');
		expect(html).toContain(action);
		expect(html).toContain('disabled=""');
	}
});

function BoundField() {
	const form = useForm({ defaultValues: { name: "Survival" } });
	return <TextField label="Name" {...useField(form.control, "name")} readOnly />;
}

test("the controller binds the label and passes the value and name to the actual input", () => {
	const html = renderToStaticMarkup(<BoundField />);
	const id = html.match(/for="([^"]+)"/)?.[1];
	expect(id).toBeTruthy();
	expect(html).toContain(`id="${id}"`);
	expect(html).toContain('name="name"');
	expect(html).toContain('value="Survival"');
});

test("a server sort describes the current page without sorting it a second time", () => {
	const html = renderToStaticMarkup(
		<Table
			label="Names"
			rows={["Bob", "Amy"]}
			rowKey={(name) => name}
			columns={[
				{
					key: "name",
					label: "Name",
					sortable: true,
					renderCell: (name) => (
						<>
							<TableLink href={"/" + name}>{name}</TableLink>
							<button type="button">Copy</button>
						</>
					),
				},
			]}
			serverSort={{ value: { key: "name", down: false }, onChange: () => {} }}
			pagination={{ page: 2, size: 2, total: 8, onChange: () => {} }}
		/>,
	);
	expect(html).toContain('aria-sort="ascending"');
	expect(html.indexOf("Bob")).toBeLessThan(html.indexOf("Amy"));
	expect(html).toContain("Bob</a><button");
	expect(html).toContain("3–4 из 8");
});

test("range selection preserves hidden rows and ignores an anchor from another page", () => {
	expect(selectRange([4, 3, 2], new Set([1]), 2, 1)).toEqual(new Set([1, 2]));
	expect(selectRange([4, 3, 2], new Set([1, 4]), 2, 4)).toEqual(new Set([1, 4, 3, 2]));
});

test("a missing point at the end of a chart stays missing", () => {
	const html = renderToStaticMarkup(
		<KitProvider language="en">
			<Chart
				title="Traffic"
				axis={["a", "b"]}
				labels={["a", "b"]}
				summaryLabel="Latest"
				format={String}
				series={[{ key: "traffic", label: "Traffic", color: "blue", values: [7, null] }]}
			/>
		</KitProvider>,
	);
	expect(html).toContain("no data");
});

test("the busy control disables native form submission", () => {
	const html = renderToStaticMarkup(
		<Button type="submit" state="busy">
			Save
		</Button>,
	);
	expect(html).toContain('disabled=""');
	expect(html).toContain('aria-busy="true"');
});

test("refunds and positive totals share one interval across zero", () => {
	expect(chartTicks(-300, 1000)).toEqual([-500, 0, 500, 1000]);
	expect(chartTicks(-50, 0)).toEqual([-60, -40, -20, 0]);
	expect(chartTicks(0, 0)).toEqual([0, 0.25]);
});
test("a server that returns only a page count does not invent a range", () => {
	const html = renderToStaticMarkup(<Pagination page={2} pages={5} onChange={() => {}} />);
	expect(html).toContain('aria-current="page"');
	expect(html).not.toContain("из 0");
});
test("a select resolves its label within a group and reports an error to its trigger", () => {
	const html = renderToStaticMarkup(
		<Select
			label="Region"
			id="region"
			error="Unavailable"
			value="ams"
			options={[{ label: "Europe", options: [{ label: "Amsterdam", value: "ams" }] }]}
			onChange={() => {}}
		/>,
	);
	expect(html).toContain("Amsterdam");
	expect(html).toContain('aria-describedby="region-note"');
	expect(html).toContain('aria-invalid="true"');
});
test("chat groups one author, preserves rich bodies and splits a turn at an event", () => {
	const at = new Date(2026, 3, 7, 10);
	const message = { at, from: "Alex", body: <strong>hello</strong> };
	const html = renderToStaticMarkup(
		<ChatLog
			items={[
				{ ...message, id: "1" },
				{ ...message, id: "2" },
				{ at, id: "3", event: "Joined" },
				{ ...message, id: "4" },
			]}
		/>,
	);
	expect(html.match(/bq-message-name/g)).toHaveLength(2);
	expect(html.match(/bq-day-mark/g)).toHaveLength(1);
	expect(html.match(/<strong>hello/g)).toHaveLength(3);
	expect(html).toContain("Joined");
});
test("a controlled composer keeps its draft while a file uploads", () => {
	const html = renderToStaticMarkup(
		<Composer
			value="reply"
			placeholder="Write"
			sendWith="mod-enter"
			onSend={() => {}}
			files={[{ name: "notes", id: "notes", progress: 25 }]}
		/>,
	);
	expect(html).toContain(">reply</textarea>");
	expect(html).toContain("disabled");
});

test("a single sender on my side needs no avatar slot or byline; staff sharing that side do", () => {
	const mine = { mine: true, from: "Staff", at: new Date(), text: "Reply" };
	const first = { ...mine, id: "1", authorId: "a" };
	const render = (second: string) => renderToStaticMarkup(<ChatLog items={[first, { ...mine, id: "2", authorId: second }]} />);
	expect(render("a")).not.toContain("bq-message-face");
	expect(render("a")).not.toContain("bq-message-name");
	expect(render("b").match(/bq-message-face/g)).toHaveLength(2);
	expect(render("b").match(/bq-message-name/g)).toHaveLength(2);
});
