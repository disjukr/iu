# Component TODO by implementation complexity

A second view of all 128 candidates in [todo.md](todo.md), assessed on
2026-11-04 and updated on 2026-12-26. The alphabetical inventory remains the source for component scope
and research references. Keep names, scope and checkbox status synchronized
when either checklist changes.

These tiers are estimates of implementation complexity for the documented
scope: accessibility and keyboard behavior, state coordination, layout and
measurement, browser/platform differences, and dependency integration. They are
not implementation priorities, delivery phases, time estimates or a committed
schedule. Tiers run from lower to higher complexity; names within each tier are
alphabetical and do not imply an effort ranking among peers.

The estimate covers the full listed scope, including variants and ranges, not
just a happy-path demo. It assumes Solid 2, TypeScript, ESM-only packaging,
vanilla-extract and the existing tokens/styles. Reusing a proven primitive can
reduce effort, but its Solid 2 compatibility, accessibility and integration
still need verification. Dependencies between items can cross tiers: tier order
is not a build order. For example, Dialog can reuse FocusTrap, and ColorPicker
can reuse ColorArea/ColorSlider. A native-only Select would be simpler than the
custom picker covered here; a native scroller would be simpler than ScrollArea.
RichTextEditor estimates an adapter, not building an editor engine from scratch.

Low complexity never waives accessibility, reset-CSS resistance, documentation
or tests. Reassess tiers when API scope, browser support or dependency choices
change; the estimates below are iu planning judgments, not claims from the
reference libraries.

Astryx reconciliation adds Timer to tier 2, Citation and Timestamp to tier 3,
and Markdown and PowerSearch to tier 5. Card moves to tier 3 for interactive
variants, and Avatar moves to tier 3 for group overflow. These are iu estimates;
adding a reference alone does not mark an implementation complete.

