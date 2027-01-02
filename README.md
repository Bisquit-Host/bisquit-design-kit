# Bisquit design kit

The original every Bisquit product is translated from: values, icons, components and motion, with a site that shows them working.

## Use it in a product

```sh
bun add @bisquit-host/design-kit
```

```css
/* With Tailwind. This order lets utilities adjust kit components, and not the other way round. */
@layer theme, base, bq-base, bq, components, utilities;
@import "tailwindcss";
@import "@bisquit-host/design-kit/styles.css";
@import "@bisquit-host/design-kit/tailwind.css";
```

Without Tailwind, import `@bisquit-host/design-kit/base.css` before `styles.css`. Dark mode is the class `dark` on `<html>`.

```tsx
import { Button, KitProvider, useToast } from "@bisquit-host/design-kit";

<KitProvider language="ru" link={({ href = "", ...props }) => <Link to={href} {...props} />} navigate={navigate}>
	<App />
</KitProvider>
```

- `link` and `navigate` connect the kit to your router. Define the link component outside of render.
- Wherever a component takes an icon, give it a name from `icons.ts` or any icon component of your own.
- Apps that aren't React take the look only: `tokens.css` for values, or `styles.css` for the `bq-` classes too.

## Composing product screens

Set `brand={{ name, logo }}` on KitProvider. Both values are optional. Change `language` when the product locale changes. Set `--bq-accent`, `--bq-accent-hover` and `--bq-on-accent` on the root for a different action colour. Use `--bq-link` for text contrast.

- Use the main entry for complete controls. Dialog, Drawer and Popover accept `open` and `onOpenChange`. A closing window keeps its last content by itself, so clearing the data while closing is fine. Never remove an open window from the page: wrap it in `WhileOpen`, so it can animate out. The overlays page shows a form with a submit button in its footer. Menu entries take links, disabled state and checkbox handlers.
- Import components from `@bisquit-host/design-kit`. Pass content as props and children. Reserve root `className` for placement. The optional Tailwind entry maps kit tokens to product utilities.
- If an app already loads the tokens, import `@bisquit-host/design-kit/components.css` for the component rules alone. Use `KitLocale language="en"` for a subtree that only needs localized controls.
- A task with several steps is one Dialog with a `step`. When `step` changes the window morphs, and it knows going back from going deeper by itself. `onBack` adds the back button. Wrap what both steps share in `<Morph id>` with the same id, like a row's name that becomes the title, and it travels there. `<StepBox step>` does the same inside a card, popover or drawer. Never close one dialog to open the next.
- Select accepts `searchable`, `clearable`, and grouped options. A clearable select can return null. Give rich options a plain `text` for filtering and an optional `description` for a second line. Search runs locally unless you supply `onSearchChange`. For remote results pass `search`, `onSearchChange` and `loading`. Closing clears the query. A custom `filter(option, query)` overrides both modes. Use `hasMore`, `loadingMore` and `onLoadMore` for the next page. Use `triggerProps` for focus and accessibility, `side="top"` for an upward list, and `withinPortal={false}` to keep it inside an overlay.
- Choices takes `cards` for options with several lines, like plans, and `min` for the narrowest one. A disabled option stays visible; say why in its `detail`.
- Dialog supports `closeOnEscape`, `closeOnOutsidePress`, `initialFocus`, `finalFocus`, `keepMounted`, a popup ref and `onOpenChangeComplete(open)`. Switch accepts `inputRef` for its form input.
- Use `<Tabs page>` for the main sections below a title, even when only local state changes. Use `<Tabs>` for nested panels and `<Segmented>` for radio choices or filters on the same track. For routes, keep the bar above the outlet and give every item an `href` instead of passing `onChange` (`KitProvider.link` handles navigation).
- Tip accepts a popup ref, `style`, `className`, `zIndex`, `offset`, `delay`, `closeDelay`, `disabled` and controlled `open`. Use a focusable child for keyboard access.
- TextField takes `large` for the one value a form is about, like the sum of a payment. One per form.
- NumberField takes `inputProps` for the visible editor, including its ref and focus handlers. `inputRef` addresses the hidden form input. Use `format` for precision, `smallStep` for fine adjustments, `required`, `prefix`, `suffix` or `hideControls` as needed. TextArea supports `defaultValue`, `minRows` and fixed `rows` with `autosize={false}`.
- With React Hook Form 7 import `useField` from `@bisquit-host/design-kit/form`. Spread `useField(form.control, "name")` onto a TextField or TextArea to bind its value, handlers, name, ref and validation error.
- Notice accepts an optional `icon` (kit name or custom component). Omit it for the standard icon for the tone.
- IconButton always requires a label. Set `tooltip={false}` when a surrounding control already provides the tip.
- Set `loading` while the first page is pending. Table keeps its header, disables select-all and shows placeholders. When empty, Table hides selection and bulk actions and leaves the controlled selection with the app. Pagination remains available for multi-page lists and stale pages. TableGrid hides an empty body and its header together. Supply your own empty state next to the grid.
- Pass Table the current page, a controlled `serverSort` and `pagination` for remote data. Use TableLink inside a cell when a row also contains buttons or inputs. For irregular grouped rows use TableGrid and native table markup. Keep the virtualizer in your app. ChatLog accepts a scrollRef and renderList for that purpose. Chart accepts `embedded` inside an existing card and `renderReadout` for related values.
- Use `toast` from callbacks outside React and `useToast()` in components. Both share KitProvider's viewport.

