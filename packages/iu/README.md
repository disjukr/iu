# iu

UI components, styles, and tokens.

## Usage

Install the package archive supplied with your release in your application:

```sh
pnpm add /path/to/iu-0.0.0.tgz
```

The current component implementation requires `solid-js` and `@solidjs/web` 2.x. Set TypeScript's
`jsxImportSource` to `@solidjs/web`.

```tsx
import 'iu/styles.css';
import { Button, root, unroot, glass } from 'iu';

<section class={root}>
  <div class={glass}>
    <p>Hello, iu.</p>
    <Button variant="primary">Continue</Button>
  </div>
  <div class={unroot}>
    <p>Outside the iu reset.</p>
    <div class={root}>iu styles resume here.</div>
  </div>
</section>
```

Import CSS once. `root` sets tokens, typography, and a subtree reset.
`unroot` stops that reset and clears inherited iu tokens and typography.
An inner `root` starts a new scope. Explicit component classes and application
styles still apply inside `unroot`.
Requires a browser with CSS `@scope` support.

## Fonts

Your app supplies its fonts. The default stack is `"Inter Variable", "Noto Sans KR Variable", "Noto Sans KR", "Noto Sans Variable", "Noto Sans", system-ui, sans-serif`.
Without web fonts or local copies, iu uses the operating system’s UI font.

To match the documentation and lab, install the three variable fonts and
import them once in your app’s entry point.

```sh
pnpm add @fontsource-variable/inter @fontsource-variable/noto-sans-kr @fontsource-variable/noto-sans
```

```ts
import '@fontsource-variable/inter';
import '@fontsource-variable/noto-sans-kr';
import '@fontsource-variable/noto-sans';
import 'iu/styles.css';
```

## API

See the [component catalog](../../apps/docs/src/catalog.ts) and
[standalone examples](../../apps/docs/src/pages/examples) for live usage,
props, keyboard controls and accessibility notes. Run `pnpm dev` from the
workspace root and open the Components page. The package exports named
components and their TypeScript prop types from `iu`.

### State and composition

Pass `defaultValue` for an initial selection or supply `value` and
`onValueChange` for controlled state. Disclosures follow the same convention
with `defaultOpen`, `open` and `onOpenChange`. Use stable, unique option keys.
Multiple selection uses arrays. Apply `dir="rtl"` on the containing region
for right-to-left navigation.

```tsx
import { createSignal } from 'solid-js';
import { Button, Dialog, Stack, TextField } from 'iu';

function Profile() {
  const [name, setName] = createSignal('');
  return <Stack>
    <TextField label="Display name" value={name()} onValueChange={setName} />
    <Dialog title="Preview" trigger="Preview profile">{name()}</Dialog>
    <Button onClick={() => setName('')}>Clear</Button>
  </Stack>;
}
```

### Density

Each iu `root` starts with compact spacing. Set `data-density="normal"` on
the root or a region for larger controls. Switch back inside it with
`data-density="compact"`. Popovers and `Portal` follow their source.

Buttons, inputs, bars, tabs and single-line rows use the same height. This
includes table headers, tree items and virtual rows.

| Primary pointer | Normal | Compact |
| --- | ---: | ---: |
| Mouse or trackpad | 40px | 28px |
| Coarse (touch) | 44px | 40px |

Use `min-block-size: var(--iu-row-height)` for a single-line row in your
application. It follows the nearest density setting. The two sizes are
also available as `--iu-normal-height` and `--iu-compact-height`. Larger
fonts can increase the minimum. Wrapped labels can grow to fit their text.

```tsx
<section class={root}>
  <Menubar label="Document" menus={menus} />
  <TreeView label="Folders" items={folders} />
  <div data-density="normal">
    <Button>Save</Button>
  </div>
</section>
```

Navigation controls, `AppShell`, `Menubar`, `Toolbar`, `TreeView`, `TreeSelect`,
`Table`, `DataTable`, `DataGrid` and `Virtualizer` also accept `density="compact"`
or `density="normal"` directly. Omit the prop to inherit the surrounding
density. In the docs, toggle **Compact spacing** in the preview.

### Presence and exit transitions

`Dialog`, `AlertDialog`, `Drawer` and `FloatingPanel` accept `open`. Keep the
component in the tree and put the form directly inside. Closing disables
interaction immediately. The body is released after the exit, so store any
draft that should survive a full close in the parent.

