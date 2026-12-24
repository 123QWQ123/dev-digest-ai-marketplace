# Site specification

A static catalog on GitHub Pages for discovery: find a plugin or a component, read its documentation, see its dependencies
and copy the install command. Installation itself stays in the Claude Code CLI.

Out of scope: a backend, accounts, ratings, download counters, editing.

## Data

`npm run build:index` reads the repository and writes `site/public/`. The files are generated in CI and are not committed.

| File | Content |
|---|---|
| `index.json` | Marketplace name, repository, plugins with their components |
| `releases.json` | Changelog entries of all plugins, newest first |
| `stats.json` | Number of plugins, skills, agents, dependencies |
| `bodies/<id>.md` | README of a plugin, or the body of a skill or agent |

Plugin fields: `name`, `version`, `status` (`released` when the tag `<name>--v<version>` exists, otherwise `unreleased`),
`description`, `owner`, `license`, `keywords`, `dependencies` (name and range), `compatibility`, `updated` (date of the last
commit), `components`, `text` (for search).

Component fields: `id`, `kind` (`skill` or `agent`), `name`, `reference` (`plugin:component`), `manual` (started only by the
user), `description`, `tools`, `text`.

`plugin.json` is the source of truth. The site shows no number that cannot be derived from the repository.

## Routes

Hash routing, because GitHub Pages has no server-side routing.

| Route | Page |
|---|---|
| `#/` | Search, numbers, latest releases, plugins, dependency graph |
| `#/search?q=&kind=` | Results with a filter by kind |
| `#/plugin/<name>` | Version, status, owner, compatibility, licence, dependencies, components, README, changelog, install command |
| `#/artifact/<id>` | Kind, reference, tools, body, install command of its plugin |
| `#/whats-new` | Releases of all plugins |
| `#/getting-started` | Add the marketplace, install, update, go back to the stable channel |

An unknown route or name shows a "not found" page with a link home.

## Search

MiniSearch in the browser over name, description, keywords and text, with prefix and fuzzy matching. Name matches rank first.
`Cmd+K` or `Ctrl+K` opens a palette on every page.

## Copy install

The button copies exactly `/plugin install <plugin>@dev-digest-ai-marketplace`. If the clipboard is not available, the
command is selected so that the user can copy it.

## Markdown

`marked` renders, `DOMPurify` sanitises the result: content of the repository is not trusted HTML. Relative links point to
the file on GitHub. Mermaid blocks are drawn with `securityLevel: strict`; if that fails, the source stays visible.

## States

| State | Behaviour |
|---|---|
| Loading | Skeleton |
| Data cannot be loaded | Message with a Retry button |
| Empty catalog | Message with a link to CONTRIBUTING |
| No search results | Message with a button that clears the filters |
| Long description or README | Card text is cut after three lines; README tables and code scroll inside their block |

## Other requirements

- Dark theme by default, a light theme on request, remembered in the browser.
- Usable at 360 px width and with the keyboard only; visible focus; one `h1` per page.
- Every interface text lives in `site/src/strings.ts`.
- No requests to third-party hosts, no cookies, no analytics.
