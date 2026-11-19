---
description: "Zerix-owned Settings page that lists MCP servers with status, connects, disconnects, reconnects, adds, edits, imports, and deletes remote ones, for Zerix users and maintainers of the web client."
kind: "package-reference"
---

# @deepseek-ai/dsh-zerix-ui-mcp-servers

English | [中文](README.zh.md)

## Summary

Open **Settings → MCP Servers** (Indonesian: **Server MCP**) to see every MCP server the `mcp-manager` plugin runs, its status, and switches to connect or disconnect it. **Add server**, **Import JSON**, and per-row **Edit** and **Delete** manage remote (URL) servers; the agent can also add them through `install_mcp_server`. Local program servers are set up in the configuration file. This package is Zerix-only and has no upstream counterpart.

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

The web-app bundle mounts the plugin as `ui-mcp-servers`. The section sits after the built-in sections and above **Advanced**, and appears once the Host serves `mcp-manager`.

Each row shows the server name, its type (**Local program**, **Remote URL**, or **Managed by a plugin**), a status badge, and the endpoint URL or command. Header values, environment values, and command arguments are never shown. The badge reads **Connected, N tools**, **Connecting**, **Reconnecting**, **Waiting for credentials**, **Failed**, **Disconnected**, or **Closed**, followed by the latest error text when the server reported one.

The switch writes `servers.<name>.enabled` to the `mcp-manager` settings. **Reconnect** rebuilds the connection and appears only for enabled servers. Servers a plugin registered cannot be toggled or reconnected and show read-only; when the settings document is read-only, every switch is disabled. With no servers, the page tells the user to ask the agent to integrate an app.

**Add server** takes a name (letters, digits, `_`, `-`, up to 32 characters, unused), an `http(s)` URL, and headers. **Import JSON** previews a pasted `{ "mcpServers": { … } }` document (the Claude Desktop format) per entry: entries with a `command` are skipped with a note, as are names already in use, and the rest are added in one write. **Edit** changes the URL and headers of a remote server and leaves its other fields (timeouts, `enabled`) alone; the name is fixed. **Delete** asks for confirmation and removes `servers.<name>`.

A header marked **Secret** (on by default for `Authorization` and names containing key, token, secret, or password) is stored in the credentials store under `MCP_<NAME>_<HEADER>`, and the entry keeps only `${credential:REF}`, with a `Bearer` prefix outside the template. Secret values are never shown again: an edited entry shows **•••• saved** with **Replace**. If the credential cannot be stored, the entry is not written. All writes go to `servers.<name>` of the `mcp-manager` namespace.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The Host half is an empty `apply`, present only so the package holds a Loader row the client module system serves the browser half for. `McpServersController` joins two inputs: the complete server list streamed by `remote.mcpManager.watch`, and the `mcp-manager` namespace of the shared settings describe mirror, which supplies transport, URL, command, `enabled`, and the write revision. `model.ts` maps the status union to badges and builds the `enabled` write. `server-form.ts` holds the form model: name and URL validation, header-to-credential mapping, the add, edit, and delete ops, and import parsing. The controller stores each secret with `remote.credentials.set`, then sends all ops in one `remote.settings.mutate` and folds the result back into the mirror; no entry is written after a failed store. Only one action runs at a time. The package uses `dsh-api-remotes`, which mounts the `mcpManager` and `credentials` Remotes.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [mcp-manager](../../mcp/mcp-manager/README.md) — the server list, `restart`, and the settings namespace the page uses.
- [mcp-install-via-prompt](../mcp-install-via-prompt/README.md) — the tool that adds the servers this page lists.
- [ui-settings](../../client/ui-settings/README.md) — the Settings section slot and describe mirror.

-----

<a id="model-experience"></a>
## Model Experience

None, as the package is a browser-side settings surface that registers no model surface.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- **Remote servers only** — Add, Import, and Edit never create or change `stdio` servers, and Edit is disabled for them; define local program servers in the configuration file.
- **Credentials outlive their server** — Delete does not remove the credential references of the server's headers, and names that differ only in punctuation (`a-b`, `a_b`) generate the same reference.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
