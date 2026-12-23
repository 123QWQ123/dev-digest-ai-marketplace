# Security

A skill is read by an agent that can have access to files, a shell, the network and MCP tools. Review Markdown
as carefully as code.

## Never ship

- Secrets, tokens, credentials or production data
- Personal memory, chat history and session files
- Absolute paths, caches and local experiments

A plugin that needs a credential documents the name of the slot and how to authorise. It never contains the value.

## Review before a release

1. Read every changed `SKILL.md`, agent prompt, reference and README.
2. Read scripts and hooks, and list the file, command, network and credential access they need.
3. Compare permissions with the previous version. The validator prints changes to agent tools as notes.
4. Run the plugin in an environment without production credentials, including its negative evals.

A green scan is not proof of safety. It only removes the obvious mistakes.

## Unsafe release

1. Remove the plugin entry from the catalog on `main` and on `stable`. This blocks new installs only: copies that
   are already installed keep working.
2. Publish a GitHub security advisory that names the affected versions and tells users to run
   `claude plugin uninstall <plugin>@<marketplace>` and start a new session.
3. Say what else to clean up: background processes, files written outside the plugin, saved plugin data.
4. Tell users to revoke every credential the plugin could reach. Restoring files does not do that.
5. Release a fixed version with a regression eval. Never move or reuse the old tag.

## Report a vulnerability

Use **Security → Report a vulnerability** in this repository. Do not open a public issue.
