# Bisquit design kit

The original every Bisquit product is translated from: values, icons, components and motion, with a site that shows them working.

```sh
bun run dev        # the site, on http://localhost:3310
bun run generate   # after editing tokens.ts or icons.ts
bun test           # readable contrast, exact colours, springs that settle
bun run typecheck
bun run build      # static site in dist/
bun run sync       # copy generated values into the product repos
bun run check      # fail if a product's copy no longer matches
```

- `tokens.ts`: colours, corners, type, springs
- `icons.ts`: which Lucide icon means what
- `src/kit.css`: component styles in plain CSS, usable from any framework
- `src/components`: behaviour, in React on Base UI
- `src/site/screens`: whole product screens built only from the kit

Product repos are looked up under your home folder; set `BISQUIT_PROJECTS` to use another base folder.
