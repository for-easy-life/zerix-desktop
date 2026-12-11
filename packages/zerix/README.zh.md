---
description: "zerix 组地图：与上游 DeepSeek Harness 并存、仅属于 Zerix Desktop 的包，供浏览本组的用户与维护者阅读。"
kind: "package-group"
---

# packages/zerix

[English](README.md) | 中文

## 概述

zerix 组收纳只存在于 Zerix Desktop 分支的包。每个包都通过上游包的注册接口添加行为，而不是修改上游包的逻辑，因此合并新的上游标签时成本很低。目前它提供 MCP 服务器安装工具、列出 MCP 服务器的设置页面，以及会话日志导出的密钥遮蔽。

## 目录

- [包](#packages)
- [相关文档](#related-documentation)
- [Dev Note](#dev-note)

-----

<a id="packages"></a>
## 包

| 包 | 职责 | ctx key |
|---|---|---|
| [`mcp-install-via-prompt`](mcp-install-via-prompt/README.zh.md) | `install_mcp_server` 工具，经用户批准后向 `mcp-manager` 添加远程 MCP 服务器 | — |
| [`ui-mcp-servers`](ui-mcp-servers/README.zh.md) | 列出 MCP 服务器并提供连接、断开、重新连接控制的设置页面 | — |
| [`session-log-redact`](session-log-redact/README.zh.md) | 遮蔽导出会话日志中凭据存储的密钥和常见密钥模式 | `ctx.sessionLogRedact` |

-----

<a id="related-documentation"></a>
## 相关文档

- [Zerix 变更](../../ZERIX_CHANGES.md)——与上游的全部差异、每个 Zerix 包触及的上游文件以及还原方法。

-----

<a id="dev-note"></a>
## Dev Note

<details>
<summary>Working context for maintainers — click to expand</summary>

None.

</details>
