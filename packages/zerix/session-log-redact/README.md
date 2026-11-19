---
description: "Zerix secret redaction for downloaded Session logs: credential-store values, generic secret patterns, and fail-closed behavior, for users and maintainers sharing or debugging exports."
kind: "package-reference"
---

# @deepseek-ai/dsh-session-log-redact

English | [中文](README.zh.md)

## Summary

`dsh-session-log-redact` masks secrets in every Session log that "Download session log" writes into the ZIP, so an export can be shared without leaking an API key that a tool result once printed. It replaces each value the credential store holds, plus common secret patterns, with `[REDACTED]` and keeps every JSONL line valid. Only the export is redacted; the log on disk is unchanged. Redaction is best-effort for secrets the Host does not know.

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

Mount it beside `dsh-session-log-export`; the Zerix Web bundle already does. No configuration is needed. Without it the export ships logs verbatim.

### What gets redacted

1. **Exact credential values.** Every reference value and every string leaf of every stored record in the credential store, such as `DEEPSEEK_API_KEY` or an authorization-grant token. Values shorter than 8 characters are ignored. The JSON-escaped form is matched too, because a log line stores the value escaped.
2. **Generic patterns**, as a safety net: `Bearer <token>` with a long token containing a digit, `sk-…` style API keys, and YAML, env, or JSON members whose key name looks secret (`*_KEY`, `*_TOKEN`, `*_SECRET`, `password`, `token`, `secret`). Only the value is replaced.

The root log and every descendant log are redacted. Attachments are binary and untouched.

### Failure behavior

If the credential store cannot be read when an export starts, the export answers HTTP 500 without detail instead of shipping unredacted logs.

-----

<a id="understand-the-implementation"></a>
## Understand the implementation

<details>
<summary>Implementation internals — click to expand</summary>

### Source map

| File | Role |
|---|---|
| [`src/redact.ts`](src/redact.ts) | Pure functions: `collectSecretValues`, `createRedactor` |
| [`src/index.ts`](src/index.ts) | `SessionLogRedact` service: reads the credential store per export and returns the redactor |

### Seam

`session-log-export` looks up the optional `sessionLogRedact` service when an export starts, awaits `prepare()`, and passes each complete log text through the returned function before chunking it into the ZIP. Redacting a whole text line by line means a secret can never straddle a chunk boundary. The hook sits in `session-log-export` `src/index.ts` and `src/archive.ts`, marked `// Zerix:`. Reference names come from `CredentialProvider.listRefs()`, a Zerix addition whose base implementation returns no references; only `LocalCredentialProvider` overrides it.

### Export shape

Service package: default-exports the `SessionLogRedact` class and registers `ctx.sessionLogRedact`.

</details>

-----

<a id="further-exploration"></a>
## Further Exploration

- [zerix group map](../README.md) — the sibling group page.
- [Zerix changes](../../../ZERIX_CHANGES.md) — the upstream files this package touches and how to revert it.
- [session-log-export](../../session-query/session-log-export/README.md) — the export command this package hooks into.
- [credentials](../../credentials/credentials/README.md) — the credential seam whose values are masked.

-----

<a id="model-experience"></a>
## Model Experience

None, as it masks secrets in downloaded Session-log archives only and registers nothing model-facing.

#### KV Cache effect

None; this package neither assembles nor sends a provider request.

## Known Limitations and Deferred Work

<a id="known-limitations-and-deferred-work"></a>

- **The log on disk is not redacted** — only the exported copy; a secret already persisted stays in the stored log.
- **Best-effort for secrets the Host does not know** — a secret absent from the credential store and not matching a generic pattern is exported as written.
- **Only stored references are enumerated** — values supplied only through the process environment or `.env` files are not in the store listing; the generic patterns are their only protection.
- **Binary attachments are not scanned.**

<a id="dev-note"></a>
### Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
