---
kind: upgrade-guide
description: "桌面端更名为 Zerix Desktop，应用与可执行文件名称以及 macOS 崩溃报告目录随之变化。"
---

# 桌面端更名为 Zerix Desktop

[English](guide.md) | 中文

## 变更

桌面端产品名称由 DeepSeek Harness 改为 Zerix Desktop。新安装在 macOS 上使用 `Zerix Desktop.app`，在 Windows 上使用 `Zerix Desktop.exe`，菜单、托盘、弹窗、安装程序和快捷方式均显示 Zerix Desktop。macOS 将新的崩溃报告写入 `~/Library/Logs/Zerix Desktop`，不再写入 `~/Library/Logs/DeepSeek Harness`。macOS 应用包现在声明英文和简体中文，因此 macOS 可以根据首选语言选择应用的初始语言。`dsh` 命令、`dsh://` 协议、Electron 用户数据和 `DSH_HOME` 保持不变；不会移动或删除任何数据。应用 ID 在 [profile、清单与应用标识切换](../profile-manifest-identifier-cutover/guide.zh.md)中改用产品标识。更名前的安装能否原地更新尚未验证，原地更新的 macOS 安装可能保留 `DeepSeek Harness.app` 文件夹名。

受影响的是桌面端用户，以及按应用路径或可执行文件名启动桌面端、或读取其 macOS 崩溃报告的脚本。

## 迁移

1. 在启动桌面端的脚本和快捷方式中，将 `DeepSeek Harness.app` 和 `DeepSeek Harness.exe` 替换为 `Zerix Desktop.app` 和 `Zerix Desktop.exe`。请先确认实际安装路径，因为更新后的 macOS 安装可能保留旧文件夹名。
2. 在 Windows 上，如果原有的 DeepSeek Harness 任务栏固定项无法再打开桌面端，请重新将 Zerix Desktop 固定到任务栏；更新会替换开始菜单和桌面快捷方式，但不会替换任务栏固定项。
3. 在 `~/Library/Logs/Zerix Desktop` 查看新的 macOS 崩溃报告。更早的报告仍位于 `~/Library/Logs/DeepSeek Harness`。
4. 如果桌面端以意外的语言打开，请在设置中选择英文或中文；已保存的语言偏好优先于系统语言顺序。
5. 安装后，如果命令是从旧应用路径注册的，请打开「管理 dsh 命令…」并选择「修复」。确认「关于 Zerix Desktop」显示已安装的版本，并且在新终端中可以运行 `dsh --version`。
