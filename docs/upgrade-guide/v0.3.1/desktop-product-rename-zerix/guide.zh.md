---
kind: upgrade-guide
description: "桌面端更名为 Zerix，macOS 应用名称与 macOS 崩溃报告目录随之变化。"
---

# 桌面端更名为 Zerix

[English](guide.md) | 中文

## 变更

桌面端产品名称由 Zerix Desktop 改为 Zerix，与 Microsoft Store 软件包保持一致。新安装在 macOS 上使用 `Zerix.app`；Windows 可执行文件仍为 `zerix.exe`。菜单、托盘、弹窗、安装程序和快捷方式均显示 Zerix。macOS 将新的崩溃报告写入 `~/Library/Logs/Zerix`，不再写入 `~/Library/Logs/Zerix Desktop`。应用 ID、Electron 用户数据、`DSH_HOME` 和 `dsh://` 协议保持不变；不会移动或删除任何数据。

磁盘映像不会移除已有的 `Zerix Desktop.app`。受影响的是桌面端用户，以及按 macOS 应用路径启动桌面端、或读取其 macOS 崩溃报告的脚本。

## 迁移

1. 在 macOS 上，将新的 `Zerix.app` 拖入“应用程序”，再删除旧的 `Zerix Desktop.app`。在启动桌面端的脚本和快捷方式中，将 `Zerix Desktop.app` 替换为 `Zerix.app`。
2. 在 Windows 上，如果原有的 Zerix Desktop 任务栏固定项无法再打开桌面端，请重新将 Zerix 固定到任务栏。
3. 在 `~/Library/Logs/Zerix` 查看新的 macOS 崩溃报告。更早的报告仍位于 `~/Library/Logs/Zerix Desktop`。
