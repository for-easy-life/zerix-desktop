---
kind: upgrade-guide
description: "Desktop deep links, application documents, and resource addresses move to the zerix schemes, and the dsh schemes are refused."
---

# Desktop URL schemes move from `dsh` to `zerix`

## Change

Desktop registers its deep link under the `zerix` protocol and opens the product only for `zerix://open`; an `open-url` event carrying `dsh://open` is ignored. Application documents are served under `zerix-app://` instead of `dsh-app://`: an IPC sender frame or request `Origin` naming `dsh-app://app` is rejected as unowned, and microphone permission checks do not recognize it. Resource addresses record, parse, and match only `zerix-resource://<type>/…`, for example `zerix-resource://file/session/<id>/<path>`. `parseFileAddress` and `protocolOf` treat a `dsh-resource://` address as naming no resource, so recorded addresses from earlier releases do not resolve.

This affects anyone who launches Desktop from a link, allowlists its application origin, or stores resource addresses outside the application.

## Migration

1. Point external links and launchers at `zerix://open` instead of `dsh://open`, and re-register the protocol if the operating system still shows the earlier handler.
2. Replace `dsh-app://` origins in allowlists, reverse proxies, and scripts with `zerix-app://`, and remove the retired origin there.
3. Rewrite stored `dsh-resource://<type>/…` addresses in scripts, bookmarks, and exported data to `zerix-resource://<type>/…`; for example, `dsh-resource://file/session/<id>/<path>` becomes `zerix-resource://file/session/<id>/<path>`. Files under `$DSH_HOME` keep their location, because only the recorded address changes.
4. Confirm that `zerix://open` opens Desktop, that a `zerix-resource://file/...` address opens the file, and that `dsh://open`, a `dsh-app://` origin, and a `dsh-resource://` address are refused.
