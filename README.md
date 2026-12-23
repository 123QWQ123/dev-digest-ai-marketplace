# dev-digest-ai-marketplace

A Claude Code plugin marketplace for spec-driven engineering workflows. The plugins were extracted from the
[DevDigest](https://github.com/123QWQ123/dev-digest) harness and generalised, so they carry no paths or rules
of that product.

## Status

This is the repository skeleton. The catalog in `.claude-plugin/marketplace.json` is still empty; the plugins
below arrive in the next pull requests.

| Planned plugin | Purpose |
|---|---|
| `engineering-paved-path` | Shared engineering skills |
| `research-tools` | Read-only `researcher` agent |
| `architecture-review` | Read-only `architecture-reviewer` agent |
| `sdd-engineering` | Spec, plan, implement, review, verify |

```mermaid
graph TD
  sdd[sdd-engineering] --> epp[engineering-paved-path]
  sdd --> rt[research-tools]
  sdd --> ar[architecture-review]
  ar --> epp
```

## Repository map

| Path | What |
|---|---|
| `.claude-plugin/marketplace.json` | The catalog: plugin names and sources |
| `plugins/<name>/` | One plugin per directory |
| `scripts/` | Repository validator, release and stable-channel scripts |
| [docs/PLUGIN-GUIDELINES.md](docs/PLUGIN-GUIDELINES.md) | Plugin structure, manifest and dependency rules |
| [docs/SECURITY.md](docs/SECURITY.md) | What must not be shipped, review, unsafe releases |
| [docs/RELEASES.md](docs/RELEASES.md) | Versions, tags, updates, release channels, rollback |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to prepare a pull request |

## Support

Open an issue in this repository. The owner of each plugin is listed in [CODEOWNERS](CODEOWNERS).