Use `Presence` when closing also clears the data that the form needs.
The child receives the last truthy value and bindings for the animated
element. This example keeps the previous name visible while the dialog fades.

```tsx
import { createSignal } from 'solid-js';
import { Button, Dialog, Presence, TextField } from 'iu';

function EditFolder() {
  const [editing, edit] = createSignal<string>();
  return <>
    <Button onClick={() => edit('Field notes')}>Edit</Button>
    <Presence when={editing()}>
      {(name, bindings) => (
        <Dialog {...bindings} title={'Edit ' + name} onOpenChange={() => edit(undefined)}>
          <TextField label="Folder name" defaultValue={name} />
        </Dialog>
      )}
    </Presence>
  </>;
}
```

The value is a key. Reopening with the same key during exit reuses the
mounted instance. A different key starts a new instance. Read from the
child argument during exit because the original signal may already be empty.
See the [rename example](../../apps/docs/src/pages/examples/Presence.tsx).

For a custom surface, call `createPresence(when, options)`, render while
`mounted()` is true, bind `ref` to the animated element and use `open()` to
drive its styles and interaction. `value()` retains the key. `state()` returns
`present`, `exiting` or `unmounted`. The primitive adds no DOM or styles.

The boundary waits for finite animations on the element itself. Child
animations and looping effects cannot delay removal. With reduced motion
or no exit animation it skips the wait. A fallback timer uses the remaining
animation time plus 80 ms, capped at five seconds. Set `exitDuration` in
milliseconds to override the estimate or pass zero to skip the wait.
`onExitComplete` runs after removal. Reopening cancels pending cleanup.

### Dialogs and context menus

Clicking a modal backdrop closes a `Dialog` or `Drawer` and restores focus.
Dragging from inside the dialog onto the backdrop leaves it open.
For `AlertDialog` the backdrop runs the same handler as **Cancel**.
Both are disabled while an asynchronous confirmation is pending.

Wrap a single target in `ContextMenu` to get right-click and Shift+F10
handling. For table rows or other existing controls, render a single menu
beside the table and supply a `MenuAnchor`. Set `element` to the focusable
target. For pointer events, prevent the browser menu and include
`point: { x: event.clientX, y: event.clientY }`. For Shift+F10 or the
Context Menu key, omit `point` to place the menu beside the target.

```tsx
import { createSignal } from 'solid-js';
import { ContextMenu, type MenuAnchor } from 'iu';

const [anchor, setAnchor] = createSignal<MenuAnchor>();

<ContextMenu
  label="File actions"
  actions={actions}
  anchor={anchor()}
  onClose={() => setAnchor(undefined)}
/>
```

### Docked workspaces

Pass a `Sidebar` in the `sidebar` slot of `AppShell` to use the two-column
layout. Give the parent a height and place it inside an iu `root`. At 680px
and below the two columns become horizontally snapping pages. The host owns
navigation, sidebar width persistence and the backdrop.

```tsx
<AppShell
  sidebarWidth={204}
  sidebar={
    <Sidebar label="Projects" brand="Studio">
      <div data-sidebar-item="" data-active="">
        <button type="button" aria-current="page" onClick={openNotes}>Notes</button>
      </div>
    </Sidebar>
  }
>
  <DockLayout label="Workspace" height="100%" tabs={tabs} value={layout()} onValueChange={setLayout}>
    {id => <DocumentView id={id} />}
  </DockLayout>
</AppShell>
```

- Supply `navigation` beside the brand and `action` beside the sidebar heading.
  Pass the same `collapsed` value to the shell and sidebar. Use
  `data-sidebar-mini` for icon-only groups in the collapsed list.
- For a disclosure, wrap the trigger row and body in `data-sidebar-group`.
  Toggle `data-expanded` on the group and `aria-expanded` on the first button
  in `data-sidebar-trigger`. Wrap the body in `<div data-sidebar-collapse><div>…</div></div>`
  and set `inert` on the outer body while closed. The first button in each
  `data-sidebar-item` launches the item and an optional second button opens its menu.
- Pass a keyboard-accessible vertical separator in `resizeHandle`. The shell
  positions it at the column boundary. Pass `opening` when no tiled tabs
  remain to reveal the backdrop while floating panes stay mounted.
