# Contributing

You need Node.js 22 or later, git and Claude Code. There are no npm dependencies to install at the root.

## Add or change a plugin

1. Create a branch. Changes reach `main` only through pull requests.
2. Put the plugin in `plugins/<name>/` with the structure from [docs/PLUGIN-GUIDELINES.md](docs/PLUGIN-GUIDELINES.md).
3. Register a new plugin in `.claude-plugin/marketplace.json` with `name` and `source` only, and add its owner
   to `CODEOWNERS`.
4. For a change to an existing plugin, raise `version` in `plugin.json` and add a `CHANGELOG.md` entry.
   Claude Code uses the version as a cache key: without a bump, users never receive the change.
5. Run the checks:

```bash
npm test                                        # tests of the repository scripts
npm run validate -- --base origin/main          # repository rules and version bumps
claude plugin validate ./plugins/<name> --strict
claude plugin validate . --strict
```

6. Load the plugin from your working copy, together with its dependencies, and try it:

```bash
claude --plugin-dir ./plugins/<dependency> --plugin-dir ./plugins/<name>
```

7. Run its evals. They call a model and cost money. The script pins the model, runs each case once and stops at $1 unless you
   say otherwise:

```bash
npm run evals -- <name>
npm run evals -- <name> --runs 3 --case '<case>' --max-cost-usd 0.5
```

A case lists the plugins it loads in `plugins:`, so a case of a plugin with dependencies names them too.

## Work on the site

`npm run site` builds the index and starts a local server. Interface texts live in `site/src/strings.ts`. The index is generated,
so do not edit or commit it.

## Pull request checklist

- [ ] The plugin serves one complete workflow and has one owner.
- [ ] Everything is in English.
- [ ] No secrets, personal data, caches, absolute paths or project-specific rules.
- [ ] Every rule lives in one place: a skill or an agent prompt, not both.
- [ ] Components of other plugins are referenced as `plugin:component`, and that plugin is a dependency.
- [ ] Tool or permission changes are explained in the pull request.
- [ ] There is an eval for new behaviour, and one showing that the plugin stays quiet on unrelated requests.
- [ ] Version, changelog and compatibility notes are up to date.

A bug found after release becomes an eval case in the same pull request as its fix.