The chat follow-up adds ChatSystemMessage to tier 2, ChatMessage to tier 3,
ChatLayout and ChatToolCalls to tier 4, and ChatComposer to tier 5. Composer
complexity includes IME, attachments and triggered suggestions; layout includes
streaming scroll coordination but not virtualization. Tool-call UI estimates
state presentation and accessible disclosures, not an execution/agent engine.
See [the chat scope and lab scenarios](todo.md#chat-and-ai-interaction-scope-2026-11-08).

## 1 — Low: presentation and native semantics

Mostly semantic markup and explicit styles, with little persistent state. Still requires accessible names, contrast, responsive behavior and reset-CSS checks.

26 candidates.

- [x] **AspectRatio** — Content constrained to a ratio. [R][R], [M][M], [S][S], [AX][AX].
- [x] **Badge** — Compact status or count. [K][K], [M][M], [S][S], [AX][AX].
- [x] **Breadcrumbs** — Hierarchical navigation trail. [K][K], [M][M], [S][S], [AX][AX].
- [x] **ButtonGroup** — Related actions sharing a visual boundary. [S][S], [AX][AX].
- [x] **Code** — Inline Code and syntax-highlighted CodeBlock. [M][M], [S][S], [AX][AX].
- [x] **ColorSwatch** — Color sample with accessible labeling. [K][K], [M][M], [RA][RA].
- [x] **DataList** — Label/value details; includes MetadataList. [M][M], [AX][AX].
- [x] **EmptyState** — Empty results and recovery action; includes Empty. [M][M], [S][S], [AX][AX].
- [x] **Fieldset** — Semantically grouped related fields. [A][A], [M][M].
- [x] **Grid** — Responsive columns, including SimpleGrid. [M][M], [AX][AX].
- [x] **Indicator** — Small status marker, standalone or attached to another element; includes StatusDot. [M][M], [AX][AX].
- [x] **InputGroup** — Leading/trailing text, icons or actions around inputs. [S][S].
- [x] **KeyboardKey** — Shortcut key presentation; includes Kbd. [M][M], [S][S], [AX][AX].
- [x] **Link** — Accessible navigation; includes Anchor and NavLink. [K][K], [M][M], [RA][RA], [AX][AX].
- [x] **List** — Static ordered/unordered content. [M][M], [AX][AX].
- [x] **Meter** — Bounded measurement, distinct from task progress. [K][K], [RA][RA].
- [x] **Result** — Page-level success/error outcome with recovery actions, distinct from empty data. [AD][AD].
- [x] **Separator** — Visual/semantic division; includes Divider. [R][R], [K][K], [M][M], [AX][AX].
- [x] **Skeleton** — Content-shaped loading placeholders. [K][K], [M][M], [S][S], [AX][AX].
- [x] **Spinner** — Indeterminate activity indicator; includes Loader. [M][M], [S][S], [AX][AX].
- [x] **Stack** — Row/column layout with spacing; includes Flex and Group. [M][M], [AX][AX].
- [x] **StatusDot** — Named connection or activity state with optional visible text and pulse. [Rieul](research/rieul/README.md).
- [x] **Table** — Semantic tabular display, foundation for DataTable. [M][M], [RA][RA], [S][S], [AX][AX].
- [x] **Timeline** — Chronological event presentation. [M][M].
- [x] **Typography** — Heading, Paragraph, Text, Prose, Quote and Highlight. [M][M], [S][S], [AX][AX].
- [x] **VisuallyHidden** — Screen-reader-only content utility. [R][R], [M][M], [AX][AX].

## 2 — Moderate: bounded state and native controls

Small state machines or native inputs, labels and validation associations. Loading, media failure, platform APIs or measurement add tests without a large composite interaction model.

23 candidates.

- [x] **Alert** — Inline status or warning; includes Banner. [K][K], [M][M], [S][S], [AX][AX].
- [x] **BottomNavigation** — Compact navigation among top-level destinations on small screens. [MU][MU].
- [x] **Button** — Actions, including icon-only, close and loading variants. [K][K], [M][M], [S][S], [AX][AX].
- [x] **ChatSystemMessage** — In-transcript event/status notices and date/unread separators with wrapping and appropriate announcement behavior; distinct from participant messages and transient Toast. [AX][AX], [AXC][AXC].
- [x] **Checkbox** — Boolean and indeterminate input, including groups. [R][R], [K][K], [RA][RA], [AX][AX].
- [x] **Clipboard** — Copy action and success/failure feedback; includes CopyButton. [A][A], [M][M].
- [x] **Collapsible** — Single disclosure; includes Collapse and Disclosure. [R][R], [K][K], [RA][RA], [AX][AX].
- [x] **Editable** — Inline text editing with commit/cancel. [A][A].
- [x] **Field** — Label, description and validation message composition. [A][A], [S][S], [AX][AX].
- [x] **Image** — Inline image with alt text, loading and failure presentation; includes Thumbnail; previews use ImageViewer. [K][K], [ADI][ADI], [AX][AX].
- [x] **LoadingOverlay** — Loading state over an existing region. [M][M].
- [x] **Pagination** — Navigation through result pages. [K][K], [A][A], [M][M], [AX][AX].
- [x] **PasswordField** — Password entry with visibility toggle. [R][R], [A][A], [M][M].
- [x] **Portal** — Render outside the current DOM subtree; preserve theme context. [R][R], [M][M].
- [x] **Progress** — Determinate/indeterminate progress, linear and circular. [R][R], [A][A], [M][M], [AX][AX].
- [x] **QRCode** — Pairing/share code display; optional encoding dependency. [A][A].
- [x] **SearchField** — Search input with clear and submission behavior. [K][K], [RA][RA].
- [x] **Statistic** — Labeled metric with units and optional trend; includes countdown presentation. [AD][AD].
- [x] **Switch** — Immediate on/off setting. [R][R], [K][K], [A][A], [AX][AX].
- [x] **TextField** — Single-line text input; includes Input and TextInput. [K][K], [M][M], [RA][RA], [AX][AX].
- [x] **Textarea** — Multiline text input and optional auto-resize. [M][M], [S][S], [AX][AX].
- [x] **Timer** — Elapsed-duration/stopwatch presentation with cleanup, background-tab accuracy and quiet screen-reader updates; distinct from calendar time and countdown metrics. [AXT][AXT].
- [x] **ToggleButton** — Pressed/unpressed action; includes Toggle. [R][R], [K][K], [RA][RA], [AX][AX].

## 3 — Substantial: composite interaction or adaptive layout

Coordinated focus/selection, keyboard navigation, pointer input, responsive measurement or multiple controlled parts. Assumes tested lower-level primitives can be reused.

28 candidates.

- [x] **Accordion** — Expandable sections; includes DisclosureGroup. [R][R], [K][K], [A][A].
- [x] **AppShell** — Application header, navigation and content layout. [M][M], [AX][AX].
- [x] **Avatar** — User image with initials fallback; includes grouped avatars and overflow count. [R][R], [A][A], [M][M], [AX][AX].
- [x] **Card** — Grouped content surface; includes Paper and clickable/selectable variants with native action/selection semantics. [M][M], [S][S], [AX][AX].
- [x] **ChatMessage** — Participant message presentation with body slots, author/avatar, timestamp and delivery metadata, attachments and copy/retry/feedback actions; reuse Markdown, Citation and existing controls; includes ChatMessageMetadata. [AX][AX], [AXC][AXC].
- [x] **Citation** — Source-reference link/marker with an optional accessible detail preview; compose Link and Popover rather than a chat-only block. [AX][AX].
- [x] **ColorField** — Editable color value and channel fields. [K][K], [RA][RA].
- [x] **ColorSlider** — Color channel adjustment, including hue and alpha. [K][K], [M][M], [RA][RA].
- [x] **Form** — Native submission and validation coordination. [R][R], [RA][RA].
- [x] **Masonry** — Variable-height items arranged in columns; distinct from aligned Grid. [MU][MU], [AD][AD].
- [x] **NumberField** — Numeric entry with optional stepping; includes NumberInput. [K][K], [A][A], [RA][RA], [AX][AX].
- [x] **OverflowList** — Collapse excess items into an overflow affordance. [M][M], [AX][AX].
- [x] **RadioGroup** — Native single choice from a visible set, with Radio and optional labels. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Rating** — Rating input/display; includes RatingGroup. [K][K], [A][A], [M][M].
- [x] **ScrollArea** — Scrollable region and scrollbar presentation. [R][R], [K][K], [A][A], [AX][AX].
- [x] **SegmentedControl** — Compact single-choice control; includes SegmentGroup. [K][K], [A][A], [M][M], [AX][AX].
- [x] **Sidebar** — Collapsible application navigation panel; includes SideNav. [S][S], [AX][AX].
- [x] **Slider** — Scalar/range adjustment; include angle variant if needed. [R][R], [A][A], [M][M], [AX][AX].
- [x] **SpeedDial** — Expandable group of floating actions; simple floating buttons remain Button variants. [MU][MU].
- [x] **Splitter** — Resizable panels; includes Resizable and ResizeHandle. [A][A], [M][M], [S][S], [AX][AX].
- [x] **Stepper** — Multi-step workflow status/navigation; includes Steps. [A][A], [M][M], [AX][AX].
- [x] **TableOfContents** — Navigation derived from document headings; includes Outline. [A][A], [M][M], [AX][AX].
- [x] **Tabs** — Switch between associated content panels. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Tag** — Removable/selectable tokens; includes Chip, Pill, Token and TagGroup. [M][M], [RA][RA], [AX][AX].
- [x] **Timestamp** — Localized absolute/relative time display with explicit timezone policy, accessible full dates and hydration-safe updates. [AXC][AXC].
- [x] **ToggleGroup** — Related toggle actions with single/multiple selection. [R][R], [K][K], [RA][RA], [AX][AX].
- [x] **Toolbar** — Grouped actions with keyboard navigation. [R][R], [M][M], [RA][RA], [AX][AX].
- [x] **Tooltip** — Non-interactive supplementary label/help. [R][R], [K][K], [A][A], [AX][AX].

## 4 — High: overlays, collections and platform edge cases

Nested focus/dismissal, asynchronous or multi-selection state, gestures, input-method behavior, positioning or browser differences interact. Composed UI still needs end-to-end behavior tests.

30 candidates.

- [x] **AlertDialog** — Confirmation requiring an explicit decision. [R][R], [K][K], [S][S].
- [x] **Carousel** — Navigable sequence of slides. [A][A], [S][S], [AX][AX].
- [x] **ChatLayout** — Conversation viewport and composer dock with transcript semantics, history loading, new-message affordance and streaming scroll-follow that preserves manual reading position; virtualization remains a separate integration. [AX][AX], [AXC][AXC].
- [x] **ChatToolCalls** — Expandable individual/grouped AI tool-call presentation with pending/running/success/error/cancelled states, input/output slots and optional approval/retry/cancel controls; execution, authorization and sensitive-data filtering remain app-owned. [AX][AX], [AXC][AXC].
- [x] **ColorArea** — Two-dimensional color adjustment. [K][K], [RA][RA].
- [x] **ColorWheel** — Hue selection on a wheel. [K][K], [RA][RA].
- [x] **CommandPalette** — Searchable commands and keyboard actions. [S][S], [AX][AX].
- [x] **ContextMenu** — Pointer- or keyboard-invoked contextual actions. [R][R], [K][K], [S][S].
- [x] **DataTable** — Sorting, filtering and selection built on Table; includes a contextual selection toolbar. [S][S], [AX][AX].
- [x] **Dialog** — Modal/non-modal dialog; includes Modal. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Drawer** — Edge-attached panel; includes Sheet and bottom sheet. [A][A], [M][M], [S][S], [AX][AX].
- [x] **FileUpload** — Picker/drop zone with file list, validation and progress/cancel UI; transport remains app-owned. [A][A], [RA][RA], [ADU][ADU], [AX][AX].
- [x] **FloatingPanel** — Movable/resizable desktop panel; includes FloatingWindow. [A][A], [M][M].
- [x] **FocusTrap** — Focus containment and restoration utility. [A][A], [M][M].
- [x] **GridList** — Interactive item collection with grid keyboard navigation. [RA][RA].
- [x] **HoverCard** — Supplementary preview; includes PreviewTrigger. [R][R], [K][K], [RA][RA], [AX][AX].
- [x] **ImageViewer** — Modal image/gallery preview with zoom, pan and navigation; includes Lightbox. [ADI][ADI], [AX][AX].
- [x] **Listbox** — Visible selectable options, including multiple selection. [A][A], [RA][RA].
- [x] **MaskedField** — Formatted text entry; includes MaskInput. [M][M].
- [x] **MenuButton** — Triggered action menu; includes DropdownMenu, Menu and MoreMenu. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Menubar** — Persistent application menu bar. [R][R], [K][K], [M][M].
- [x] **NavigationMenu** — Site/section navigation with expandable groups; includes TopNav and mega menus. [R][R], [K][K], [A][A], [AX][AX].
- [x] **PinInput** — Segmented PIN/OTP entry; includes InputOTP. [R][R], [A][A], [M][M].
- [x] **Popover** — Anchored interactive overlay; includes focusable InfoTip help, distinct from a non-interactive Tooltip. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Select** — Non-editable option picker with single/multiple selection; includes Selector and MultiSelector; retain a native-select variant. [R][R], [K][K], [M][M], [AX][AX].
- [x] **SignaturePad** — Pointer signature capture; optional specialist component. [A][A].
- [x] **TagsInput** — Editable token collection; includes TokenField and Tokenizer. [A][A], [M][M], [RA][RA], [AX][AX].
- [x] **Toast** — Transient notifications and live announcements. [R][R], [K][K], [A][A], [AX][AX].
- [x] **TransferList** — Move selected options between available/chosen lists; includes Transfer. [MU][MU], [AD][AD].
- [x] **TreeView** — Visible hierarchical navigation/selection; includes Tree, TreeList and NavigationTree, not TreeSelect. [A][A], [M][M], [RA][RA], [AX][AX].

## 5 — Very high: specialized models and integrations

Complex text/date/color models, hierarchical selection, virtualization, editing or external engines. Range inputs, localization/timezones, IME, accessibility and dependency compatibility can substantially change the effort.

21 candidates.

- [x] **Calendar** — Date selection surface; includes range selection. [RA][RA], [S][S], [AX][AX].
- [x] **Cascader** — Selection through dependent hierarchical options. [M][M].
- [x] **Chart** — Optional visualization adapters; assess bundle cost first. [S][S].
- [x] **ChatComposer** — Message draft input with IME-safe submit/newline behavior, send/stop states, attachments and optional mention/command suggestions; compose Textarea, FileUpload and Mentions; transport and model selection remain app-owned. [AX][AX], [AXC][AXC].
- [x] **ColorPicker** — Composed color selection, including swatch selection. [A][A], [M][M], [RA][RA].
- [x] **Combobox** — Editable suggestions; includes Autocomplete, Typeahead and multi-selection. [K][K], [A][A], [RA][RA], [AX][AX].
- [x] **DataGrid** — Cell navigation/editing, column resizing and virtualized data; beyond a sortable DataTable. [MXG][MXG].
- [x] **DateField** — Segmented date input and paired range fields; includes DateInput. [A][A], [RA][RA], [MXP][MXP], [AX][AX].
- [x] **DatePicker** — Date/calendar selection including ranges and month/year granularity. [RA][RA], [MXP][MXP], [AD][AD].
- [x] **DateTimePicker** — Combined date/time input and overlay, including ranges and timezone policy. [MXP][MXP], [AX][AX].
- [x] **DockLayout** — Move tabs and whole panes, float and dock groups, split recursively, resize and restore layouts. [Rieul](research/rieul/README.md).
- [x] **ImageCropper** — Image crop selection; evaluate only when needed. [A][A].
- [x] **Markdown** — Optional read-only Markdown renderer with component overrides; define safe URL/HTML handling, parser compatibility and bundle limits separately from RichTextEditor. [AXB][AXB].
- [x] **Mentions** — Text entry with triggered entity suggestions and insertion. [AD][AD].
- [x] **PowerSearch** — Structured filter builder with field/operator/value tokens, suggestions and editing; app owns query execution; distinct from SearchField and CommandPalette. [AXC][AXC].
- [x] **RichTextEditor** — Optional editor adapter and formatting toolbar; assess Solid 2, IME, document safety and bundle cost. [MRT][MRT], [AXR][AXR].
- [x] **TimeField** — Segmented time input, including paired range fields and locale-aware validation. [K][K], [RA][RA], [MXP][MXP], [AX][AX].
- [x] **TimePicker** — Time input with clock/list selection overlay, including time ranges; composes TimeField. [MXP][MXP], [AD][AD].
- [x] **Tour** — Optional guided feature walkthrough. [A][A], [M][M].
- [x] **TreeSelect** — Searchable hierarchical picker in a popup, including multiple/checkable selection. [ADT][ADT].
- [x] **Virtualizer** — Window large collections; compose with lists/tables/trees. [RA][RA].

## Source references

See [the research notes in todo.md](todo.md#official-sources). References below
are repeated so each checklist entry remains clickable in this view.

[AX]: https://astryx.atmeta.com/components
[AXB]: https://astryx.atmeta.com/blog/astryx-v0-7-0
[AXC]: https://astryx.atmeta.com/changelog
[AXT]: https://astryx.atmeta.com/components/Timer
[AXR]: https://astryx.atmeta.com/components/RichTextEditor

[R]: https://www.radix-ui.com/primitives/docs/overview/introduction
[K]: https://kobalte.dev/docs/core/overview/introduction
[A]: https://ark-ui.com/docs/components/accordion
[RA]: https://react-aria.adobe.com/getting-started
[M]: https://mantine.dev/core/package/
[S]: https://ui.shadcn.com/docs/components
[AD]: https://ant.design/components/overview/
[ADI]: https://ant.design/components/image/
[ADT]: https://ant.design/components/tree-select/
[ADU]: https://ant.design/components/upload/
[MU]: https://mui.com/material-ui/all-components/
[MXG]: https://mui.com/x/react-data-grid/
[MXP]: https://mui.com/x/react-date-pickers/
[MRT]: https://mantine.dev/x/tiptap/
