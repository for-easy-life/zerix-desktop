---
kind: upgrade-guide
description: "Desktop is renamed Zerix Desktop, which changes its application and executable names and the macOS crash-report directory."
---

# Desktop is renamed Zerix Desktop

## Change

The Desktop product name changes from DeepSeek Harness to Zerix Desktop. New installations use `Zerix Desktop.app` on macOS and `Zerix Desktop.exe` on Windows, and menus, the tray, dialogs, the installer, and shortcuts show Zerix Desktop. macOS writes new crash reports to `~/Library/Logs/Zerix Desktop` instead of `~/Library/Logs/DeepSeek Harness`. The macOS application bundle now declares English and Simplified Chinese, so macOS can choose the initial application language from your preferred languages. The `dsh` command, Electron user data, and `DSH_HOME` are unchanged; the URL schemes change in the [URL scheme cutover](../url-scheme-cutover/guide.md) (`dsh://` to `zerix://`, `dsh-app://` to `zerix-app://`, and `dsh-resource://` to `zerix-resource://`), and no data is moved or deleted. The application ID takes the product's identifier in the [profile, manifest, and application identifier cutover](../profile-manifest-identifier-cutover/guide.md). Updating an installation from before the rename in place is unverified, and a macOS installation updated in place may keep its `DeepSeek Harness.app` folder name.

This affects Desktop users and scripts that launch Desktop by application path or executable name, or that read its macOS crash reports.

## Migration

1. Replace `DeepSeek Harness.app` and `DeepSeek Harness.exe` with `Zerix Desktop.app` and `Zerix Desktop.exe` in scripts and shortcuts that launch Desktop. Check the installed path first, because an updated macOS installation may keep its old folder name.
2. On Windows, pin Zerix Desktop to the taskbar again if an existing DeepSeek Harness pin no longer opens Desktop; the update replaces Start menu and desktop shortcuts but not taskbar pins.
3. Read new macOS crash reports in `~/Library/Logs/Zerix Desktop`. Earlier reports remain in `~/Library/Logs/DeepSeek Harness`.
4. If Desktop opens in an unexpected language, choose English or Chinese in Settings; a saved language preference takes precedence over the system order.
5. After installing, open **Manage dsh Command…** and choose **Repair** if the command was registered from the earlier application path. Confirm that **About Zerix Desktop** shows the installed version and that `dsh --version` runs in a new terminal.
