# Bisquit design kit

The original every Bisquit product is translated from: values, icons, components and motion, with a site that shows them working.

## Use it in a product

The package is private. Installing it needs a GitHub token with `read:packages`, on your machine and on build servers:

```ini
# .npmrc in the product
@bisquit-host:registry=https://npm.pkg.github.com
//npm.pkg.github.com/:_authToken=${GITHUB_PACKAGES_TOKEN}
```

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

- Use the main entry for complete controls. Dialog, Drawer and Popover accept `open` and `onOpenChange`. The overlays page shows a form with a submit button in its footer. Menu entries take links, disabled state and checkbox handlers.
- Use `@bisquit-host/design-kit/parts` with Tailwind for individually styled triggers, panels, fields, grouped selects, table cells and other building blocks. The CSS import order above declares the layers before Tailwind registers its own. Utilities such as `bg-page`, `bg-surface`, `text-text-muted`, `text-link` and `bg-action` follow the selected theme.
- For React Hook Form, install react-hook-form 7 and import Form, FormField, FormItem, FormLabel, FormControl and FormMessage from `@bisquit-host/design-kit/form`. Inputs accept the caller's ref directly.
- Pass Table the current page, a controlled `serverSort` and `pagination` for remote data. Use TableLink inside a cell when a row also contains buttons or inputs. Use VirtualRows for fixed-height lists. Chart accepts `embedded` inside an existing card and `renderReadout` for related values.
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
- Tables have no lines, no bold header and no arrow at the end of a row. The whole row opens. The name comes first with minor details in gray under it; a column of its own is only for what people compare.
- A chart's readout sits above it and switches to the moment under the pointer; nothing floats over the data. Series colours keep their fixed order, four at most. CPU, RAM and disk never share a chart. A gap means no data, never zero.
- Settings save through one bar that appears when something changed. A switch that works at once never waits for it.
- People speak in bubbles, the assistant writes on the page. It asks before changing anything, and the answer stays visible.
- Breadcrumbs above a title list only the parents. A folder path also ends with the current folder.
- Menu groups fold in place without a guide line. A folded group carries the highlight of its open page.
- A status dot ripples when something changes, never on page load.
- Gray controls need a stronger fill on tinted or floating backgrounds.
- A busy button ignores every press, including the keyboard.
- Things that finish or fail to load must not shift what is already on screen.
