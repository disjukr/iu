# iu documentation

The site uses hash routes so direct links and refreshes work on static hosting
without server rewrite rules. Each guide and component lives in its own module
under `src/pages` and loads on demand.
The component index keeps its filter in the hash, for example
`#/components?q=vertical`. Refreshing the page or navigating back restores it.

## Rieul example

The [screen inventory](../../research/rieul/README.md) describes the workflows
and the boundaries between the app and iu. The guide at `#/rieul` and the
picker in `rieul.html` read the same [screen list](src/rieul/screens.ts).
Each entry builds an in-memory [workspace](src/rieul/workspace.ts). Use
`rieul.html#/studio` for splits and `rieul.html#/floating` for window placement.

In `rieul.html#/workbench` the glass opens over the wallpaper. In
`rieul.html#/detached` only a floating group remains. Drop its six-dot handle
on the wallpaper or select **Dock pane** to fill the workspace again.

Run `pnpm review` at the workspace root to build both offline pages. Open
`dist/review/iu.html#/rieul` with `rieul.html` in the same folder. The workspace
page also works independently. It embeds fonts, scenes and the Rieul credit.

The production interaction tests are `tests/dock.test.mjs` and
`tests/rieul.test.mjs`. They accept the same `IU_BROWSER` selection as the
design suite. `tests/rieul-dev.test.mjs` loads every screen against iu source
and checks for development diagnostics.

## Adding component documentation

For a standalone example, default-export the component from
`src/pages/examples/Name.tsx` and register it in `src/pages/Examples.tsx`.
Keep imports and state in that file so the displayed source is reusable.
The page loads the demo and its source together. Examples using the gallery
images also provide a download of `scenes.ts`.

For a page with multiple examples, create a module under `src/pages` and
register it in `src/catalog.ts`. Use `Preview` for the first example. It
provides the page heading, description, theme and direction controls and
a glass surface. Keep those controls outside the example. Name any extra
sections with a heading that follows the document outline.

Give each component its own `/components/kebab-case` path, title, semantic
group, and search keywords. Show the primary interaction first, followed
by copyable usage, props, and accessibility and behavior notes. Document
controlled state, composition, keyboard navigation and errors when relevant.

Use `tests/design.test.mjs` for interactions and layout, `tests/motion.test.mjs`
for transitions and reduced motion, and `tests/site.test.mjs` for navigation
and coverage across the catalog.

Use `CodeBlock` from `iu` for code examples. Pass
`code` as a string; the default language is `tsx`, with `shellscript` available
for installation commands. See the CodeBlock page for all supported languages
and theme options.

The registry drives navigation, search, the component index, and adjacent-page
links. Components are listed alphabetically within their semantic group.
Only published component documentation belongs in this catalog; `todo.md`
remains the planning inventory for the full component scope.

Keep introductions framework-neutral. Describe currently required framework
setup in Getting started. Font loading remains the application's responsibility.

```sh
pnpm --filter @iu/docs... build
pnpm --filter @iu/docs test
```

The design and motion suites run against the production CSS in Chromium by
default. To check keyboard focus, contrast over glass, dragging, RTL layouts
and reduced motion in other engines, run both suites for each one.

```sh
pnpm --filter @iu/docs exec playwright install webkit firefox
IU_BROWSER=webkit pnpm --filter @iu/docs exec node --test tests/design.test.mjs tests/motion.test.mjs
IU_BROWSER=firefox pnpm --filter @iu/docs exec node --test tests/design.test.mjs tests/motion.test.mjs
```

## Vercel deployment

Use `apps/docs` as the Vercel project root. Its `vercel.json` builds the docs
and their workspace dependencies in dependency order with
`pnpm --filter @iu/docs... build`, then serves `dist`. This builds iu's JavaScript,
declarations, and CSS before Vite resolves the package exports on a fresh checkout.
