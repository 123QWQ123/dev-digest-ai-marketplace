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
with the version, tag, commit SHA and eval results. Finally it starts the `pages` workflow, so that
the catalog shows the version as released.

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

The stable catalog also contains `stable-lock`, a plugin without components that requires the exact versions of the channel.
Pinned entries alone are not enough: Claude Code resolves a dependency range such as `^1.0.0` to the highest matching tag of the
repository and ignores the pin. While `stable-lock` is installed, its exact versions limit both installs and updates.

To promote releases, generate the channel from their tags in a checkout of `stable`:

```bash
git worktree add ../stable stable
npm run channel:stable -- ../stable engineering-paved-path@<version> research-tools@<version> \
  architecture-review@<version> sdd-engineering@<version>
```

Review the diff, commit it and merge it into `stable`.

## Roll back

Claude Code has no plugin rollback command. To go back, remove the plugin with its dependencies and install the stable channel:

```bash
claude plugin uninstall sdd-engineering@dev-digest-ai-marketplace --scope project --prune -y
claude plugin marketplace add 123QWQ123/dev-digest-ai-marketplace#stable --scope project
claude plugin install stable-lock@dev-digest-ai-stable --scope project
```

`--prune` matters: without it the dependencies of the latest channel stay enabled next to the stable ones. To return to the
latest channel, uninstall `stable-lock` with `--prune` and install the plugin from `dev-digest-ai-marketplace` again.

Start a new session and repeat the smoke check from the plugin's README. Rollback restores plugin files only. Files
the plugin created in a project stay there, and credentials must be revoked separately; see
[SECURITY.md](SECURITY.md#unsafe-release).

The stable plugins live in another cache folder. If the project allows reading `~/.claude/plugins/cache/dev-digest-ai-marketplace/**`,
add the same rule for `dev-digest-ai-stable`.

Rehearsed on 2026-12-24, first with local copies of both channels, then against GitHub in a project that used the plugins:

| Step | Result |
|---|---|
| Update `sdd-engineering` 1.0.0 to 1.1.0 | A spec with an uncovered requirement gets a `Requirement coverage` table and is not ready |
| Roll back with the commands above | All four plugins at 1.0.0; the same request gives a spec without that table |
| Update on the stable channel | Nothing moves: "already at the latest version satisfying =1.0.0" |
| Return to the latest channel | `sdd-engineering` 1.1.0, project settings identical to those before the rollback |
