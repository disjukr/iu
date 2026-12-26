# Component TODO

All 128 families have implementations in [iu](packages/iu/src) and
examples in the [documentation catalog](apps/docs/src/catalog.ts). The
[complexity view](todo-by-complexity.md) tracks the same inventory. Checked
entries refer to the iu scope below. The original research dates were
2026-11-04 and 2026-11-08.

The [reference study](research/ui-references/README.md) from 2026-12-26
covers the original 137 public names. The [Rieul study](research/rieul/README.md)
adds DockLayout and StatusDot, bringing the catalog to 139. The [comparison guide](research/ui-references/guide.md)
links to examples and suggests what to check for each component.

## Implementation notes

- TextField uses Input. Typography includes Quote and Highlight. Clipboard
  uses CopyButton. AvatarGroup and ChatMessageMetadata ship with their families.
- Chart provides labeled bars and a render callback. RichTextEditor uses an
  application editor adapter. ImageCropper reports source coordinates.
- Markdown uses marked tokens with JSX rendering and QRCode uses uqr. Both
  packages are external ESM imports. No editor, chart or model runtime is bundled.
- DateTimePicker stores wall time. The application resolves daylight saving
  transitions and converts to instants. Timestamp defaults to UTC.
- See the [conversation lab](apps/lab/src/Conversation.tsx) and its
  [browser test](apps/lab/tests/conversation.test.mjs) for mock streaming,
  send failure, interruption, history and tool states.

## Original scope

Names are provisional PascalCase APIs, sorted globally A–Z without category
breaks. Each line links to official reference inventories. Descriptions state
the proposed iu scope, not a claim that every reference has identical behavior.
Equivalent names and simple variants are folded into one entry. Distinct
interaction patterns remain separate: Select/Combobox/Listbox,
Dialog/AlertDialog, and Table/DataTable/DataGrid are not interchangeable.

Prioritize rieul.app's settings, navigation, overlays, commands and collections
when choosing the first implementation batch. Charts, image editing, signatures
and tours should wait for concrete application needs. Reusable chat/AI presentation
and interaction patterns are included; product-specific agent orchestration,
model/network integration, editor engines, marketing animation and backend upload
logic remain outside this inventory. Rich text is an optional integration surface,
not a new editor engine; range selection is scoped within the matching date/time entry.
Layout and accessibility utilities are included where
they help compose components; low-level subparts are not separate tasks.

Keep Solid 2, TypeScript, ESM-only packaging and vanilla-extract. Reuse Open
Color and application-provided fonts. Specify owned-element styles explicitly
without imposing a global reset. For each future component, include keyboard
and screen-reader behavior, focus management, controlled/uncontrolled state
where relevant, RTL, disabled/error states, reset-CSS resistance, and consumer
build tests. Check Solid 2 compatibility before adopting any dependency: these
libraries are design references, not verified compatible dependencies.

## Checklist