- Group extra tab-strip buttons in `data-dock-actions` inside `controls`.
  The buttons follow the same row height as the tab strip and sidebar.

`DockLayout` keeps one mounted panel per open tab, including hidden tabs.
The serializable `DockState` records the focused pane, split directions and
percentages, tab order and each pane's active tab. Keep document data and
session lifetimes in the host. Use stable, unique string ids.

```tsx
import { createSignal } from 'solid-js';
import { DockLayout, createDockState, updateDock } from 'iu';

function Workspace() {
  const tabs = [{ id: 'map', label: 'Map' }, { id: 'notes', label: 'Notes' }];
  const [layout, setLayout] = createSignal(createDockState(['map', 'notes']));
  return (
    <DockLayout label="Trip" tabs={tabs} value={layout()} onValueChange={setLayout}
      onCloseRequest={tab => setLayout(current => updateDock(current, { type: 'close', tab }))}>
      {id => id === 'notes' ? <textarea aria-label="Notes" /> : <p>Seoul to Busan</p>}
    </DockLayout>
  );
}
```

Drag a tab, or use the six-dot handle or empty strip space to drag a complete
pane. Drop between tabs to insert, in another pane's center to combine, or at
an edge to split. Escape cancels. When tabs overflow, scroll horizontally or
open the chevron to choose from all tabs. On touch screens, swipe along the
strip to scroll and start a drag vertically to move a tab to another pane.
Click the handle, right-click a tab, or press Shift+F10 to open the pane menu.
Use arrows, Home and End to select a tab,
Shift with an arrow to reorder, and Delete to request closing. A divider
supports arrows, Shift for larger steps, Home, End and double-click to reset.

Use `updateDock(layout, { type: 'move', tab: 'notes', edge: 'right' })`
to split the focused pane. `target` names a destination pane. `index` is a
slot **before** removal. `movePane` moves all tabs together. `open` selects an
existing tab or inserts a new one. `dockPanes(layout)` returns panes in layout
order. Validate a saved layout with `isDockState` and verify its tab ids against
your own documents before restoring. `stacked` displays vertical splits on a
narrow screen while preserving the saved directions.

Drag into the center of the source pane to detach, or choose **Float tab** or
**Float pane**. Floating panes live inside the workspace. Drag empty space in the
title bar to move a window, just outside the lower-right corner to resize,
and the six-dot handle to dock. Keyboard users can focus the title bar or
resize control and press the arrow keys. The pane menu also supports docking.
`detachable` defaults to off while `stacked` is set. Existing floating
panes stay accessible in either mode.

Actions `float` and `floatPane` accept optional `bounds` with `x`, `y`, `width`
and `height` in percent. Update the placement with the `bounds` action and use
`movePane` with a tiled destination to dock. Split edges refer to tiled panes.
When the last tiled tab closes or floats, the canvas shows the host background.
The empty root stays in `dockPanes(layout)` as a drop target without a visible
strip. Drop a tab or a whole pane anywhere on the exposed canvas to dock it.
The pane menu also offers **Dock pane** and, for a group, **Dock tab**.
The optional `empty` content appears only when all tabs have closed.

`controls` adds buttons to each strip and `actions` extends its menu.
`dirty` marks unsaved changes. `closable={false}` on tab metadata hides
the close control. With `onCloseRequest`, dispatch the close after confirming
any unsaved changes. Without the callback the layout closes tabs directly.
Use `Splitter flush` for an inspector inside a document. An icon-only
`MenuButton` keeps its `label` as the accessible name. Group related actions
in a menu with `separatorBefore` on the first item of each new group.
`StatusDot` accepts
a named state, optional visible text with `showLabel`, and a motion-aware
`pulse` for pending work.

### Motion

The shared stylesheet animates feedback and short transitions when the system
allows motion. With reduced motion enabled, controls immediately show the new
state and loading indicators stay still. Dragging, resizing, typing and scrolling
always follow direct input.

Keep overlays mounted and use `open` or `defaultOpen` for entry and exit.
Closing makes the content inert immediately. A quick reopen cancels pending
cleanup. Carousel slides share a grid cell so that the tallest slide reserves
space for the controls. Use `dir="rtl"` on the containing region to mirror
horizontal motion.

### Integration boundaries

- Date and time controls exchange ISO-style strings. Ranges use a pair of
  strings. DateTimePicker keeps the wall time in the named zone and leaves
  conversion and DST ambiguity to the application. Timestamp formats an
  instant in UTC by default.
