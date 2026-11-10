---
description: "用户自管的 MCP 服务器连接：Host 上的实时服务器列表与 Web 客户端中的设置分区；供添加 MCP 工具的用户和扩展该页面的维护者阅读。"
kind: "package-reference"
---

# @deepseek-ai/dsh-client-ui-mcp-connections

[English](README.md) | 中文

## 概述

本包让用户在设置中添加、编辑、启用、停用、删除和导入 MCP 服务器，无需重启。Host 半部为实时列表中每个已启用的服务器加载一个 `@deepseek-ai/dsh-mcp-client` 子插件；浏览器半部编辑该列表。设置分区仅在通用设置中的编码视图开关打开时出现。用户自带 MCP 服务器的部署应选择本包；服务器集合固定的部署直接配置 `mcp-client` 条目。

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

在 profile 中以 id `ui-mcp-connections` 挂载本包为一个条目；设置命名空间就是该条目 id。在通用设置中打开编码视图开关，然后进入 MCP 连接分区。

### 添加与编辑服务器

服务器包含名称、连接方式以及该方式对应的字段。名称允许字母、数字、`-` 和 `_`，最多 32 个字符，并成为工具前缀：工具以 `mcp__<名称>__<工具>` 出现。本地程序（stdio）需要命令、每行一个的参数、可选的工作目录和环境变量；它在这台电脑上运行，部分程序需要安装 Node.js。远程服务器（Streamable HTTP）需要 URL 和请求头。环境变量和请求头的值只能写入：保存后该行只显示已保存值，只有输入新值时才会发送。每行的开关在不删除服务器的情况下连接或断开它；删除会先请求确认。

### 导入 JSON

导入接受 Claude Desktop 风格的文档 `{ "mcpServers": { "<名称>": { "command", "args", "env" } } }`，或其裸内层对象。带 `url`（可选 `"type": "http"` 或 `"streamable-http"`）和 `headers` 的条目成为远程服务器。对话框预览将要添加的内容，并列出因已存在而跳过的名称，以及无法使用的条目。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

Host 半部导出一个函数插件，其 `Config` 含一个 volatile 的 `servers` 数组。环境变量和请求头的值带有 `secret` 角色，因此设置服务会把它们从所有到达浏览器的视图中移除，只报告哪些键持有值。在 apply 时以及每次 `loader/volatile-update` 时，一次串行的处理会为每个已启用服务器构建子配置，把其 JSON 与运行中的子插件比较，释放已删除、已停用或已变更的子插件，再用 `ctx.plugin` 加载新的。重复名称保留第一项并记录警告；启动失败的子插件会记录不含配置值的诊断，其余子插件继续运行。

浏览器半部跟随共享的设置 describe 镜像，并在描述符修订号下用 `remote.settings.mutate` 写入，再把回答折回镜像。编辑是作用于 `servers.<index>` 的路径操作；未改动的秘密值不会被重述，过期修订号会作为冲突被拒绝。该分区仅在开发者工具偏好开启时通过 `slots.inject('settings.section')` 注册，关闭时撤回。印尼语词典在此为 `id` 语言注册，而该语言由另一个包定义。Host 半部是 [`src/index.ts`](src/index.ts)；页面在 [`src/client/`](src/client/index.ts) 下。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

以下页面从本包加载的子插件进入它所编辑的设置机制。

- [mcp-client](../../mcp/mcp-client/README.zh.md)——连接一个服务器并注册其工具；负责传输、重连与工具命名。
- [settings](../../settings/settings/README.zh.md)——投影 volatile 字段、脱敏 `secret` 值并应用路径编辑。
- [ui-settings-models](../ui-settings-models/README.zh.md)——相邻的设置页面，本分区沿用其视觉语言。

-----

<a id="model-experience"></a>
## 模型体验

间接通过它加载的 `mcp-client` 子插件，后者负责模型看到的每个工具、提示词段落和结果。

#### KV Cache 影响

添加、删除、启用、停用或更改服务器会增减 `mcp__<名称>__` 工具定义，并可能使缓存复用从第一个变化的定义起失效；列表不变时请求前缀保持稳定。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>


这些限制说明该页面目前尚未提供的能力。它们是当前包约束，不是任务积压。

- **值存储在 profile 文件中**——环境变量和请求头的值写入 profile 的 `cordis.patch.yml`（仅所有者可读写的文件）；不保存在操作系统钥匙串中。
- **不支持 OAuth**——需要交互式登录的服务器无法连接；请改用静态请求头或环境变量。
- **没有实时连接状态**——页面只显示配置；启动失败的服务器记录在 Host 日志中，而不是 UI 中。
- **印尼语列表依赖另一个包**——只有挂载了定义 `id` 语言的包时，该语言才出现在选择器中。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者的工作上下文——点击展开</summary>

无。

</details>
