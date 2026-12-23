import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { useForm } from "react-hook-form";
import { Chart, KitProvider, Logo, Table, TextField, selectRange } from "../src/index";
import { Form, FormControl, FormField, FormItem, FormLabel } from "../src/parts/form";
import { Input, Button, TableLink } from "../src/parts";

test("the configured brand reaches every logo and the default stays Bisquit", () => {
	const page = renderToStaticMarkup(<KitProvider brand={{ name: "Example", logo: "/brand.png" }}><Logo /></KitProvider>);
	expect(page).toContain('src="/brand.png"');
	expect(page).toContain(">Example<");
	expect(page).not.toContain("Bisquit");
	expect(renderToStaticMarkup(<Logo />)).toContain("Bisquit.Host");
});

test("the field keeps its caller's ID and describes its state in the selected language", () => {
	for (const [language, action] of [["ru", "Показать пароль"], ["en", "Show password"]] as const) {
		const html = renderToStaticMarkup(<KitProvider language={language}><TextField type="password" id="secret" label="Value" hint="Hint" disabled prefix="@" suffix="!" /></KitProvider>);
		expect(html).toContain('for="secret"');
		expect(html).toContain('aria-describedby="secret-note"');
		expect(html).toContain('id="secret-note"');
		expect(html).toContain(action);
		expect(html).toContain('disabled=""');
	}
});

function BoundField() {
	const form = useForm({ defaultValues: { name: "Survival" } });
	return <Form {...form}><FormField name="name" control={form.control} render={({ field }) =>
		<FormItem><FormLabel>Name</FormLabel><FormControl><Input {...field} readOnly /></FormControl></FormItem>
	} /></Form>;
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
	const html = renderToStaticMarkup(<Table label="Names" rows={["Bob", "Amy"]} rowKey={name => name}
		columns={[{ key: "name", label: "Name", sort: name => name, renderCell: name => <><TableLink href={"/"+name}>{name}</TableLink><Input defaultValue={name} /></> }]}
		serverSort={{value:{ key: "name", down: false }, onChange: () => {}}}
		pagination={{page:2, pages:4, size:2, total:8, onChange: () => {}}} />);
	expect(html).toContain('aria-sort="ascending"');
	expect(html.indexOf("Bob")).toBeLessThan(html.indexOf("Amy"));
	expect(html).toContain("Bob</a><input");
	expect(html).toContain("3–4 из 8");
});

test("range selection preserves hidden rows and ignores an anchor from another page", () => {
	expect(selectRange([4,3,2], new Set([1]), 2, 1)).toEqual(new Set([1,2]));
	expect(selectRange([4,3,2], new Set([1,4]), 2, 4)).toEqual(new Set([1,4,3,2]));
});

test("a missing point at the end of a chart stays missing", () => {
	const html = renderToStaticMarkup(<KitProvider language="en"><Chart title="Traffic" axis={["a","b"]} labels={["a","b"]} summaryLabel="Latest" format={String} series={[{key:"traffic", label:"Traffic",color:"blue",values:[7,null]}]} /></KitProvider>);
	expect(html).toContain("no data");
});

test("the busy control disables native form submission", () => {
	const html = renderToStaticMarkup(<Button type="submit" loading>Save</Button>);
	expect(html).toContain('disabled=""');
	expect(html).toContain('aria-busy="true"');
});

