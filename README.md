# Bisquit design kit

The original every Bisquit product is translated from: values, icons, components and motion, with a site that shows them working.

```sh
bun run dev        # the site, on http://localhost:3310
bun run generate   # after editing tokens.ts or icons.ts
bun test           # readable contrast, exact colours, springs that settle
bun run typecheck
bun run build      # static site in dist/
bun run sync       # copy generated values into the product repos (or: bun run sync landing=/path/to/checkout)
bun run check      # fail if a product's copy no longer matches
```

- `tokens.ts`: colours, corners, type, springs
- `icons.ts`: which Lucide icon means what
- `src/kit.css`: component styles in plain CSS, usable from any framework
- `src/components`: behaviour, in React on Base UI (`forms`, `table`, `charts`, `chat`, `navigation`, and the basics)
- `src/site/screens`: whole product screens built only from the kit

Product repos are looked up under your home folder; set `BISQUIT_PROJECTS` to use another base folder.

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
