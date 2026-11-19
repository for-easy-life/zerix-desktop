/**
 * Bahasa Indonesia strings for the MCP Servers page, registered through the
 * language-pack mechanism (`locale.register(ns, 'id', dict)`). Missing keys
 * fall back to English through the `id` language definition.
 */
import type { McpServersKey } from './locales.ts'

/** Indonesian dictionary of the `settings.mcpServers` namespace. */
export const indonesianMcpServers: Readonly<Record<McpServersKey, string>> = {
  nav: 'Server MCP',
  title: 'Server MCP',
  intro: 'Aplikasi yang terhubung ke Zerix lewat MCP. Hubungkan atau putuskan server, atau sambungkan ulang server yang berhenti merespons.',
  readOnly: 'Dokumen pengaturan bersifat baca-saja di lingkungan ini, jadi server tidak bisa dihubungkan atau diputus dari sini.',
  unavailable: 'Server MCP tidak tersedia di lingkungan ini.',
  loadFailed: 'Gagal memuat server MCP',
  loading: 'Memuat…',
  empty: 'Belum ada server MCP. Minta agen untuk mengintegrasikan sebuah aplikasi, dan agen akan menambahkan servernya.',
  listLabel: 'Server MCP',
  transportStdio: 'Program lokal',
  transportHttp: 'URL jarak jauh',
  pluginOwned: 'Dikelola oleh plugin',
  toggle: 'Terhubung: {name}',
  reconnect: 'Sambungkan ulang',
  reconnectServer: 'Sambungkan ulang {name}',
  actionFailed: 'Perubahan tidak diterapkan: {message}',
  'status.connected': 'Terhubung, {count} alat',
  'status.connecting': 'Menghubungkan',
  'status.reconnecting': 'Menyambung ulang',
  'status.waiting-credentials': 'Menunggu kredensial',
  'status.failed': 'Gagal',
  'status.disabled': 'Terputus',
  'status.closed': 'Ditutup',
}
