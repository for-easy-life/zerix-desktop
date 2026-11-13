# Perubahan Zerix Desktop dari Upstream DeepSeek Harness

Dokumen ini mencatat semua yang disembunyikan (hide) atau diubah di Zerix Desktop dibanding upstream DeepSeek Harness. Tujuannya: siapa pun yang sync upstream, debug, atau mau mengembalikan fitur tahu persis apa yang sengaja dimatikan, di mana, dan kenapa.

## Aturan

- Setiap PR yang menyembunyikan atau mengubah perilaku/tampilan upstream **wajib** menambah atau memperbarui entri di dokumen ini dalam PR yang sama.
- Hide dilakukan di sisi consumer (berhenti me-render slot, memfilter id, atau komponen `return null`). Registrasi plugin, kontrak slot, data, dan ekspor upstream dibiarkan, supaya fitur bisa dikembalikan dengan satu perubahan kecil dan diff terhadap upstream tetap minim.
- Format entri: apa yang disembunyikan/diubah, lokasi kode, apa yang tetap ada, cara mengembalikan, dan PR.

## Fitur yang disembunyikan

### Baris "Provider / model" di dialog Turn usage

- **Yang di-hide:** baris `Provider / model` (contoh `deepseek-official/deepseek-v4-flash`) di dialog yang terbuka dari pill "Usage … tok" pada tiap balasan AI.
- **Lokasi:** `packages/client/ui-chat/src/client/chat/TurnUsagePanel.tsx` tidak lagi me-render `usage.routes`.
- **Yang tetap ada:** field `TurnTokenUsage.routes` tetap terisi di kontrak; locale key `message.turnUsage.model` (en/zh/id) dan class `.route` di `stat-dialog.module.css` dibiarkan; baris lain (Cache hit, Uncached input, Cached input, Cache write, Output) tidak berubah.
- **Cara mengembalikan:** render lagi `usage.routes` di `<dl data-turn-usage-details>`.
- **PR:** #82.

### Badge "1017" di samping DeepSeek-V4.1-Flash

- **Yang di-hide:** badge rilis sementara upstream `1017` di pemilih model composer (tombol, baris model saat ini, dan opsi model).
- **Lokasi:** row `ui-deepseek-model-label-1017` di `packages/bundle/web-app/cordis.patch.yml` diberi `disabled: true`.
- **Yang tetap ada:** paket `@deepseek-ai/dsh-client-ui-deepseek-model-label-1017` dan registrasinya di bundle; e2e `apps/web/tests/deepseek-model-label-1017.e2e.ts` menyalakan lagi row itu lewat overlay supaya plugin tetap teruji.
- **Cara mengembalikan:** hapus `disabled: true` dari row tersebut.
- **PR:** CORE-60.

### Tombol 👍/👎 per balasan AI

- **Yang di-hide:** aksi rating per pesan asisten.
- **Lokasi:** `packages/client/ui-chat/src/client/chat/TurnTailNodeView.tsx` tidak me-render slot `conversation.chat.assistant-actions` (satu-satunya occupant: `ui-message-feedback`).
- **Yang tetap ada:** plugin `ui-message-feedback`, dialognya, dan slash command `/feedback`.
- **Cara mengembalikan:** render lagi slot `conversation.chat.assistant-actions` di `TurnTailNodeView`.
- **PR:** #79.

### Badge "Preview" di hero sesi baru

- **Yang di-hide:** chip "Preview" di hero.
- **Lokasi:** `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx`; rule CSS `.previewBadge` dan locale key `hero.preview` ikut dihapus.
- **Cara mengembalikan:** tambahkan lagi badge, CSS, dan locale key dari upstream.
- **PR:** #79.

### Dropdown agent preset ("Standard mode") di composer sesi baru

- **Yang di-hide:** pemilih preset di sebelah "Default workspace".
- **Lokasi:** `packages/client/ui-conversation/src/client/skeleton/ConversationContent.tsx` tidak me-render slot `conversation.hero.agentPreset`.
- **Yang tetap ada:** plugin `ui-agent-preset` dan kontrak slot; sesi baru memakai preset default; label preset di header sesi tetap tampil.
- **Cara mengembalikan:** render lagi `renderSlot('conversation.hero.agentPreset')`.
- **PR:** #79.

### Section Settings "Agent presets" dan "Built-in plugins"

- **Yang di-hide:** entri nav `agent-presets` dan `plugins` di Settings.
- **Lokasi:** `HIDDEN_SECTION_IDS` di `packages/client/ui-settings-general/src/client/index.ts`.
- **Yang tetap ada:** kedua section tetap ter-register di plugin pemiliknya.
- **Cara mengembalikan:** hapus id dari `HIDDEN_SECTION_IDS`.
- **PR:** #58 (`plugins`), #79 (`agent-presets`).

### Panel sidebar "Plugins"