- DataGrid and Virtualizer follow the shared row height for their density.
  Set `rowHeight` to override either preset. Virtualizer also accepts
  `getRowHeight(index, rowHeight)` for mixed heights. The second argument
  follows density or an explicit `rowHeight`. Return `2 * rowHeight` for
  a two-line record. DataGrid passes edits to
  `onEdit`. Update the source rows there to commit changes.
- Markdown renders GFM tokens as JSX, shows HTML as text and maps remote
  images to their alt text. It allows relative, HTTP, HTTPS and mailto links.
  Trusted overrides control link, heading and code rendering. RichTextEditor
  delegates document handling, input and cleanup to the supplied adapter.
- ChatComposer accepts a promise from `onSend`. Reject it to retain the draft.
  FileUpload returns selected files to the app. ChatToolCalls presents actions
  and statuses. Applications own transport, cancellation, redaction and access
  decisions. Only pass trusted JSX to slots.
- Chart accepts an optional custom renderer and keeps a text alternative.
  SignaturePad exposes strokes and optional PNG output. QRCode encodes locally.
- Pass image dimensions to Image, ImageCropper and each item in ImageViewer
  to reserve the aspect ratio during loading. Image places its placeholder in
  the same space. ImageCropper returns source-pixel bounds even when the
  displayed image is resized.

### Shared exports and existing controls

| Export | Description |
| --- | --- |
| `CopyButton` / `CopyButtonProps` / `CopyButtonState` / `CopyButtonMessages` | Copy text with progress, success, and error feedback |
| `Tooltip` / `TooltipProps` / `TooltipTriggerProps` | Hover and focus descriptions with automatic positioning |
| `CodeBlock` / `CodeBlockProps` / `CodeBlockLanguage` | Source code with Shiki syntax highlighting |
| `ButtonGroup` / `ButtonGroupProps` | Joined related actions, horizontal or vertical |
| `Button` / `ButtonProps` | Native button component and its props |
| `root` | Tokens, typography, and scoped reset |
| `unroot` | Exit the root scope and clear inherited defaults |
| `glass` | Translucent surface with blur, border, and shadow |
| `colors` | Open Color palette |
| `typography` | Default font stack, size, weight, and line height |
| `vars` | Typed CSS variables for theme overrides |
| `focusRing` | Keyboard focus outline |
| `JSX` | JSX types from `@solidjs/web` |

The iu `Portal` carries theme variables, font and direction to its mount.
For third-party portals, apply `root` to the destination.
Use `glass` inside a root for the default monochrome surface with a subtle blue tint.
Customize it through `vars.color` and `vars.glass`.
Theme and button colors use Open Color: gray/blue, orange for warning, and red for danger.
Set `data-theme="dark"` on a root for the dark theme (`light` by default).

## Button

Pass `href` to render a native link with the same button styles. Link props and
refs follow the anchor element. Without `href`, props and refs follow the button element.

```tsx
<Button href="/docs" variant="primary">Read the docs</Button>
```

```tsx
<Button variant="primary" loading={saving()} onClick={save}>Save</Button>
<Button padding="fit">Cancel</Button>
<Button padding="custom" style={{ padding: '1em 2em' }}>Custom padding</Button>
<Button variant="warning">Proceed with caution</Button>
<Button variant="danger">Delete</Button>
<Button variant="primary" color={colors.violet[6]}>Custom</Button>
<Button variant="ghost" disabled>Unavailable</Button>
```

