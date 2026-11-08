---
kind: upgrade-guide
description: "Desktop is renamed Zerix, which changes the macOS application name and the macOS crash-report directory."
---

# Desktop is renamed Zerix

English | [中文](guide.zh.md)

## Change

The Desktop product name changes from Zerix Desktop to Zerix, matching the Microsoft Store package. New installations use `Zerix.app` on macOS; the Windows executable stays `zerix.exe`. Menus, the tray, dialogs, the installer, and shortcuts show Zerix. macOS writes new crash reports to `~/Library/Logs/Zerix` instead of `~/Library/Logs/Zerix Desktop`. The application ID, Electron user data, `DSH_HOME`, and the `dsh://` scheme are unchanged; no data is moved or deleted.

The disk image does not remove an existing `Zerix Desktop.app`. This affects Desktop users and scripts that launch Desktop by macOS application path or read its macOS crash reports.

## Migration

1. On macOS, drag the new `Zerix.app` into Applications, then delete the old `Zerix Desktop.app`. Replace `Zerix Desktop.app` with `Zerix.app` in scripts and shortcuts that launch Desktop.
2. On Windows, pin Zerix to the taskbar again if an existing Zerix Desktop pin no longer opens Desktop.
3. Read new macOS crash reports in `~/Library/Logs/Zerix`. Earlier reports remain in `~/Library/Logs/Zerix Desktop`.