## Release a version

Raise `version` in `package.json`, commit, then push a tag with the same number: `git tag v0.2.0 && git push origin v0.2.0`. GitHub checks it, publishes it and installs it once to be sure. While the version starts with 0, a change that breaks products raises the middle number.

## Work on the kit

```sh
bun install
bun run dev        # the site, on http://localhost:3310
bun run generate   # after editing tokens.ts or icons.ts
bun test
bun run typecheck
bun run build      # the package, in dist/
bun run build:site # the site, in dist-site/
bun run sync       # copy generated values into products that don't use the package yet (or: bun run sync landing=/path)
bun run check      # fail if such a copy no longer matches
```

- `tokens.ts`: colours, corners, type, springs
- `icons.ts`: which Lucide icon means what
- `src/kit.css`: component styles in plain CSS, usable from any framework
- `src/components`: behaviour, in React on Base UI. Their own words are in `messages.ts`, in Russian and English
- `src/site/screens`: whole product screens built only from the kit

## Rules the code can't show

- One amber button per screen or card. Repeated actions in a list are gray, except buying: in a price list every plan in stock is amber and sold-out ones are gray.
- Amber fills a whole surface only in landing heroes. On it, text and the main button are dark (#1c1100).
- The sidebar has the page's colour and no line. Content sits on cards. A page without natural cards (file list, editor, long table) goes in one large card.
- Sidebar group titles only when they add something ("Minecraft"). The first group never has one.
- Never use the page colour as decoration on a card. Fills on cards go lighter, except code wells and the selected tab.
- Tables use a quiet header and no trailing arrow. Every table sits in a card and has inset hairlines that disappear beside selected and hovered rows. Dense rows have at least 20px between entries, 2px between lines, and minimum heights of 44, 62 and 80px for one, two and three lines. Put at most two facts on a detail line. Give comparable values their own columns and fold them into the detail at narrow widths. Flags are 16px.
- ChatLog groups consecutive messages from the same author. It keeps to a 920px column in the middle of its card, and messages with code may fill it. An attachment `preview` can be a function for files that need a login: it runs when the picture comes near the screen. Use body for rendered markdown, actions for the message menu and files for attachments. Composer accepts controlled drafts, extra actions and sendWith="mod-enter" for Ctrl or Cmd with Enter. On phones toasts stack from the top so dialog buttons stay visible.
- A chart's readout sits above it and switches to the moment under the pointer; nothing floats over the data. Series colours keep their fixed order, four at most. CPU, RAM and disk never share a chart. A gap means no data, never zero.
- Settings save through one bar that appears when something changed. A switch that works at once never waits for it.
- People speak in bubbles, the assistant writes on the page. It asks before changing anything, and the answer stays visible.
- Breadcrumbs above a title list only the parents. A folder path also ends with the current folder.
- Menu groups fold in place without a guide line. A folded group carries the highlight of its open page.
- Use neutral, content-sized badges for categories and Status for states. A status dot ripples when something changes, never on page load.
- Keep the balance in one place: `value` on the Finances item of the sidebar, and the top bar on phones. Page headers hold only what belongs to the page.
- `{ gap: true }` among sidebar items sends the rest to the bottom, above the account. Use it for support.
- `pinned` on the Sidebar is one link that never scrolls away, right above the account. Use it to switch between two sides of a product, in the same spot on both. On phones give the Drawer the same link and the account as its `pinned`.
- Gray controls need a stronger fill on tinted or floating backgrounds.
- Content that was already there just appears: messages, lists, pages, cards. Only what someone did moves, like a new row, a finished payment or the next step.
- Skeletons wait a quarter of a second before they show. Give a page or section spinner the class `bq-late` for the same. Spinners inside a pressed button show at once.
- Nothing scrolls sideways except a table, chart or tab bar that truly doesn't fit. Limit `overscroll-behavior` to the y axis: on x it kills the two-finger swipe back on a trackpad. Long code wraps.
- Buttons shrink when pressed. Menu and Popover attach to the button's resting size, so they stay still.
- DateField takes `time` to pick the hour and minute under the calendar.
- In a Table, mark the action people open a row for as `inline: true`, like going to the panel or editing. It becomes a button with its text, plus its icon if you give one, or the icon alone with `inline: "icon"`. `renderActions` takes any other control. Only what is rare or risky, like deleting, stays behind the three dots, and a menu never holds a single link.
- `<PageHeader tight>` takes two short rows on a phone: the way back beside the title, the actions beside the detail. Use it where the content needs the height, like a chat.
- On phones, `fold` puts facts that read without a heading, like a status or a date, on one line under the name. A labelled row for each is for numbers that need the label.
- A busy button ignores every press, including the keyboard.
- Things that finish or fail to load must not shift what is already on screen.

## License

The code is under the [MIT license](LICENSE). The Bisquit name and the cookie logo are not: please don't use them for your own product. Icons are from Lucide (ISC), the fonts are Onest and JetBrains Mono (SIL Open Font License).
