---
description: "User-managed MCP server connections: a live server list on the Host and a Settings section in the Web client; for users adding MCP tools and maintainers extending the page."
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-mcp-connections

English | [中文](README.zh.md)

## Summary

This package lets a user add, edit, enable, disable, delete, and import MCP servers from Settings, with no restart. The Host half loads one `@deepseek-ai/dsh-mcp-client` child for each enabled server in a live list; the browser half edits that list. The Settings section appears only while the General coding-view toggle is on. Choose it for deployments whose users bring their own MCP servers; deployments with a fixed server set configure `mcp-client` entries directly.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Further Exploration](#further-exploration)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

Mount the package in the profile as one entry with the id `ui-mcp-connections`; the settings namespace is that entry id. Turn on the coding-view toggle in General Settings, then open the MCP connections section.

### Adding and editing servers

A server has a name, a connection type, and the fields of that type. The name allows letters, digits, `-` and `_` up to 32 characters and becomes the tool prefix: tools appear as `mcp__<name>__<tool>`. A local program (stdio) takes a command, one argument per line, an optional working directory, and environment variables; it runs on this computer and some programs need Node.js installed. A remote server (streamable HTTP) takes a URL and headers. Environment and header values are write-only: after saving, the row shows that a value is saved, and a value is sent only when a new one is typed. The switch on each row connects or disconnects the server without deleting it; Delete asks for confirmation.

### Importing JSON

Import accepts a Claude Desktop style document, `{ "mcpServers": { "<name>": { "command", "args", "env" } } }`, or the bare inner object. An entry with `url` (optionally `"type": "http"` or `"streamable-http"`) and `headers` becomes a remote server. The dialog previews what will be added and lists names it skips because they already exist or entries it cannot use.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The Host half exports a function plugin whose `Config` holds one volatile `servers` array. Environment and header values carry the `secret` role, so the settings service removes them from every view that reaches the browser and reports only which keys hold a value. On apply and on every `loader/volatile-update`, a serialized pass builds each enabled server's child config, compares its JSON with the running child, disposes children that were removed, disabled, or changed, and then loads the new ones with `ctx.plugin`. A duplicate name keeps the first entry and logs a warning; a child that fails to start logs its diagnostic without configuration values and leaves the others running.

The browser half follows the shared settings describe mirror and writes with `remote.settings.mutate` under the descriptor revision, then folds the answer back into the mirror. Edits are path ops on `servers.<index>`; untouched secrets are never restated, and a stale revision is refused as a conflict. The section registers through `slots.inject('settings.section')` only while the developer-tools preference is on and withdraws when it turns off. The Indonesian dictionary is registered here for the `id` language, which another package defines. The Host half is [`src/index.ts`](src/index.ts); the page is under [`src/client/`](src/client/index.ts).

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

These pages move from the child plugin this package loads to the settings machinery it edits through.

- [mcp-client](../../mcp/mcp-client/README.md) — connects one server and registers its tools; owns transports, reconnects, and tool naming.
- [settings](../../settings/settings/README.md) — projects volatile fields, redacts `secret` values, and applies path edits.
- [ui-settings-models](../ui-settings-models/README.md) — the neighboring Settings page whose visual language this section reuses.

-----

<a id="model-experience"></a>
## Model Experience

Indirectly, through the `mcp-client` children it loads, which own every tool, prompt section, and result the model sees.

#### KV Cache effect

Adding, removing, enabling, disabling, or changing a server adds or removes `mcp__<name>__` tool definitions and may invalidate cache reuse from the first changed definition onward; an unchanged list leaves the request prefix stable.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


These limits describe what the page does not yet provide. They are current package constraints, not a task backlog.

- **Values are stored in the profile file** — environment and header values are written to the profile `cordis.patch.yml`, an owner-only file; they are not kept in the OS keychain.
- **No OAuth** — a server that needs an interactive sign-in cannot be connected; supply a static header or environment variable instead.
- **No live connection status** — the page shows configuration only; a server that fails to start is reported in the Host log, not in the UI.
- **Indonesian listing depends on another package** — the language appears in the picker only when a package that defines the `id` language is mounted.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