- `variant`: `primary`, `secondary` (default), `ghost`, `warning`, or `danger`
- `color`: Any CSS color, including Open Color values and CSS variables. Overrides the variant's tint while keeping filled surfaces distinct in either theme.
- `padding`: `fit`, `normal` (default), or `custom`
- Buttons inherit the surrounding font size.
- `fit` has a `1.5em` minimum height, fits a `1.5` line height and aligns with surrounding text.
- `normal` follows the [density](#density) of the surrounding controls.
- `custom` leaves minimum height and padding to your `class` or `style`.
- Native button attributes, events, `ref`, `class`, and `style` are forwarded.
- Defaults to `type="button"`. Set `type="submit"` for form submission.
- On a native button, `loading` disables activation and sets `aria-busy`.
  The label keeps its accessible name and dimensions under the spinner.
  Give icon-only actions an accessible name such as `aria-label="Close"`.

Use inside `root` and import `iu/styles.css` once.

## ButtonGroup

```tsx
import { Button, ButtonGroup } from 'iu';

<ButtonGroup aria-label="History">
  <Button>Undo</Button>
  <Button>Redo</Button>
</ButtonGroup>
```

- `orientation`: `horizontal` (default) or `vertical`. Horizontal layout follows `dir` for RTL.
- Joins direct `Button` children. Set variant, padding, color, and disabled on each button.
- Uses `role="group"`; provide `aria-label` or `aria-labelledby` to name the related actions.
- Each button keeps native Tab, Enter, and Space behavior. No selection state or arrow-key navigation.
- Native div attributes, events, `ref`, `class`, and `style` are forwarded.

## Code

Use `Code` for short commands, identifiers, and other inline code. It renders a
native `code` element and inherits the surrounding font size and line height.

```tsx
<Text>Run <Code>pnpm dev</Code> to start the development server.</Text>
```

## CodeBlock

```tsx
import { CodeBlock } from 'iu';

<CodeBlock code={'const answer = 42;'} language="typescript" />
<CodeBlock code={'pnpm install'} language="shellscript" />
<CodeBlock code={'Plain text'} language="text" theme="dark" />
```

- `code`: Required source string. HTML and JSX are displayed as text.
- `copyable`: Show a CopyButton inside the block to copy the original source. Defaults to false.
- `language`: `tsx` (default), `javascript`, `typescript`, `json`, `css`, `html`, `shellscript`, or `text`.
- `padding`: `fit`, `normal` (default), or `custom`. Fit uses a `1.5em` minimum height for inline use. Normal matches a Button in the same [density](#density). Custom leaves padding and minimum height to your class or style.
- `theme`: `auto` (default), `light`, or `dark`. Auto follows the inherited CSS color scheme, including iu roots with `data-theme`.
- Uses Shiki with GitHub’s high-contrast light and dark themes and a JavaScript regex engine.
- Uses a monospace font while inheriting surrounding font size, weight, line height, and letter spacing.
- A single line matches the normal Button height at the same font size.
- Preserves indentation and line breaks. Long lines scroll horizontally.
- Uses native `pre` / `code` elements; focusable by default for keyboard scrolling.
- Native pre attributes, events, `ref`, `class`, and `style` are forwarded. Customize the accessible name with `aria-label`, or focusability with `tabindex`.
- Source remains left to right in RTL layouts. No editing or selection state is managed.
- Import `iu/styles.css` once. Can be used outside `root`; an enclosing root supplies theme and focus color overrides.
- Shiki initializes on first render. Unused CodeBlock code can be removed by bundlers; the Shiki dependency is external in the library build.

## Tooltip

```tsx
import { Button, Tooltip } from 'iu';

<Tooltip content="Save your changes" placement="top">
  {trigger => <Button {...trigger} onClick={save}>Save</Button>}
</Tooltip>
```

- `content`: Required plain text. Empty content suppresses display.
- `children`: A render function. Spread its trigger props onto one focusable element, preserving its ref, description, and handlers.
- `color`: Any CSS color, including Open Color values and CSS variables. Uses Button’s filled neutral tint approach in both themes; the arrow inherits the background and border colors.
- `placement`: `top` (default), `bottom`, `left`, `right`, with optional `-start` / `-end` alignment. Alignment follows RTL. The decorative arrow points toward the trigger and follows placement changes. Floating UI flips/shifts to fit the viewport and updates on scroll/resize.
- `delay` / `closeDelay`: Hover opening delay (500ms) and closing delay (100ms). Focus opens immediately. Pointer movement onto the tooltip keeps it visible.
- `disabled`: Suppresses display and removes the tooltip description reference; does not disable the trigger.
- `open`, `defaultOpen`, `onOpenChange`: Controlled or uncontrolled visibility, closed by default. Pair `open` with `onOpenChange` to handle dismissal requests.
- `describedBy`: Additional description IDs to retain on the trigger.
- `id`, `class`, `style`: Customize the tooltip surface. Default IDs survive SSR/hydration.
- Uses `role="tooltip"` and `aria-describedby`. Escape dismisses without moving focus. Keep an accessible name on the trigger, independently of the description.
- Use plain text, with no interactive content. Essential instructions should remain visible; native disabled buttons cannot receive keyboard focus.
- Requires the browser Popover API. The top layer avoids ancestor clipping and preserves inherited typography and theme without portaling outside the root.
- Import `iu/styles.css` once; use within `root` for iu typography and themes.

## CopyButton

```tsx
import { CopyButton } from 'iu';

<CopyButton text="pnpm install" variant="primary">Copy</CopyButton>
<CopyButton text={source} padding="fit">Copy source</CopyButton>
<CopyButton text={source} aria-label="Copy source" />
<CopyButton text={async () => await loadSource()}>
  {state => state === 'copied' ? 'Copied' : 'Copy'}
</CopyButton>
```

- `text`: A source string or a function returning a string / Promise of a string. The function runs only on activation, never during render, SSR, or hydration. Supports empty text. Resolver errors follow the same failure path as clipboard errors.
- Omit children for an icon-only button. Set `aria-label` to identify what is copied; the fallback accessible name is Copy.
- `resetAfter`: Feedback duration in milliseconds (2000). Zero retains feedback until the next action or a change to the text prop / resolver identity. Lazy resolvers are not evaluated to watch their underlying source.
- `tooltip` / `tooltipPlacement`: Built-in Tooltip shows idle action text and current feedback. Customize the idle text with `tooltip` (defaults to aria-label, string children, or Copy), or set it to `false` to disable. Placement defaults to top. Existing description IDs, refs, and trigger event handlers are preserved.
- `messages`: Override the live announcements for `copying`, `copied`, `error` (defaults: Copying, Copied, Copy failed). These are independent of visible children.
- `children`: Visible content for every state, with no default label or automatic replacement. A render function receives `idle`, `copying`, `copied`, or `error` for custom feedback content.
- `onCopy(text)` / `onCopyError(error)`: Successful/failed write callbacks. `onCopy` replaces the native copy event prop.
- All other Button props are forwarded. `onClick` runs first and can cancel copying with `preventDefault()`.
- Uses Material Symbols package data. No icon SVG paths are vendored.
- Pending writes block duplicate activation with `aria-busy` and `aria-disabled` while retaining focus. Native disabled buttons do not copy.
- A visually hidden status announces feedback. Icon-only buttons retain an accessible name. Timers and pending feedback are cleaned up on unmount.
- Requires Clipboard API support, a secure context (HTTPS/localhost), and browser permission. Writes only on activation, never reads clipboard contents. Failed writes display feedback and may be retried.
- Defaults to `type="button"`; uses Button's inherited typography, variants, color, padding, and focus styles. Import `iu/styles.css` and use within `root`.

## Heading, Paragraph, and Text

`Heading` defaults to `h2` and accepts `h1`–`h6`. `Text` defaults to `span`
and accepts `p`, `span`, and `div`. The `as` prop selects the HTML tag.
The `size` prop selects typography independently and defaults to `md`.
`Paragraph` renders a `p` and shares the Text size scale. Heading and
Paragraph include document margins. Text has zero margin. Prose applies the
same margins to native headings and paragraphs within its scope.

| Size | Heading | Text |
| --- | --- | --- |
| `xs` | 1rem | 0.75rem |
| `sm` | 1.25rem | 0.875rem |
| `md` | 1.5rem | 1rem |
| `lg` | 2rem | 1.125rem |
| `xl` | 2.5rem | 1.25rem |

```tsx
<Heading as="h1" size="xl">Settings</Heading>
<Paragraph>Choose how the app looks.</Paragraph>
<Text size="sm">Optional</Text>
```

## Prose

Use `Prose` within `root` to style native `h1`–`h6`, `p`, links, and buttons.
Heading presets use rem units, and native buttons share the default Button styles.
Prose renders a `div` by default. Use `as="article"` or `as="section"` to choose a semantic container.
The `unroot` class ends the Prose styling scope.

```tsx
<Prose as="section" aria-labelledby="profile-heading">
  <h2 id="profile-heading">Profile settings</h2>
  <p>Read the <a href="/guide">setup guide</a>.</p>
  <button type="button">Save</button>
</Prose>
```

## Build

Run from the repository root:

```sh
pnpm --filter iu build
pnpm --filter iu pack
```

Output: browser and server ESM builds, type declarations, and `dist/styles.css`.
Install the generated tarball in external projects.