- [x] **Accordion** — Expandable sections; includes DisclosureGroup. [R][R], [K][K], [A][A].
- [x] **Alert** — Inline status or warning; includes Banner. [K][K], [M][M], [S][S], [AX][AX].
- [x] **AlertDialog** — Confirmation requiring an explicit decision. [R][R], [K][K], [S][S].
- [x] **AppShell** — Application header, navigation and content layout. [M][M], [AX][AX].
- [x] **AspectRatio** — Content constrained to a ratio. [R][R], [M][M], [S][S], [AX][AX].
- [x] **Avatar** — User image with initials fallback; includes grouped avatars and overflow count. [R][R], [A][A], [M][M], [AX][AX].
- [x] **Badge** — Compact status or count. [K][K], [M][M], [S][S], [AX][AX].
- [x] **BottomNavigation** — Compact navigation among top-level destinations on small screens. [MU][MU].
- [x] **Breadcrumbs** — Hierarchical navigation trail. [K][K], [M][M], [S][S], [AX][AX].
- [x] **Button** — Actions, including icon-only, close and loading variants. [K][K], [M][M], [S][S], [AX][AX].
- [x] **ButtonGroup** — Related actions sharing a visual boundary. [S][S], [AX][AX].
- [x] **Calendar** — Date selection surface; includes range selection. [RA][RA], [S][S], [AX][AX].
- [x] **Card** — Grouped content surface; includes Paper and clickable/selectable variants with native action/selection semantics. [M][M], [S][S], [AX][AX].
- [x] **Carousel** — Navigable sequence of slides. [A][A], [S][S], [AX][AX].
- [x] **Cascader** — Selection through dependent hierarchical options. [M][M].
- [x] **Chart** — Optional visualization adapters; assess bundle cost first. [S][S].
- [x] **ChatComposer** — Message draft input with IME-safe submit/newline behavior, send/stop states, attachments and optional mention/command suggestions; compose Textarea, FileUpload and Mentions; transport and model selection remain app-owned. [AX][AX], [AXC][AXC].
- [x] **ChatLayout** — Conversation viewport and composer dock with transcript semantics, history loading, new-message affordance and streaming scroll-follow that preserves manual reading position; virtualization remains a separate integration. [AX][AX], [AXC][AXC].
- [x] **ChatMessage** — Participant message presentation with body slots, author/avatar, timestamp and delivery metadata, attachments and copy/retry/feedback actions; reuse Markdown, Citation and existing controls; includes ChatMessageMetadata. [AX][AX], [AXC][AXC].
- [x] **ChatSystemMessage** — In-transcript event/status notices and date/unread separators with wrapping and appropriate announcement behavior; distinct from participant messages and transient Toast. [AX][AX], [AXC][AXC].
- [x] **ChatToolCalls** — Expandable individual/grouped AI tool-call presentation with pending/running/success/error/cancelled states, input/output slots and optional approval/retry/cancel controls; execution, authorization and sensitive-data filtering remain app-owned. [AX][AX], [AXC][AXC].
- [x] **Checkbox** — Boolean and indeterminate input, including groups. [R][R], [K][K], [RA][RA], [AX][AX].
- [x] **Citation** — Source-reference link/marker with an optional accessible detail preview; compose Link and Popover rather than a chat-only block. [AX][AX].
- [x] **Clipboard** — Copy action and success/failure feedback; includes CopyButton. [A][A], [M][M].
- [x] **Code** — Inline Code and syntax-highlighted CodeBlock. [M][M], [S][S], [AX][AX].
- [x] **Collapsible** — Single disclosure; includes Collapse and Disclosure. [R][R], [K][K], [RA][RA], [AX][AX].
- [x] **ColorArea** — Two-dimensional color adjustment. [K][K], [RA][RA].
- [x] **ColorField** — Editable color value and channel fields. [K][K], [RA][RA].
- [x] **ColorPicker** — Composed color selection, including swatch selection. [A][A], [M][M], [RA][RA].
- [x] **ColorSlider** — Color channel adjustment, including hue and alpha. [K][K], [M][M], [RA][RA].
- [x] **ColorSwatch** — Color sample with accessible labeling. [K][K], [M][M], [RA][RA].
- [x] **ColorWheel** — Hue selection on a wheel. [K][K], [RA][RA].
- [x] **Combobox** — Editable suggestions; includes Autocomplete, Typeahead and multi-selection. [K][K], [A][A], [RA][RA], [AX][AX].
- [x] **CommandPalette** — Searchable commands and keyboard actions. [S][S], [AX][AX].
- [x] **ContextMenu** — Pointer- or keyboard-invoked contextual actions. [R][R], [K][K], [S][S].
- [x] **DataGrid** — Cell navigation/editing, column resizing and virtualized data; beyond a sortable DataTable. [MXG][MXG].
- [x] **DataList** — Label/value details; includes MetadataList. [M][M], [AX][AX].
- [x] **DataTable** — Sorting, filtering and selection built on Table; includes a contextual selection toolbar. [S][S], [AX][AX].
- [x] **DateField** — Segmented date input and paired range fields; includes DateInput. [A][A], [RA][RA], [MXP][MXP], [AX][AX].
- [x] **DatePicker** — Date/calendar selection including ranges and month/year granularity. [RA][RA], [MXP][MXP], [AD][AD].
- [x] **DateTimePicker** — Combined date/time input and overlay, including ranges and timezone policy. [MXP][MXP], [AX][AX].
- [x] **Dialog** — Modal/non-modal dialog; includes Modal. [R][R], [K][K], [A][A], [AX][AX].
- [x] **DockLayout** — Move tabs and whole panes, float and dock groups, split recursively, resize and restore layouts. [Rieul](research/rieul/README.md).
- [x] **Drawer** — Edge-attached panel; includes Sheet and bottom sheet. [A][A], [M][M], [S][S], [AX][AX].
- [x] **Editable** — Inline text editing with commit/cancel. [A][A].
- [x] **EmptyState** — Empty results and recovery action; includes Empty. [M][M], [S][S], [AX][AX].
- [x] **Field** — Label, description and validation message composition. [A][A], [S][S], [AX][AX].
- [x] **Fieldset** — Semantically grouped related fields. [A][A], [M][M].
- [x] **FileUpload** — Picker/drop zone with file list, validation and progress/cancel UI; transport remains app-owned. [A][A], [RA][RA], [ADU][ADU], [AX][AX].
- [x] **FloatingPanel** — Movable/resizable desktop panel; includes FloatingWindow. [A][A], [M][M].
- [x] **FocusTrap** — Focus containment and restoration utility. [A][A], [M][M].
- [x] **Form** — Native submission and validation coordination. [R][R], [RA][RA].
- [x] **Grid** — Responsive columns, including SimpleGrid. [M][M], [AX][AX].
- [x] **GridList** — Interactive item collection with grid keyboard navigation. [RA][RA].
- [x] **HoverCard** — Supplementary preview; includes PreviewTrigger. [R][R], [K][K], [RA][RA], [AX][AX].
- [x] **Image** — Inline image with alt text, loading and failure presentation; includes Thumbnail; previews use ImageViewer. [K][K], [ADI][ADI], [AX][AX].
- [x] **ImageCropper** — Image crop selection; evaluate only when needed. [A][A].
- [x] **ImageViewer** — Modal image/gallery preview with zoom, pan and navigation; includes Lightbox. [ADI][ADI], [AX][AX].
- [x] **Indicator** — Small status marker, standalone or attached to another element; includes StatusDot. [M][M], [AX][AX].
- [x] **InputGroup** — Leading/trailing text, icons or actions around inputs. [S][S].
- [x] **KeyboardKey** — Shortcut key presentation; includes Kbd. [M][M], [S][S], [AX][AX].
- [x] **Link** — Accessible navigation; includes Anchor and NavLink. [K][K], [M][M], [RA][RA], [AX][AX].
- [x] **List** — Static ordered/unordered content. [M][M], [AX][AX].
- [x] **Listbox** — Visible selectable options, including multiple selection. [A][A], [RA][RA].
- [x] **LoadingOverlay** — Loading state over an existing region. [M][M].
- [x] **Markdown** — Optional read-only Markdown renderer with component overrides; define safe URL/HTML handling, parser compatibility and bundle limits separately from RichTextEditor. [AXB][AXB].
- [x] **MaskedField** — Formatted text entry; includes MaskInput. [M][M].
- [x] **Masonry** — Variable-height items arranged in columns; distinct from aligned Grid. [MU][MU], [AD][AD].
- [x] **Mentions** — Text entry with triggered entity suggestions and insertion. [AD][AD].
- [x] **MenuButton** — Triggered action menu; includes DropdownMenu, Menu and MoreMenu. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Menubar** — Persistent application menu bar. [R][R], [K][K], [M][M].
- [x] **Meter** — Bounded measurement, distinct from task progress. [K][K], [RA][RA].
- [x] **NavigationMenu** — Site/section navigation with expandable groups; includes TopNav and mega menus. [R][R], [K][K], [A][A], [AX][AX].
- [x] **NumberField** — Numeric entry with optional stepping; includes NumberInput. [K][K], [A][A], [RA][RA], [AX][AX].
- [x] **OverflowList** — Collapse excess items into an overflow affordance. [M][M], [AX][AX].
- [x] **Pagination** — Navigation through result pages. [K][K], [A][A], [M][M], [AX][AX].
- [x] **PasswordField** — Password entry with visibility toggle. [R][R], [A][A], [M][M].
- [x] **PinInput** — Segmented PIN/OTP entry; includes InputOTP. [R][R], [A][A], [M][M].
- [x] **Popover** — Anchored interactive overlay; includes focusable InfoTip help, distinct from a non-interactive Tooltip. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Portal** — Render outside the current DOM subtree; preserve theme context. [R][R], [M][M].
- [x] **PowerSearch** — Structured filter builder with field/operator/value tokens, suggestions and editing; app owns query execution; distinct from SearchField and CommandPalette. [AXC][AXC].
- [x] **Progress** — Determinate/indeterminate progress, linear and circular. [R][R], [A][A], [M][M], [AX][AX].
- [x] **QRCode** — Pairing/share code display; optional encoding dependency. [A][A].
- [x] **RadioGroup** — Native single choice from a visible set, with Radio and optional labels. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Rating** — Rating input/display; includes RatingGroup. [K][K], [A][A], [M][M].
- [x] **Result** — Page-level success/error outcome with recovery actions, distinct from empty data. [AD][AD].
- [x] **RichTextEditor** — Optional editor adapter and formatting toolbar; assess Solid 2, IME, document safety and bundle cost. [MRT][MRT], [AXR][AXR].
- [x] **ScrollArea** — Scrollable region and scrollbar presentation. [R][R], [K][K], [A][A], [AX][AX].
- [x] **SearchField** — Search input with clear and submission behavior. [K][K], [RA][RA].
- [x] **SegmentedControl** — Compact single-choice control; includes SegmentGroup. [K][K], [A][A], [M][M], [AX][AX].
- [x] **Select** — Non-editable option picker with single/multiple selection; includes Selector and MultiSelector; retain a native-select variant. [R][R], [K][K], [M][M], [AX][AX].
- [x] **Separator** — Visual/semantic division; includes Divider. [R][R], [K][K], [M][M], [AX][AX].
- [x] **Sidebar** — Collapsible application navigation panel; includes SideNav. [S][S], [AX][AX].
- [x] **SignaturePad** — Pointer signature capture; optional specialist component. [A][A].
- [x] **Skeleton** — Content-shaped loading placeholders. [K][K], [M][M], [S][S], [AX][AX].
- [x] **Slider** — Scalar/range adjustment; include angle variant if needed. [R][R], [A][A], [M][M], [AX][AX].
- [x] **SpeedDial** — Expandable group of floating actions; simple floating buttons remain Button variants. [MU][MU].
- [x] **Spinner** — Indeterminate activity indicator; includes Loader. [M][M], [S][S], [AX][AX].
- [x] **Splitter** — Resizable panels; includes Resizable and ResizeHandle. [A][A], [M][M], [S][S], [AX][AX].
- [x] **Stack** — Row/column layout with spacing; includes Flex and Group. [M][M], [AX][AX].
- [x] **Statistic** — Labeled metric with units and optional trend; includes countdown presentation. [AD][AD].
- [x] **StatusDot** — Named connection or activity state with optional visible text and pulse. [Rieul](research/rieul/README.md).
- [x] **Stepper** — Multi-step workflow status/navigation; includes Steps. [A][A], [M][M], [AX][AX].
- [x] **Switch** — Immediate on/off setting. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Table** — Semantic tabular display, foundation for DataTable. [M][M], [RA][RA], [S][S], [AX][AX].
- [x] **TableOfContents** — Navigation derived from document headings; includes Outline. [A][A], [M][M], [AX][AX].
- [x] **Tabs** — Switch between associated content panels. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Tag** — Removable/selectable tokens; includes Chip, Pill, Token and TagGroup. [M][M], [RA][RA], [AX][AX].
- [x] **TagsInput** — Editable token collection; includes TokenField and Tokenizer. [A][A], [M][M], [RA][RA], [AX][AX].
- [x] **TextField** — Single-line text input; includes Input and TextInput. [K][K], [M][M], [RA][RA], [AX][AX].
- [x] **Textarea** — Multiline text input and optional auto-resize. [M][M], [S][S], [AX][AX].
- [x] **TimeField** — Segmented time input, including paired range fields and locale-aware validation. [K][K], [RA][RA], [MXP][MXP], [AX][AX].
- [x] **TimePicker** — Time input with clock/list selection overlay, including time ranges; composes TimeField. [MXP][MXP], [AD][AD].
- [x] **Timeline** — Chronological event presentation. [M][M].
- [x] **Timer** — Elapsed-duration/stopwatch presentation with cleanup, background-tab accuracy and quiet screen-reader updates; distinct from calendar time and countdown metrics. [AXT][AXT].
- [x] **Timestamp** — Localized absolute/relative time display with explicit timezone policy, accessible full dates and hydration-safe updates. [AXC][AXC].
- [x] **Toast** — Transient notifications and live announcements. [R][R], [K][K], [A][A], [AX][AX].
- [x] **ToggleButton** — Pressed/unpressed action; includes Toggle. [R][R], [K][K], [RA][RA], [AX][AX].
- [x] **ToggleGroup** — Related toggle actions with single/multiple selection. [R][R], [K][K], [RA][RA], [AX][AX].
- [x] **Toolbar** — Grouped actions with keyboard navigation. [R][R], [M][M], [RA][RA], [AX][AX].
- [x] **Tooltip** — Non-interactive supplementary label/help. [R][R], [K][K], [A][A], [AX][AX].
- [x] **Tour** — Optional guided feature walkthrough. [A][A], [M][M].
- [x] **TransferList** — Move selected options between available/chosen lists; includes Transfer. [MU][MU], [AD][AD].
- [x] **TreeSelect** — Searchable hierarchical picker in a popup, including multiple/checkable selection. [ADT][ADT].
- [x] **TreeView** — Visible hierarchical navigation/selection; includes Tree, TreeList and NavigationTree, not TreeSelect. [A][A], [M][M], [RA][RA], [AX][AX].
- [x] **Typography** — Heading, Paragraph, Text, Prose, Quote and Highlight. [M][M], [S][S], [AX][AX].
- [x] **Virtualizer** — Window large collections; compose with lists/tables/trees. [RA][RA].
- [x] **VisuallyHidden** — Screen-reader-only content utility. [R][R], [M][M], [AX][AX].

