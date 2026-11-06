/** Locale bundles for the agent-preset hero chip, header label, and management section. */

import { guideEn, guideId, guideZh, type PresetGuideKey } from './guide-locales.ts'

/** Locale keys these surfaces render. */
export type AgentPresetSettingsKey =
  | PresetGuideKey
  | 'builtInGroup'
  | 'customGroup'
  | 'seatHint'
  | 'headerHint'
  | 'nav'
  | 'sectionIntro'
  | 'setDefault'
  | 'view'
  | 'presetStandardName'
  | 'presetStandardDescription'
  | 'presetPtcName'
  | 'presetPtcDescription'
  | 'presetMinimalName'
  | 'presetMinimalDescription'
  | 'presetCordisName'
  | 'presetCordisDescription'
  | 'inUse'
  | 'noDescription'
  | 'brokenBadge'
  | 'switchRefused'
  | 'standardUnavailable'
  | 'close'
  | 'creatorDraft'
  | 'createPlugin'
  | 'createPluginDescription'
  | 'createPluginChecking'
  | 'createPluginUnavailable'
  | 'createPluginMissing'

/** English copy. */
export const en: Record<AgentPresetSettingsKey, string> = {
  ...guideEn,
  builtInGroup: 'Built-in', customGroup: 'Custom',
  sectionIntro: 'Choose the agent’s tools and how it works. Use Standard mode for everyday tasks, or Creator mode to add capabilities to DSH.',

  seatHint: 'Choose the agent preset for your new task',
  headerHint: 'The agent preset chosen when this task started',
  nav: 'Agent presets',

  setDefault: 'Set as new task default',
  view: 'View configuration',

  presetStandardName: 'Standard mode',
  presetStandardDescription:
    'Work with code, files, and information. Suitable for most tasks, with search, editing, terminal commands, and other tools available as needed.',
  presetPtcName: 'PTC mode',
  presetPtcDescription:
    'Includes all Standard mode capabilities. Better suited to tasks that call tools in batches and then filter, organize, deduplicate, count, or summarize the results.',
  presetMinimalName: 'Minimal mode',
  presetMinimalDescription:
    'The agent uses a terminal and image reading, with context compaction. Useful for testing and comparing its basic performance.',
  presetCordisName: 'Creator mode',
  presetCordisDescription:
    'Customize DSH through conversation. Let the agent write plugins that add features or UI, or combine tools and prompts to create your own mode.',

  inUse: 'New task default',

  noDescription: 'No description.',
  brokenBadge: 'Failed to load',

  switchRefused: 'Could not switch to {name}: {reason}',
  standardUnavailable: 'Standard mode is unavailable. Restore it or choose another available mode.',

  close: 'Close',

  creatorDraft: 'Let the agent help me create a preset',
  createPlugin: 'Let the agent create a plugin',
  createPluginDescription: 'Enter Creator mode and make your own DSH plugin',
  createPluginChecking: 'Checking whether Creator mode is available',
  createPluginUnavailable: 'Temporarily unavailable. Reopen this menu to retry',
  createPluginMissing: 'Creator mode is not included in this configuration',

}