- **Yang di-hide:** panel Plugins di bawah "New Session".
- **Lokasi:** filter `options.id !== 'plugins'` di `packages/client/ui-sidebar/src/client/index.ts`.
- **Cara mengembalikan:** hapus filter tersebut.
- **PR:** #58.

### Tombol "Open configuration file" di header Settings

- **Yang di-hide:** aksi buka file konfigurasi di sebelah tombol tutup Settings.
- **Lokasi:** `packages/client/ui-settings-general/src/client/SettingsDocumentAction.tsx` mengembalikan `null`.
- **Cara mengembalikan:** kembalikan isi komponen dari upstream.
- **PR:** #58.

### Tombol "More" (view options) di Workspaces

- **Yang di-hide:** menu opsi tampilan di atas header Workspaces.
- **Lokasi:** `ViewOptionsMenu` di `packages/client/ui-workspace/src/client/rows/WorkspaceBrowser.tsx` mengembalikan `null`.
- **Cara mengembalikan:** kembalikan isi komponen dari upstream.
- **PR:** #58.

### Provider BYOK `deepseek-official` dan aksi kelola provider di Settings > Models

- **Yang di-hide:** provider BYOK `deepseek-official` di Settings > Models dan di dropdown pemilihan model chat; tombol Edit/Delete di baris provider; blok "Add model provider".
- **Lokasi:** `packages/client/ui-settings-models/src/client/` dan `packages/client/ui-model-selection/src/client/ModelSelect.tsx` (filter `group.id !== 'deepseek-official'`).
- **Yang tetap ada:** Zerix Account (diurutkan pertama) dan custom host.
- **Cara mengembalikan:** hapus filter `deepseek-official` dan kembalikan tombol/blok dari upstream.
- **PR:** #58.

## Perilaku yang diubah

### Skill proyek dibaca dari `.zrx/skills`, bukan `.dsh/skills`

- **Yang diubah:** root skill per proyek (source `project-dsh`, rank 100) sekarang `<projectRoot>/.zrx/skills`. Sebelumnya `<projectRoot>/.dsh/skills`, folder yang sama dengan yang dibaca DeepSeek Harness, sehingga skill DeepSeek Harness di sebuah proyek ikut termuat di Zerix.
- **Lokasi:** `packages/skill/skill-filesystem/src/index.ts`.
- **Yang tetap ada:** id source `project-dsh`, rank, dan root lain (`<projectRoot>/.agents/skills`, `~/.zrx/skills`, `~/.agents/skills`). `.agents/skills` memang sengaja dipakai bersama antar-tool agent.
- **Cara mengembalikan:** ganti lagi path ke `.dsh/skills`.
- **PR:** CORE-60.

### Model Foreasylife Account: nama Zerix dan fallback hanya Zerix Basic

- **Yang diubah:**
  - Row `llm-deepseek-account` di `packages/bundle/base/cordis.patch.yml` memberi `modelOverrides` nama `deepseek-flash` → "Zerix Basic" dan `deepseek-v4-pro` → "Zerix Pro". Sebelumnya, kalau `GET /models` gagal (misalnya error sesaat saat aplikasi pertama dibuka), desktop memakai katalog bawaan upstream dengan nama "DeepSeek-V4.1-Flash" dan "DeepSeek-V4-Pro" selama 10 menit (`modelsMaxAgeMs`).
  - Row yang sama memberi `fallbackModels: [deepseek-flash]`, jadi selama listing belum termuat picker hanya menawarkan Zerix Basic. Zerix Pro dimatikan di server, dan listing server juga tidak menyertakan model yang dimatikan di Admin > Models.
  - `fallbackModels` adalah opsi baru di `packages/llm/llm-deepseek-account` (`src/config.ts`, `src/resolve-catalog.ts`, `src/index.ts`, README en/zh). Upstream tidak punya opsi ini; tanpa opsi itu, katalog fallback selalu berisi semua model bawaan.
- **Yang tetap ada:** id model, katalog bawaan di `packages/llm/llm-deepseek/src/models.ts`, dan provider BYOK `deepseek-official` (nama upstream tetap). Model yang tidak ada di `fallbackModels` tetap bisa di-resolve, jadi pilihan tersimpan (misalnya Zerix Pro) tetap dikirim ke server dan mendapat pesan error dari server.
- **Efek samping:** override nama juga menang atas nama dari listing server, jadi mengganti nama di Admin > Models baru terlihat di desktop setelah override ini diubah dan build baru dirilis. Kalau Zerix Pro diaktifkan lagi, Pro muncul lewat listing server, tetapi tidak muncul di fallback sampai `fallbackModels` diubah.
- **Cara mengembalikan:** hapus `modelOverrides` dan `fallbackModels` dari row tersebut. Untuk menghapus opsinya sekalian, kembalikan ketiga file `llm-deepseek-account` dari upstream.
- **PR:** CORE-60.

