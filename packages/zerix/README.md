---
description: "The zerix group map: Zerix-owned packages that add Zerix Desktop behavior beside upstream DeepSeek Harness, for users and maintainers navigating the group."
kind: "package-group"
---

# packages/zerix

English | [中文](README.zh.md)

## Summary

The zerix group holds packages that exist only in the Zerix Desktop fork. Each one adds behavior through a registration surface of an upstream package instead of editing that package's logic, so merging a new upstream tag stays cheap. Today it ships the MCP server installer tool, the Settings page that lists MCP servers, and the Session-log export secret redaction.

## Table of Contents

- [Packages](#packages)
- [Related documentation](#related-documentation)
- [Dev Note](#dev-note)

-----

<a id="packages"></a>
## Packages

| Package | Role | ctx key |
|---|---|---|
| [`mcp-install-via-prompt`](mcp-install-via-prompt/README.md) | `install_mcp_server` tool that adds a remote MCP server to `mcp-manager` after user approval | — |
| [`ui-mcp-servers`](ui-mcp-servers/README.md) | Settings page listing MCP servers with connect, disconnect, and reconnect controls | — |
| [`session-log-redact`](session-log-redact/README.md) | Masks credential-store secrets and common secret patterns in exported Session logs | `ctx.sessionLogRedact` |

-----

<a id="related-documentation"></a>
## Related documentation

- [Zerix changes](../../ZERIX_CHANGES.md) — every difference from upstream, the upstream files each Zerix package touches, and how to revert it.

-----

<a id="dev-note"></a>
## Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
