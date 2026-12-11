---
description: "Zerix 下载会话日志的密钥遮蔽：凭据存储的值、通用密钥模式与失败即拒绝的行为，供分享或排查导出文件的用户与维护者阅读。"
kind: "package-reference"
---

# @deepseek-ai/dsh-session-log-redact

[English](README.md) | 中文

## 概述

`dsh-session-log-redact` 遮蔽“下载会话日志”写入 ZIP 的每一份会话日志中的密钥，使导出文件可以放心分享，不会泄露曾被工具结果打印出来的 API key。它把凭据存储持有的每个值以及常见密钥模式替换为 `[REDACTED]`，并保证每一行 JSONL 仍然有效。只遮蔽导出文件；磁盘上的日志保持不变。对于 Host 不知道的密钥，遮蔽只能尽力而为。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [进一步探索](#further-exploration)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

与 `dsh-session-log-export` 一起挂载；Zerix 的 Web bundle 已经这样做。无需配置。不挂载时，导出会原样输出日志。

### 遮蔽什么

1. **精确的凭据值。** 凭据存储中每个引用的值，以及每条已存记录的每个字符串叶子，例如 `DEEPSEEK_API_KEY` 或授权令牌。短于 8 个字符的值会被忽略。JSON 转义后的形式同样会匹配，因为日志行以转义形式保存该值。
2. **通用模式**，作为兜底：带数字的长 `Bearer <token>`、`sk-…` 形式的 API key，以及键名看起来像密钥（`*_KEY`、`*_TOKEN`、`*_SECRET`、`password`、`token`、`secret`）的 YAML、环境变量或 JSON 成员。只替换值。

根日志和每个后代日志都会被遮蔽。附件是二进制内容，保持不变。

### 失败行为

导出开始时若无法读取凭据存储，导出会返回不带细节的 HTTP 500，而不是输出未遮蔽的日志。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

### 源码地图

| 文件 | 职责 |
|---|---|
| [`src/redact.ts`](src/redact.ts) | 纯函数：`collectSecretValues`、`createRedactor` |
| [`src/index.ts`](src/index.ts) | `SessionLogRedact` 服务：每次导出时读取凭据存储并返回遮蔽函数 |

### 接缝

导出开始时，`session-log-export` 查找可选的 `sessionLogRedact` 服务，等待 `prepare()`，并在把每份完整日志文本切块写入 ZIP 之前先交给返回的函数处理。按行遮蔽整段文本，因此密钥不可能跨越块边界。钩子位于 `session-log-export` 的 `src/index.ts` 与 `src/archive.ts`，标有 `// Zerix:`。引用名称来自 `CredentialProvider.listRefs()`，这是 Zerix 新增的方法，基类实现返回空列表；只有 `LocalCredentialProvider` 覆盖它。

### 导出形状

服务包：默认导出 `SessionLogRedact` 类并注册 `ctx.sessionLogRedact`。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

- [zerix 组地图](../README.zh.md)——同级的组页面。
- [Zerix 变更](../../../ZERIX_CHANGES.md)——本包触及的上游文件及还原方法。
- [session-log-export](../../session-query/session-log-export/README.zh.md)——本包接入的导出命令。
- [credentials](../../credentials/credentials/README.zh.md)——其值被遮蔽的凭据接缝。

-----

<a id="model-experience"></a>
## 模型体验

无，因为它只遮蔽下载的会话日志压缩包中的密钥，不注册任何面向模型的内容。

#### KV Cache 影响

无；本包既不组装也不发送提供方请求。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>

- **磁盘上的日志不会被遮蔽**——只遮蔽导出的副本；已经持久化的密钥仍留在存储的日志中。
- **对 Host 不知道的密钥只能尽力而为**——不在凭据存储中且不匹配通用模式的密钥会原样导出。
- **只枚举已存储的引用**——仅通过进程环境或 `.env` 文件提供的值不在存储列表中；通用模式是它们唯一的保护。
- **不扫描二进制附件。**

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
