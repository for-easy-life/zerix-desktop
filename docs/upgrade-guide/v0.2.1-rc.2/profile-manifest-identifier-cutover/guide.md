---
kind: upgrade-guide
description: "The profile manifest key, plugin engine key, hot-reload plugin name, and Desktop application identifiers take the Zerix product name; dsh-keyed manifests and engines.dsh ranges are no longer read."
---

# `zerix` replaces `dsh` in profile manifests, plugin engines, and application identifiers

English | [中文](guide.zh.md)

## Change

The product-own identifiers take the product's name. The profile manifest key `package.json.dsh` is now `package.json.zerix`, carrying the same `manifestVersion`, `bundle`, `profile`, and `client` declarations. The plugin engine requirement `engines.dsh` is now `engines.zerix`, with unchanged range semantics: an own range decides alone, peer ranges apply only without it, and a `workspace:` value is incompatible. Market index versions declare `engines.zerix`. The hot-reload plugin is renamed `@foreasylife/zerix-hmr` to `@foreasylife/zerix-hmr`. The Desktop application identifier is now `com.zerix.desktop`, with `com.zerix.desktop.dev.<hash>`, `com.zerix.desktop.qualification.q<id>`, and `com.zerix.desktop.installertest.n<id>` derived from it.

Profiles, bundles, and plugins that declare `dsh` or `engines.dsh`, compositions that load `@foreasylife/zerix-hmr`, and Desktop release or qualification scripts that read the old identifiers are affected. A manifest under the old key is read as declaring nothing, so its bundles and client modules no longer load. The internal link-backend projection directory is renamed `.dsh-module-fallback` to `.zerix-module-fallback`, and profile loading removes it as before.

## Migration

1. In each profile, bundle, and client `package.json`, rename the key `dsh` to `zerix`: `"zerix": { "profile": { "bundles": [...] } }`, `"zerix": { "bundle": { "patch": "./cordis.patch.yml" } }`, `"zerix": { "client": { ... } }`.
2. Rename `engines.dsh` to `engines.zerix` in plugin manifests and market index entries, keeping the range.
3. Replace `@foreasylife/zerix-hmr` with `@foreasylife/zerix-hmr` in `cordis.yml` entries, profile patches, and package dependencies.
4. In Desktop packaging and update-qualification configuration, set `DSH_DESKTOP_APP_ID=com.zerix.desktop` and derive development and qualification identifiers from it as in [.env.macos.example](../../../../apps/desktop/.env.macos.example).
5. Confirm: `dsh --profile <name>` loads the profile; a plugin whose `engines.zerix` range excludes the running version is refused with `engines.zerix` named; editing a profile patch reloads through `@foreasylife/zerix-hmr`; Desktop packaging checks report `com.zerix.desktop`.