## Fitur baru (tidak ada di upstream)

### Settings "Koneksi MCP" (kelola server MCP dari aplikasi)

- **Apa:** section Settings baru untuk tambah, edit, hapus, dan import JSON server MCP (stdio seperti `npx`, dan Streamable HTTP). Server jalan langsung tanpa restart lewat plugin hub yang memuat `@deepseek-ai/dsh-mcp-client` upstream sebagai child per server. Field secret (env/header) ditandai secret dan disimpan di `cordis.patch.yml` profil (bukan keychain). Section hanya tampil kalau toggle "Tampilkan tampilan coding" (developer tools) di Settings → Umum aktif (default aktif).
- **File milik Zerix (aman saat merge upstream):** `packages/client/ui-mcp-connections/**`.
- **File upstream yang disentuh (titik konflik):**
  - `packages/bundle/web-app/cordis.patch.yml`: row baru `ui-mcp-connections` (`@deepseek-ai/dsh-client-ui-mcp-connections`) setelah `ui-brand-official`.
  - `packages/bundle/web-app/package.json`: dependency `@deepseek-ai/dsh-client-ui-mcp-connections` (`workspace:*`).
  - `packages/client/README.md`: satu baris tabel untuk `ui-mcp-connections/`.
  - `packages/client/README.zh.md`: baris tabel yang sama dalam bahasa Chinese.
  - `packages/client/README.i18n.yaml`: hash `/client-web-gui-browser-half/packages` (en dan zh) diperbarui mengikuti tabel.
  - `packages/preset/agent-preset/skills/cordis-composition-reference/references/packages.md`: baris paket `ui-mcp-connections` ditambahkan.
  - `pnpm-lock.yaml`: entri importer untuk paket baru.
  - `scripts/package-dependency-policy.ts`: `@deepseek-ai/dsh-mcp-client` ditambahkan ke `PEER_REQUIRED_HOST_EXPORTS` (`apply`, `Config`, `inject`, `name`) supaya satu registry `serverName` dipakai bersama.
  - `scripts/verify-package-readme-model-experience.ts`: entri `packages/client/ui-mcp-connections` (`kind: 'indirect'`) di `SENTENCE_MODEL_EXPERIENCE`.
  - `tsconfig.base.json`: path alias `@deepseek-ai/dsh-client-ui-mcp-connections`.
  - `tsconfig.client.json`: reference ke `ui-mcp-connections/tsconfig.client.json`.
  - `tsconfig.host.json`: reference ke `ui-mcp-connections/tsconfig.host.json`.
- **Cara mengembalikan:** hapus baris di `packages/bundle/web-app/cordis.patch.yml` + dependency di `packages/bundle/web-app/package.json`, lalu package-nya.
- **PR:** CORE-82 (nomor PR menyusul).

## Perubahan lain dari upstream

Ringkasan per PR. Detail ada di PR masing-masing.

- **Brand dan identitas:** produk dan shell berganti nama jadi Zerix Desktop (#16, #46, #64); teks DeepSeek yang terlihat user diganti Zerix (#59, #66, #67); paket library di-scope-rename ke `@foreasylife/zerix-*` (#48); paket provider memakai identitas Zerix (#51); profile, manifest, dan application identifier diganti (#53); URL scheme `zerix`, `zerix-app`, `zerix-resource` menggantikan scheme `dsh` (#56); nama executable `zerix` dengan alias `zrx` (#60, #62); slogan hero jadi "For an Easier Life" (#70); logo sidebar dan sesi kosong memakai simbol For Easy Life (#78).
- **Bahasa:** bahasa produk hanya English (default) dan Bahasa Indonesia; Chinese di runtime dihapus (#55); lapisan dokumen Chinese dihapus dari repo (#54).
- **Akun, model, dan layanan:** Foreasylife Account diarahkan ke `foreasy.life` secara default (#68); plan Zerix ditampilkan dan paket/kredit dijual lewat Subscribe (#71); provider opencode diaktifkan untuk inference BYOK (#61); origin Platform dan inference dipilih saat build (#76); web search lewat proxy akun secara default (#77).
- **Feedback:** menu More → Feedback membuka form Jira Zerix apa adanya, tanpa prefill uid/versi/device; sebelumnya membuka form Feishu DeepSeek (#79).
- **Distribusi:** target packaging MSIX (#65); paket Store memakai akun Partner Center For Easy Life (#74); target minimum Windows 10 1809 untuk MSIX (#80); rilis 0.3.0-rc.1, 0.3.0-rc.2, 0.3.0 (#73, #75).
- **Repo dan legal:** semua workflow GitHub Actions dihapus (#12); baseline legal dan atribusi (#44); dokumen root dan template GitHub Zerix (#42); pedoman merek Zerix (#45, #52).
