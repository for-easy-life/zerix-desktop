---
description: "Zerix 自有的 install_mcp_server 工具，经用户批准后把远程 MCP 服务器加入 mcp-manager 配置；供 Zerix Web 应用 bundle 的用户与维护者阅读。"
kind: "package-reference"
---

# @deepseek-ai/dsh-mcp-install-via-prompt

[English](README.md) | 中文

## 概述

`install_mcp_server` 让 agent（智能体）通过向 `mcp-manager` 设置添加一个远程（Streamable HTTP）MCP 服务器来连接应用。每次调用都需要用户批准。本包仅属于 Zerix，上游没有对应包。

## 目录

- [使用本包](#use-this-package)
- [理解实现](#understand-the-implementation)
- [模型体验](#model-experience)
- [已知限制与延期工作](#known-limitations-and-deferred-work)
- [开发备注](#dev-note)

-----

<a id="use-this-package"></a>
## 使用本包

web-app bundle 在 `mcp-manager` 之后挂载此插件。它注入 `tools`、`settings` 和 `mcpManager`。`Config` 只有一个字段 `connectTimeoutMs`（默认 `20000`），即等待新服务器连接的最长时间。

### 何时调用工具

用户要求连接某个应用，且 agent 已找到该应用的 MCP 端点 URL 时调用。参数：`name`（匹配 `[A-Za-z0-9_-]{1,32}`）、`url`（`http` 或 `https`），以及可选的 `headers`（字符串值；不含密钥）。

```json
{ "name": "my_pos", "url": "https://pos.example.com/mcp" }
```

### 模型得到的返回

成功时：`Installed MCP server "my_pos" (3 tools). Its tools are named mcp__my_pos__<tool>.`

### 调用失败时

名称或 URL 无效，或名称已存在于 `mcp-manager`，会在写入前被拒绝。服务器失败或在 `connectTimeoutMs` 内未连接时，调用返回错误，内容为管理器的 `lastError` 或超时信息。条目保留在设置中，用户可修复或删除。header 值不会出现在结果中。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现内部细节 — 点击展开</summary>

| 文件 | 作用 |
|---|---|
| [`src/index.ts`](src/index.ts) | 工具定义、批准监听器与连接等待 |

工具通过 `ctx.settings.mutate('mcp-manager', …)` 写入 `servers.<name>`，然后每 250 毫秒轮询 `ctx.mcpManager.list()`，直到该名称变为 `connected` 或报告失败状态。`tools/pre-execute` 监听器只对此工具返回 `{ kind: 'ask' }`，提示文本包含英文、印尼文和中文。

</details>

-----

<a id="model-experience"></a>
## 模型体验

### 工具 schema

#### 模型看到什么

一个 [`install_mcp_server` 定义](../../../docs/tool-catalog.zh.md#deepseek-aidsh-mcp-install-via-prompt)，包含简短描述以及 `name`、`url`、`headers` 参数。

#### Token 影响

在该工具可见的每个请求上产生固定的 schema 成本。

#### KV Cache 影响

定义和可见性不变时，前缀保持稳定。

### 工具调用历史与结果

#### 模型看到什么

assistant 调用保留其参数。结果是一行简短文本，或指明失败原因的错误文本。

#### Token 影响

每次调用保留几十个 token。

#### KV Cache 影响

仅追加；不会使已有 KV-cache 条目失效。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


- **仅支持远程服务器** — 无法通过此工具安装 stdio 服务器。
- **没有移除工具** — 用户在设置中移除失败或不需要的条目。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