/** Indonesian copy. */
export const id: Record<AgentPresetSettingsKey, string> = {
  ...guideId,
  builtInGroup: 'Bawaan', customGroup: 'Kustom',
  sectionIntro: 'Pilih alat agen dan cara kerjanya. Gunakan mode Standar untuk tugas sehari-hari, atau mode Kreator untuk menambahkan kemampuan ke DSH.',

  seatHint: 'Pilih preset agen untuk tugas baru Anda',
  headerHint: 'Preset agen yang dipilih saat tugas ini dimulai',
  nav: 'Preset agen',

  setDefault: 'Jadikan default tugas baru',
  view: 'Lihat konfigurasi',

  presetStandardName: 'Mode Standar',
  presetStandardDescription:
    'Bekerja dengan kode, file, dan informasi. Cocok untuk sebagian besar tugas, dengan pencarian, pengeditan, perintah terminal, dan alat lain yang tersedia sesuai kebutuhan.',
  presetPtcName: 'Mode PTC',
  presetPtcDescription:
    'Mencakup semua kemampuan mode Standar. Lebih cocok untuk tugas yang memanggil alat secara massal lalu menyaring, merapikan, menghapus duplikat, menghitung, atau merangkum hasilnya.',
  presetMinimalName: 'Mode Minimal',
  presetMinimalDescription:
    'Agen menggunakan terminal dan pembacaan gambar, dengan pemadatan konteks. Berguna untuk menguji dan membandingkan kinerja dasarnya.',
  presetCordisName: 'Mode Kreator',
  presetCordisDescription:
    'Sesuaikan DSH lewat percakapan. Minta agen menulis plugin yang menambahkan fitur atau UI, atau gabungkan alat dan prompt untuk membuat mode Anda sendiri.',

  inUse: 'Default tugas baru',

  noDescription: 'Tidak ada deskripsi.',
  brokenBadge: 'Gagal memuat',

  switchRefused: 'Tidak dapat beralih ke {name}: {reason}',
  standardUnavailable: 'Mode Standar tidak tersedia. Pulihkan mode tersebut atau pilih mode lain yang tersedia.',

  close: 'Tutup',

  creatorDraft: 'Minta agen membantu saya membuat preset',
  createPlugin: 'Minta agen membuat plugin',
  createPluginDescription: 'Masuk ke mode Kreator dan buat plugin DSH Anda sendiri',
  createPluginChecking: 'Memeriksa apakah mode Kreator tersedia',
  createPluginUnavailable: 'Sementara tidak tersedia. Buka kembali menu ini untuk mencoba lagi',
  createPluginMissing: 'Mode Kreator tidak disertakan dalam konfigurasi ini',

}

/** Simplified Chinese copy. */
export const zh: Record<AgentPresetSettingsKey, string> = {
  ...guideZh,
  builtInGroup: '内置', customGroup: '自定义',
  sectionIntro: '选择 Agent 的工具和工作方式。日常任务用「标准模式」，扩展 DSH 的能力用「创造模式」。',

  seatHint: '选择新任务使用的 Agent 预设',
  headerHint: '本任务的 Agent 预设，在任务开始时确定',
  nav: 'Agent 预设',

  setDefault: '设为新任务默认',
  view: '查看配置',

  presetStandardName: '标准模式',
  presetStandardDescription: '处理代码、文件和资料，适合大多数任务。Agent 会按需使用检索、编辑和终端等工具。',
  presetPtcName: 'PTC 模式',
  presetPtcDescription: '包含标准模式的所有能力，更适合批量调用工具，并对结果进行筛选、整理、去重、统计或汇总的任务。',
  presetMinimalName: '极简模式',
  presetMinimalDescription: 'Agent 使用终端和图片读取工具，并支持上下文压缩，适合测试和对比其基础表现。',
  presetCordisName: '创造模式',
  presetCordisDescription: '用对话定制 DSH：让 Agent 编写插件，添加新功能或界面；也能组合工具和提示词，创建自己的模式。',

  inUse: '新任务默认',

  noDescription: '暂无描述。',
  brokenBadge: '加载失败',

  switchRefused: '无法切换到「{name}」：{reason}',
  standardUnavailable: '标准模式不可用，请恢复该模式或选择其他可用模式。',

  close: '关闭',

  creatorDraft: '让 Agent 帮我创建预设模式',
  createPlugin: '让 Agent 创建插件',
  createPluginDescription: '进入创造模式，制作属于你的 DSH 插件',
  createPluginChecking: '正在确认创造模式是否可用',
  createPluginUnavailable: '暂时不可用，请重新打开菜单重试',
  createPluginMissing: '当前配置未提供创造模式',

}

// The resolution itself is the shared fold in `dsh-agent-preset-registry/display`,
// re-exported here so every surface in this plugin reads one path; the
// Settings plugin list inlines the same fold over this plugin's dictionaries.
export { isBuiltInPreset, presetDisplayText } from '@deepseek-ai/dsh-agent-preset-registry/display'
export type { PresetDisplaySource, PresetDisplayText } from '@deepseek-ai/dsh-agent-preset-registry/display'
