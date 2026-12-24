import { expect, test } from "bun:test";
import { renderToStaticMarkup } from "react-dom/server";
import { KitLocale, Select } from "../src/index";
import { filterOptions } from "../src/components/select";

const options = [{ label: "EU", options: [{ value: "de", label: "Германия" }, { value: "nl", label: "Нидерланды" }] }];
test("filtering keeps the matching group and drops empty groups", () => {
	expect(filterOptions(options, (item) => item.value === "nl")).toEqual([{ label: "EU", options: [options[0].options[1]] }]);
	expect(filterOptions(options, () => false)).toEqual([]);
});

test("clearing is a separate, localized action on both triggers", () => {
	for (const searchable of [true, false]) {
		const markup = (disabled: boolean) => renderToStaticMarkup(
			<KitLocale language="en">
				<Select options={options} disabled={disabled} searchable={searchable} withinPortal={false} clearable value="de"
					triggerProps={{ "aria-label": "Location" }} onChange={() => {}} />
			</KitLocale>,
		);
		expect(markup(false)).toContain("Германия");
		expect(markup(false)).toMatch(/<\/button><button[^>]+Clear the selection/);
		expect(markup(true)).not.toContain("Clear the selection");
	}
});
