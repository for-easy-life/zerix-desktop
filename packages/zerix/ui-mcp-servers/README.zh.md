---
description: "Zerix 自有的设置页，列出 MCP 服务器及其状态，可连接、断开、重新连接，并添加、编辑、导入和删除远程服务器；供 Zerix 用户与 Web 客户端维护者阅读。"
kind: "package-reference"
---

# @deepseek-ai/dsh-zerix-ui-mcp-servers

[English](README.md) | 中文

## 概述

打开 **设置 → MCP 服务器**（印尼语：**Server MCP**），可以看到 `mcp-manager` 插件运行的每个 MCP 服务器、其状态，以及用于连接或断开的开关。**添加服务器**、**导入 JSON** 以及每行的**编辑**和**删除**用于管理远程（URL）服务器；智能体也可通过 `install_mcp_server` 添加。本地程序服务器请在配置文件中设置。本包仅属于 Zerix，上游没有对应包。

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

web-app bundle 以 `ui-mcp-servers` 挂载该插件。该分区位于内置分区之后、**高级**之上，Host 提供 `mcp-manager` 后才会出现。

每行显示服务器名称、类型（**本地程序**、**远程 URL** 或**由插件管理**）、状态徽标，以及端点 URL 或命令。请求头的值、环境变量的值和命令参数从不显示。徽标为**已连接，N 个工具**、**连接中**、**重连中**、**等待凭据**、**失败**、**已断开**或**已关闭**，服务器报告过错误时后面附最近一次错误文本。

开关把 `servers.<name>.enabled` 写入 `mcp-manager` 设置。**重新连接**会重建连接，仅对已启用的服务器显示。由插件注册的服务器不能切换或重新连接，只读显示；设置文档只读时，所有开关均禁用。没有服务器时，页面提示用户让智能体集成一个应用。

**添加服务器**需要名称（字母、数字、`_`、`-`，最多 32 个字符，且未被占用）、`http(s)` URL 和请求头。**导入 JSON** 会逐条预览粘贴的 `{ "mcpServers": { … } }` 文档（Claude Desktop 格式）：带 `command` 的条目和已被占用的名称会被跳过并给出说明，其余条目一次写入。**编辑**修改远程服务器的 URL 和请求头，不改动其他字段（超时、`enabled`），名称不可改。**删除**需要确认，并移除 `servers.<name>`。

标记为**机密**的请求头（`Authorization` 以及名称含 key、token、secret、password 的请求头默认开启）保存在凭据库的 `MCP_<NAME>_<HEADER>` 下，条目中只保留 `${credential:REF}`，`Bearer` 前缀留在模板之外。机密值不会再次显示：编辑时显示 **•••• 已保存** 和**替换**。凭据保存失败时，条目不会写入。所有写入都指向 `mcp-manager` 命名空间的 `servers.<name>`。

-----

<a id="understand-the-implementation"></a>
## 理解实现

<details>
<summary>实现细节——点击展开</summary>

Host 一侧是空的 `apply`，只是让包拥有一个 Loader 行，供客户端模块系统为浏览器一侧提供服务。`McpServersController` 合并两路输入：`remote.mcpManager.watch` 推送的完整服务器列表，以及共享设置 describe 镜像中的 `mcp-manager` 命名空间，后者提供传输类型、URL、命令、`enabled` 和写入修订号。`model.ts` 把状态联合类型映射为徽标，并构造 `enabled` 写入。`server-form.ts` 是表单模型：名称和 URL 校验、请求头到凭据的映射、添加、编辑和删除操作，以及导入解析。控制器用 `remote.credentials.set` 保存每个机密，再把所有操作放进一次 `remote.settings.mutate` 发送，并把结果折回镜像；保存失败后不会写入任何条目。同一时间只执行一个操作。本包使用 `dsh-api-remotes`，由它挂载 `mcpManager` 和 `credentials` Remote。

</details>

-----

<a id="further-exploration"></a>
## 进一步探索

- [mcp-manager](../../mcp/mcp-manager/README.zh.md)——本页使用的服务器列表、`restart` 和设置命名空间。
- [mcp-install-via-prompt](../mcp-install-via-prompt/README.zh.md)——添加本页所列服务器的工具。
- [ui-settings](../../client/ui-settings/README.zh.md)——设置分区 slot 与 describe 镜像。

-----

<a id="model-experience"></a>
## 模型体验

无，本包是浏览器侧的设置界面，不注册任何模型面。

#### KV 缓存影响

无；本包既不组装也不发送提供方请求。

## 已知限制与延期工作

<a id="known-limitations-and-deferred-work"></a>

- **仅限远程服务器**——添加、导入和编辑从不创建或修改 `stdio` 服务器，对它们编辑按钮禁用；本地程序服务器请在配置文件中定义。
- **凭据比服务器存活更久**——删除不会移除该服务器请求头的凭据引用，仅标点不同的名称（`a-b`、`a_b`）会生成相同的引用。

<a id="dev-note"></a>
### 开发备注

<details>
<summary>维护者工作上下文——点击展开</summary>

无。

</details>
