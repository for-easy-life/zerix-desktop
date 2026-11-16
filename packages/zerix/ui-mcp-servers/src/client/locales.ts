/** Copy dictionaries for the MCP Servers page. */

/** English strings (the key-set source of truth). */
export const en = {
  nav: 'MCP Servers',
  title: 'MCP Servers',
  intro: 'Apps connected to Zerix through MCP. Connect or disconnect a server, or reconnect one that stopped responding.',
  readOnly: 'The settings document is read-only in this deployment, so servers cannot be connected or disconnected here.',
  unavailable: 'MCP servers are not available in this deployment.',
  loadFailed: 'Loading MCP servers failed',
  loading: 'Loading…',
  empty: 'No MCP servers yet. Ask the agent to integrate an app, and it will add the server for you.',
  listLabel: 'MCP servers',
  transportStdio: 'Local program',
  transportHttp: 'Remote URL',
  pluginOwned: 'Managed by a plugin',
  toggle: 'Connected: {name}',
  reconnect: 'Reconnect',
  reconnectServer: 'Reconnect {name}',
  actionFailed: 'The change was not applied: {message}',
  'status.connected': 'Connected, {count} tools',
  'status.connecting': 'Connecting',
  'status.reconnecting': 'Reconnecting',
  'status.waiting-credentials': 'Waiting for credentials',
  'status.failed': 'Failed',
  'status.disabled': 'Disconnected',
  'status.closed': 'Closed',
} as const

/** Keys of the MCP Servers copy. */
export type McpServersKey = keyof typeof en

/** Simplified Chinese strings. */
export const zh: Record<McpServersKey, string> = {
  nav: 'MCP 服务器',
  title: 'MCP 服务器',
  intro: '通过 MCP 接入 Zerix 的应用。可以连接或断开服务器，或重新连接无响应的服务器。',
  readOnly: '本部署的设置文档为只读，无法在此连接或断开服务器。',
  unavailable: '本部署不提供 MCP 服务器。',
  loadFailed: '加载 MCP 服务器失败',
  loading: '加载中…',
  empty: '还没有 MCP 服务器。请让智能体集成一个应用，它会为你添加服务器。',
  listLabel: 'MCP 服务器',
  transportStdio: '本地程序',
  transportHttp: '远程 URL',
  pluginOwned: '由插件管理',
  toggle: '已连接：{name}',
  reconnect: '重新连接',
  reconnectServer: '重新连接 {name}',
  actionFailed: '更改未生效：{message}',
  'status.connected': '已连接，{count} 个工具',
  'status.connecting': '连接中',
  'status.reconnecting': '重连中',
  'status.waiting-credentials': '等待凭据',
  'status.failed': '失败',
  'status.disabled': '已断开',
  'status.closed': '已关闭',
}
