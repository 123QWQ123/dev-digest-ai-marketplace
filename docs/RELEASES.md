# Releases

## Versions

| Bump | When |
|---|---|
| patch | Fixes behaviour, the documented contract stays the same |
| minor | Adds a backward-compatible capability |
| major | Changes a format, a required dependency or the usual workflow |

One sentence in a prompt can change behaviour, so every bump runs the evals.

A version states intent. The tag and commit SHA identify the exact content, and the evals show how it behaved.
Tags have the form `<plugin>--v<version>`, which Claude Code uses to resolve dependency ranges. A published tag
is never moved or reused.

## Release a plugin

Release dependencies before the plugins that need them.

1. Merge the pull request with the version bump, the changelog entry and the eval results in
   `docs/evals/<plugin>-<version>.md`.
2. Update your checkout of `main` and run the checks:

```bash
npm run release -- <plugin>
```

3. Read the printed notes, then publish:

```bash
npm run release -- <plugin> --publish
```

The script stops unless the tree is clean, `HEAD` is `origin/main`, the CI job `validate` is green, dependencies
are tagged, and eval evidence exists. It then creates the tag with `claude plugin tag --push` and a GitHub release
with the version, tag, commit SHA and eval results.

## Update an installed plugin

Updating the catalog, the plugin and the running session are three separate steps:

```bash
claude plugin marketplace update dev-digest-ai-marketplace
claude plugin update <plugin>@dev-digest-ai-marketplace --scope project
```

Then run `/reload-plugins` or start a new session. `claude plugin list --json` shows the installed version. It does
not prove that the new behaviour is active, so also run the check from the plugin's README.

## Channels

| Channel | Marketplace name | Source | Content |
|---|---|---|---|
| Latest | `dev-digest-ai-marketplace` | `main` | Current state of the catalog |
| Stable | `dev-digest-ai-stable` | `stable` branch | Verified releases pinned to a commit SHA |

To promote releases, generate the stable catalog from their tags and merge it into `stable`:

```bash
npm run -s channel:stable -- <plugin>@<version> <dependency>@<version> > /tmp/stable.json
git switch stable
cp /tmp/stable.json .claude-plugin/marketplace.json
```

## Roll back

Claude Code has no plugin rollback command. To go back, switch to the stable channel:

```bash
claude plugin uninstall <plugin>@dev-digest-ai-marketplace --scope project
claude plugin marketplace add 123QWQ123/dev-digest-ai-marketplace#stable --scope project
claude plugin install <plugin>@dev-digest-ai-stable --scope project
```

Start a new session and repeat the smoke check from the plugin's README. Rollback restores plugin files only. Files
the plugin created in a project stay there, and credentials must be revoked separately; see
[SECURITY.md](SECURITY.md#unsafe-release).

The stable channel and this procedure have not been rehearsed yet. The rehearsal is part of the 1.1.0 release.
