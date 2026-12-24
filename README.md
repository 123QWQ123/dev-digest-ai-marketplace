# dev-digest-ai-marketplace

A Claude Code plugin marketplace for spec-driven engineering workflows. The plugins were extracted from the
[DevDigest](https://github.com/123QWQ123/dev-digest) harness and generalised, so they carry no paths or rules
of that product.

## Plugins

| Plugin | What it gives you |
|---|---|
| [`sdd-engineering`](plugins/sdd-engineering/README.md) | Spec, plan, implementation, review gate, verification, retrospective |
| [`architecture-review`](plugins/architecture-review/README.md) | Read-only `architecture-reviewer` that follows the rules your repository documents |
| [`research-tools`](plugins/research-tools/README.md) | Read-only `researcher` that answers with evidence |
| [`engineering-paved-path`](plugins/engineering-paved-path/README.md) | 13 shared engineering skills |

Browse them with search and documentation in the [catalog](https://123qwq123.github.io/dev-digest-ai-marketplace/).

## Install

Inside Claude Code 2.1.110 or later:

```text
/plugin marketplace add 123QWQ123/dev-digest-ai-marketplace
/plugin install sdd-engineering@dev-digest-ai-marketplace
/reload-plugins
```

`sdd-engineering` brings the other three plugins with it. Then ask:
`Use sdd-engineering:spec-creator to write a spec for <feature>`.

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
| `scripts/` | Validator, evals, cost report, index of the site, release and stable-channel scripts |
| `site/` | Catalog site, see [docs/SITE-SPEC.md](docs/SITE-SPEC.md) |
| [docs/PLUGIN-GUIDELINES.md](docs/PLUGIN-GUIDELINES.md) | Plugin structure, manifest and dependency rules |
| [docs/SECURITY.md](docs/SECURITY.md) | What must not be shipped, review, unsafe releases |
| [docs/RELEASES.md](docs/RELEASES.md) | Versions, tags, updates, release channels, rollback |
| [docs/COST-BASELINE.md](docs/COST-BASELINE.md) | Cost of the spec and plan steps, before and after one optimisation |
| `docs/evals/` | Eval results of every release |
| [CONTRIBUTING.md](CONTRIBUTING.md) | How to prepare a pull request |

## Support

Open an issue in this repository. The owner of each plugin is listed in [CODEOWNERS](CODEOWNERS).