## Official sources

The linked documentation inventories were inspected directly. References cover
both accessible behavior primitives and styled component libraries; names above
are normalized rather than copied wholesale.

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

- [Ant Design][AD]: enterprise inputs, selection and data display; [image preview][ADI], [tree selection][ADT] and [upload UI][ADU].
- [Astryx][AX]: additional application patterns; [release notes][AXB],
  [change log][AXC], [Timer][AXT] and [RichTextEditor][AXR] inform the new scopes.
- [Ark UI][A]: cross-framework interaction primitives (component index in sidebar).
- [Kobalte][K]: Solid-oriented accessible primitives.
- [Mantine][M]: styled controls, layout and application utilities.
- [Material UI][MU] and MUI X: [editable data grids][MXG] and [date/time/range inputs][MXP].
- [Mantine RichTextEditor][MRT]: optional editor integration scope.
- [Radix Primitives][R]: overlay, selection and focus patterns.
- [React Aria][RA]: collection, input, internationalization and accessibility patterns.
- [shadcn/ui][S]: composed application controls and presentation patterns.

## Astryx reconciliation (2026-11-08)

Astryx's [catalog][AX] is a design reference, not a dependency migration: it
uses React 19+ and StyleX, while iu stays on Solid 2 and vanilla-extract.
The additions above are proposed iu scopes, not promised Astryx API parity.

