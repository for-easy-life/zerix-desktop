---
description: "Zerix-owned install_mcp_server tool that adds a remote MCP server to the mcp-manager configuration after user approval, for users and maintainers of the Zerix web app bundle."
kind: "package-reference"
---

# @deepseek-ai/dsh-mcp-install-via-prompt

English | [中文](README.zh.md)

## Summary

`install_mcp_server` lets the agent connect an app by adding one remote (Streamable HTTP) MCP server to the `mcp-manager` settings. Each call needs user approval. This package is Zerix-only and has no upstream counterpart.

## Table of Contents

- [Use this package](#use-this-package)
- [Understand the implementation](#understand-the-implementation)
- [Model Experience](#model-experience)
- [Known Limitations and Deferred Work](#known-limitations-and-deferred-work)
- [Dev Note](#dev-note)

-----

<a id="use-this-package"></a>
## Use this package

The web-app bundle mounts the plugin right after `mcp-manager`. It injects `tools`, `settings`, and `mcpManager`. The only `Config` field is `connectTimeoutMs` (default `20000`), the longest wait for the new server to connect.

### When to call the tool

Call it when the user asks to connect an app and the agent has found the app's MCP endpoint URL. Arguments: `name` (matches `[A-Za-z0-9_-]{1,32}`), `url` (`http` or `https`), and optional `headers` (string values; no secrets).

```json
{ "name": "my_pos", "url": "https://pos.example.com/mcp" }
```

### What the model gets back

On success: `Installed MCP server "my_pos" (3 tools). Its tools are named mcp__my_pos__<tool>.`

### When the call fails

An invalid name or URL, or a name already in `mcp-manager`, is refused before any write. If the server fails or does not connect within `connectTimeoutMs`, the call returns an error with the manager's `lastError` or the timeout. The entry stays in settings so the user can fix or remove it. Header values never appear in results.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

| File | Role |
|---|---|
| [`src/index.ts`](src/index.ts) | Tool definition, approval listener, and connection wait |

The tool writes `servers.<name>` with `ctx.settings.mutate('mcp-manager', …)`, then polls `ctx.mcpManager.list()` every 250 ms until that name is `connected` or reports a failure state. A `tools/pre-execute` listener returns `{ kind: 'ask' }` for this tool only, with English, Indonesian, and Chinese prompt text.

</details>

-----

<a id="model-experience"></a>
## Model Experience

### Tool schema

#### What the model sees

One [`install_mcp_server` definition](../../../docs/tool-catalog.md#deepseek-aidsh-mcp-install-via-prompt) with a short description and the `name`, `url`, and `headers` parameters.

#### Token effect

Fixed schema cost on every request where the tool is visible.

#### KV Cache effect

Prefix-stable while the definition and visibility are unchanged.

### Tool-call history and result

#### What the model sees

The assistant call keeps its arguments. The result is one short text line, or an error text naming the failure.

#### Token effect

A few dozen retained tokens per call.

#### KV Cache effect

Append-only; it does not invalidate existing KV-cache entries.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>


- **Remote servers only** — stdio servers are not installable through this tool.
- **No removal tool** — the user removes a failed or unwanted entry in Settings.

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
