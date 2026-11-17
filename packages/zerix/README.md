---
description: "The zerix group map: Zerix-owned packages that add Zerix Desktop behavior beside upstream DeepSeek Harness, for users and maintainers navigating the group."
kind: "package-group"
---

# packages/zerix

English | [中文](README.zh.md)

## Summary

The zerix group holds packages that exist only in the Zerix Desktop fork. Each one adds behavior through a registration surface of an upstream package instead of editing that package's logic, so merging a new upstream tag stays cheap. Today it ships one package, which masks secrets in downloaded Session logs.

## Table of Contents

- [Packages](#packages)
- [Related documentation](#related-documentation)
- [Dev Note](#dev-note)

-----

<a id="packages"></a>
## Packages

| Package | Role | ctx key |
|---|---|---|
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