- Add Citation, Markdown, PowerSearch, Timer and Timestamp as distinct patterns.
- Fold equivalent names and variants into existing entries, including grouped
  avatars, interactive cards, navigation, tokens and table-selection actions.
- Keep FormLayout, Section and Layout as compositions of Form/Fieldset,
  Typography, Grid and Stack. Icon remains the existing shared adapter, not a
  separate icon library task; preserve the Material Symbols guidance.
- Treat ComplexSelector as a composition of Select/Combobox and custom option
  content, pending a concrete use case rather than another overlapping API.
  Overlay infrastructure belongs with Portal, FocusTrap and the overlay family.
- Include reusable chat patterns following the expanded scope below; keep
  deprecated BottomSheetSwitcher and implementation subparts out of the inventory.
  Do not import the advertised component count.

The catalog and linked release/reference pages were inspected. Several detailed
component pages returned only a heading or were unavailable to the reader, so
this update does not claim a full API or accessibility audit of Astryx.

## Chat and AI interaction scope (2026-11-08)

The follow-up expands the inventory to include reusable chat UI, using Astryx's
[chat catalog][AX] and [change log][AXC] as references. These are proposed iu
contracts, not an Astryx port or a commitment to every advertised API.

- Keep five component families: ChatComposer, ChatLayout, ChatMessage,
  ChatSystemMessage and ChatToolCalls. Fold message metadata, send/stop buttons,
  typing indicators and scroll controls into their owning family instead of
  tracking every slot as a separate component.
