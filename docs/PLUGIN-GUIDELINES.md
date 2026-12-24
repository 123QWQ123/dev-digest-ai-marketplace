# Plugin guidelines

## What belongs in one plugin

Start from a finished workflow, not from a list of files. Components belong together when they have the same
audience, similar permissions and one owner, and must be updated together. Publish separately anything that is
useful on its own, or that needs network access or credentials.

Keep in the project repository: `CLAUDE.md`, product specs, module names and rules of one codebase.

## Structure

```text
plugins/<name>/
├── .claude-plugin/plugin.json
├── skills/<skill>/SKILL.md      # plus references/ and scripts/ when needed
├── agents/<agent>.md
├── evals/<case>/
├── README.md
├── CHANGELOG.md
└── COMPATIBILITY.md
```

`README.md` has these second-level headings: Use case, Components, Requirements, Installation, Quick start,
Verification, Support.

## Manifest

`plugin.json` is the only source of truth for the version and the contents of a plugin.

| Field | Rule |
|---|---|
| `name` | Kebab-case, equal to the directory and the marketplace entry. Never renamed after release |
| `version` | `X.Y.Z` |
| `description`, `author.name`, `license` | Required |
| `dependencies` | Objects with `name` and a `version` range: `^X.Y.Z`, `~X.Y.Z` or `=X.Y.Z` |

## Components

- Agents list their `tools` explicitly. Reviewers and researchers get no tool that edits files.
- `allowed-tools` of a skill grants tools without asking the user. Leave it out, or name exact commands: `Bash(npm test)`.
- Refer to a component of another plugin as `plugin:component`, for example `research-tools:researcher`.
- An installed plugin is copied to a cache, so it cannot read files outside its own directory. Use
  `${CLAUDE_PLUGIN_ROOT}` for files of the plugin and `${CLAUDE_SKILL_DIR}` for scripts of a skill. Both paths
  change on update: do not store state there.
- Do not assume a repository layout. Read it from the project's own instructions, or take it as an input, and
  say what happens when something, such as a test command, is not found.

## Compatibility

`COMPATIBILITY.md` names the clients and versions the plugin was actually tested with. Reading the same file
format is not support: claim a client only after a smoke test in it.

## What the validator checks

`npm run validate` covers registration, manifests, required files and headings, changelog entries, dependency
ranges, component references, version bumps, unlimited `allowed-tools`, common secret formats, home paths and Cyrillic text. It cannot judge
content, so a person still reads every changed prompt and script.
