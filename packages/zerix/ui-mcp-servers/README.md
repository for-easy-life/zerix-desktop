---
description: "Zerix-owned Settings page that lists MCP servers with status and connects, disconnects, or reconnects them, for Zerix users and maintainers of the web client."
kind: "package-reference"
---

# @deepseek-ai/dsh-zerix-ui-mcp-servers

English | [中文](README.zh.md)

## Summary

Open **Settings → MCP Servers** (Indonesian: **Server MCP**) to see every MCP server the `mcp-manager` plugin runs, its status, and switches to connect or disconnect it. The page adds no server and edits no server fields; the agent adds servers through `install_mcp_server`. This package is Zerix-only and has no upstream counterpart.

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

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

The Host half is an empty `apply`, present only so the package holds a Loader row the client module system serves the browser half for. `McpServersController` joins two inputs: the complete server list streamed by `remote.mcpManager.watch`, and the `mcp-manager` namespace of the shared settings describe mirror, which supplies transport, URL, command, `enabled`, and the write revision. `model.ts` maps the status union to badges and builds the single write, a `set` op on `servers.<name>.enabled` sent with `remote.settings.mutate` and folded back into the mirror. Only one action runs at a time. The package uses `dsh-api-remotes`, which mounts the `mcpManager` Remote.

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

- **List only** — adding, editing, and deleting servers are not offered; ask the agent or edit the settings document.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