- Reuse Avatar, Timestamp, Markdown, Code, Citation, FileUpload and existing
  action/disclosure primitives. Suggested prompts can start as ButtonGroup
  compositions; rich-text and speech/dictation engines are not required for the
  first composer. Long-history virtualization is optional and must be evaluated
  with Virtualizer rather than silently included in ChatLayout's estimate.
- Keep controlled transcript/draft/tool state and application callbacks explicit.
  UI does not execute tools or grant permissions. Applications own persistence,
  streaming protocols, model providers, tool approval policy and redaction of
  private arguments/results. Render supplied content through safe text/Markdown
  boundaries; never execute code or HTML received from a model or tool.

Before stabilizing APIs, use `apps/lab` for a deterministic mock conversation:

- Exercise empty, loading, populated and failed conversations; preserve a draft
  through send failure, reject duplicate sends, and test stop/retry with stale
  stream events so cancelled work cannot update a newer response.
- Test multiline input and Korean IME composition, keyboard-only attachments
  and suggestions, and mobile viewport/composer resizing.
- Stream text while following the bottom and while reading older messages;
  prepend history without jumping, resume via a visible control, and keep hidden
  controls and collapsed details out of the tab order.
- Show grouped parallel tool calls, an approval request, rejected/cancelled and
  failed calls, and large outputs. Verify focus after expansion/collapse and
  announce meaningful status changes without reading every streamed token.
- Cover long code/Markdown, citations, attachment failure, RTL, reduced motion,
  narrow layouts and reset-CSS consumers. Move stable examples into `apps/docs`
  and automated consumer tests; lab demos alone do not complete checklist items.
