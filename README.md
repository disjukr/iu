# iu

UI component library and documentation site.

- [`packages/iu`](packages/iu): Library
- [`apps/docs`](apps/docs): Documentation and examples
- [`apps/lab`](apps/lab): Local experiments

The [UI reference study](research/ui-references/README.md) compares component
usage in public applications and design systems. Its [component guide](research/ui-references/guide.md)
includes examples and review scenarios for the 137 components in that study. The
[review checklist](research/ui-references/changes.md) links each revised example
to its source and describes what to try. These resources are in Korean.

The [Rieul study](research/rieul/README.md) maps eight tools and 42 starting
states to [an interactive example](apps/docs/src/rieul). Open **Rieul workspace**
in the docs or visit `/rieul.html#/studio` on the docs server. Try moving a
tab or a whole pane, floating it, and docking it again. The example uses local
sample data and keeps edits in memory. See the [DockLayout API](packages/iu/README.md#docked-workspaces)
for the split tree, keyboard controls and session ownership.

## Development

Requires Node.js 24+ and pnpm 12.16.1.

```sh
pnpm install
pnpm dev
```

Runs the documentation site and lab.
Use `pnpm dev:lab` for just the lab.
Edit `apps/lab/src/Experiment.tsx` to try out changes.
Development uses iu source directly; no library build is needed.
Style edits update live. Library TS/TSX edits reload the page, including after errors.
Production builds use the packaged library.

| Command | Description |
| --- | --- |
| `pnpm dev:lab` | Run the lab at localhost:5174 |
| `pnpm build` | Build all packages |
| `pnpm check` | Type-check all packages |
| `pnpm test` | Build and run all tests |
| `pnpm test:package` | Build and test the library without a browser |
| `pnpm preview` | Preview the built documentation site |
| `pnpm review` | Build offline HTML for the catalog and Rieul in `dist/review/` |
| `pnpm review:screens` | Also capture a searchable local gallery using Chromium |

Open `dist/review/rieul.html` directly to try the workspace offline.
Keep it next to `iu.html` for the embedded example and screen links in the catalog.
The optional `rieul-screens.html` contains 42 desktop and phone previews in
both color schemes. Open a preview to launch the corresponding workspace.

Install Chromium before running browser tests:

```sh
pnpm --filter iu exec playwright install chromium
```

Examples open with **Compact spacing** enabled. Toggle it off for normal
spacing. Your choice persists as you browse examples. After a build, run the design and
motion tests with normal spacing using
`IU_DENSITY=normal pnpm --filter @iu/docs test`.

Consumer tests require network access to install dependencies.

## Publishing iu

Configure [npm trusted publishing](https://docs.npmjs.com/trusted-publishers/)
once in the npm settings for `iu`. Select GitHub Actions, set the owner to
`disjukr`, repository to `iu`, and workflow filename to `publish.yml`.
Leave the environment blank and allow direct `npm publish`. No npm token is required.

Push a new version tag on the commit to release. For example, to publish
`iu@0.1.0` from the current commit, run `git tag v0.1.0` followed by
`git push origin v0.1.0`. Stable versions use the `latest` npm tag.
Prereleases such as `v0.1.0-rc.1` use `next`.

The [publish workflow](.github/workflows/publish.yml) sets the package version
from the tag and removes `private` only in the runner's checkout. It builds
and checks `packages/iu`, then publishes the archive installed by the consumer
test. The publish job alone can request an OIDC token.
