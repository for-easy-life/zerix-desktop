# Perubahan Zerix Desktop dari Upstream DeepSeek Harness

Dokumen ini mencatat **semua** perbedaan Zerix Desktop dibanding upstream DeepSeek Harness: yang disembunyikan (hide), yang diubah, dan fitur baru yang tidak ada di upstream. Tujuannya: saat merge tag DSH berikutnya, siapa pun tahu persis file mana yang milik Zerix, file upstream mana yang kita sentuh, dan konflik mana yang harus dipertahankan versi Zerix-nya. Juga untuk debug atau mengembalikan fitur.

## Aturan

- Setiap PR yang menyembunyikan, mengubah, atau **menambah fitur baru** **wajib** menambah atau memperbarui entri di dokumen ini dalam PR yang sama.
- Untuk fitur baru, pisahkan **file baru milik Zerix** (aman, tidak bentrok dengan upstream) dari **file upstream yang disentuh** (titik rawan konflik saat merge tag DSH), dan jelaskan apa yang ditambahkan di tiap file upstream itu.
- **Tambahan Zerix selalu di paling bawah.** Di file upstream, kode Zerix ditaruh di paling bawah blok yang relevan atau sebagai satu blok utuh, jangan diselipkan di tengah kode upstream:
  - key baru di akhir objek (kamus locale, `DESKTOP_IPC`, dll.);
  - registrasi baru di akhir `apply()`;
  - import baru di baris tersendiri di akhir daftar import;
  - logika di satu blok yang diberi komentar `// Zerix: ...`.

  Baris upstream jangan diubah kalau bisa ditambah di bawahnya. UI tambahan Zerix juga tampil di paling bawah (misalnya `order` lebih besar dari semua row upstream). Saat sync tag DSH, posisi ini **dipertahankan**: upstream masuk di atas, tambahan Zerix tetap di paling bawah. Dengan begitu konflik merge cuma muncul di ujung blok dan gampang diselesaikan.
- **Pengaturan khusus Zerix masuk ke section Settings "Lanjutan"** (en "Advanced", zh "高级"; id `advanced`, `order: 1000`, jadi paling bawah di menu Settings). Section ini cuma berisi pengaturan baru di luar bawaan DSH. Jangan taruh pengaturan Zerix di section upstream (General, Models, dll.). Setiap pengaturan di sini wajib punya teks dalam 3 bahasa: `en`, `zh`, dan `id` (`ui-brand-official/src/client/locale-id.ts`).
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

### Skema deeplink `zerix://` menggantikan `dsh://`

- **Yang diubah:** Zerix Desktop mendaftarkan skema URL `zerix` dan tidak lagi mendaftarkan `dsh`, karena instalasi DeepSeek Harness upstream juga mengklaim `dsh` dan keduanya akan berebut. `zerix://open` berperilaku seperti `dsh://open` sebelumnya (menampilkan jendela, tetap menunggu pemeriksaan kredensial/welcome).
- **Lokasi:** `apps/desktop/src/main.ts` (`setAsDefaultProtocolClient`, handler `open-url`), `apps/desktop/scripts/electron-builder-config.mjs` dan `apps/desktop/electron-builder.config.d.mts` (protocols), `apps/desktop/scripts/development-app.ts` (`CFBundleURLSchemes`), `apps/desktop/README.md`/`README.zh.md`.
- **Yang tetap ada:** perintah CLI `dsh`, prefix IPC `dsh-desktop:`, path `.dsh`, nama paket, dan prefix artefak `deepseek-harness-`. Hanya skema URL yang berubah.
- **Efek samping:** link `dsh://open` (misalnya dari halaman penyelesaian login platform) tidak lagi membuka Zerix; halaman itu harus memakai `zerix://open`.
- **Cara mengembalikan:** ganti `zerix` kembali ke `dsh` di file-file di atas.
- **PR:** CORE-85 (nomor PR menyusul).

## Fitur baru (tidak ada di upstream)

### Toggle "Biarkan komputer tetap menyala" (keep awake)

- **Yang ditambah:** toggle di Settings → **Lanjutan** (section baru `advanced`, `order: 1000`, isinya baru toggle ini), default mati. Section Lanjutan cuma muncul di app desktop. Kalau ON, OS ditahan supaya tidak idle-sleep selama Zerix terbuka; setting power plan OS tidak diubah. Di macOS/Linux layar tetap boleh mati; di Windows layar ikut ditahan menyala (lihat di bawah). Di Windows lewat `SetThreadExecutionState(ES_CONTINUOUS | ES_SYSTEM_REQUIRED | ES_DISPLAY_REQUIRED)` via `koffi` (request kategori `SYSTEM` + `DISPLAY`). `DISPLAY` ditambah karena di laptop Modern Standby yang pakai baterai, Windows memutus request `SYSTEM`/`EXECUTION` ~5 menit setelah sleep timeout, sedangkan request `DISPLAY` tidak diputus; keputusan Aziz: selalu aktif di Windows, tanpa opsi tambahan, karena user awam, karena `powerSaveBlocker` `prevent-app-suspension` di Windows hanya jadi request `EXECUTION` yang tidak menahan sleep di laptop Modern Standby; kalau `koffi` gagal di-load, fallback ke `powerSaveBlocker`. macOS/Linux tetap Electron `powerSaveBlocker` `prevent-app-suspension`. Ada warning saat ON (baterai lebih boros, tutup lid tetap sleep, di Windows layar juga tetap menyala). Status disimpan di `<userData>/desktop/keep-awake.json` dan dilepas saat app keluar. Hanya muncul di app desktop, tidak di web.
- **File baru milik Zerix:** `apps/desktop/src/keep-awake.ts`, `apps/desktop/tests/keep-awake.spec.ts`, `packages/client/ui-settings-general/src/client/KeepAwakeRow.tsx`, `KeepAwakeRow.module.css`, `AdvancedSection.tsx`, `AdvancedSection.module.css`.
- **File upstream yang disentuh (cek saat merge tag DSH):**
  - `apps/desktop/src/ipc.ts`: channel `keepAwakeGet`/`keepAwakeSet` di akhir `DESKTOP_IPC`, field `keepAwake` di akhir `DshDesktopProductApi`.
  - `apps/desktop/src/preload-app.ts`: objek `keepAwake` di akhir `createProductApi()`.
  - `apps/desktop/src/main.ts`: import `powerSaveBlocker` + `DesktopKeepAwake` + `loadWindowsExecutionStateBlocker`; satu blok `// Zerix: keep-awake` berisi pemilihan blocker per platform, konstruksi service + `will-quit` dispose, dan dua `ipcMain.handle`.
  - `apps/desktop/package.json` + `pnpm-lock.yaml`: `koffi` 3.1.1 pindah dari `devDependencies` ke `dependencies` (supaya ikut ke paket rilis dan lolos cek packaged-imports bundle main). File `.node`-nya sudah tercakup pola `asarUnpack` yang ada.
  - `packages/client/ui-settings-general/src/client/index.ts`: import di akhir daftar import, dan blok `// Zerix` di akhir `apply()` yang mendaftarkan section `settings.section` id `advanced` (pakai carrier sendiri `keepAwakeCarrier`). Baris upstream nggak diubah.
  - `packages/client/ui-settings-general/src/types.ts`: interface `DesktopKeepAwakeBridge`.
  - `packages/client/ui-settings-general/src/client/locales.ts`: key `keepAwake.*` dan `advanced.nav` di akhir objek `en` dan `zh`.
  - Test: `apps/desktop/tests/update-presentation.spec.ts`, `packages/client/ui-settings-general/tests/apply.client.spec.ts`, `components.client.spec.tsx`.
- **Milik Zerix (bukan upstream):** `packages/client/ui-brand-official/src/client/locale-id.ts` berisi key `keepAwake.*` dan `advanced.nav` ("Lanjutan") versi Indonesia.
- **Cara menghapus:** hapus file baru di atas, lalu buang tambahan di tiap file upstream yang disentuh.
- **PR:** #85.

### Toggle "Jalankan Zerix saat komputer menyala" (run at login)

- **Yang ditambah:** toggle di Settings → **Lanjutan**, tepat di bawah keep-awake, default ON. Default ON diterapkan sekali saja lewat marker `<userData>/desktop/startup.json` (`{ "defaultApplied": true }`, baru ditulis setelah dibaca ulang dan terbukti aktif atau diblokir user; kalau belum, dicoba lagi di launch berikutnya), jadi pilihan OFF dari user bertahan setelah restart dan update. Hanya Windows: NSIS lewat `app.setLoginItemSettings` dengan argumen `--zerix-hidden` (saat dijalankan karena login, Zerix langsung mulai tersembunyi di tray; window baru muncul lewat tray atau saat Zerix dibuka lagi); MSIX Store lewat `StartupTask` `SlackStartup` di manifest (`appx.addAutoLaunchExtension`, TaskId di-hardcode electron-builder 26) yang dibaca/diubah lewat helper PowerShell WinRT. Jalur MSIX belum diverifikasi di paket MSIX asli. Kalau user mematikannya di Windows Settings (`DisabledByUser`), app tidak bisa menyalakannya lagi: switch dikunci, tampil catatan dan tombol yang membuka `ms-settings:startupapps`. macOS/dev build: baris tampil tapi switch nonaktif. Docker/web: section Lanjutan tidak tampil (tidak berubah).
- **File baru milik Zerix:** `apps/desktop/src/zerix-startup.ts`, `apps/desktop/tests/zerix-startup.spec.ts`, `packages/client/ui-settings-general/src/client/StartupRow.tsx` (memakai ulang `KeepAwakeRow.module.css`).
- **File upstream yang disentuh (cek saat merge tag DSH):**
  - `apps/desktop/src/ipc.ts`: channel `startupGet`/`startupSet`/`startupOpenSettings` di akhir `DESKTOP_IPC`, field `startup` di akhir `DshDesktopProductApi`, dan interface `DesktopStartupState` di akhir file (ditaruh di sini karena `ipc.ts`/`preload-app.ts` masuk project client dan tidak boleh meng-import modul main-process `zerix-startup.ts`).
  - `apps/desktop/src/preload-app.ts`: objek `startup` di akhir `createProductApi()`, `import type` `DesktopStartupState` dari `./ipc.ts` di akhir daftar import.
  - `apps/desktop/src/main.ts`: import baru di akhir daftar import; satu blok `// Zerix: run at login` setelah blok keep-awake (pemilihan backend, marker default, tiga `ipcMain.handle`, flag `zerixLaunchHidden`); satu-satunya baris upstream yang diubah ada di `enterWorkspace` (`window.show()`/`showInactive()` dilewati saat launch tersembunyi dan tidak ada welcome window; flag selalu dipakai habis di `enterWorkspace` pertama, jadi sign-in tetap menampilkan window; diberi komentar `// Zerix: launched at login, stay in the tray`).
  - `apps/desktop/scripts/electron-builder-config.mjs`: `addAutoLaunchExtension: true` di akhir blok `appx`.
  - `packages/client/ui-settings-general/src/types.ts`: `DesktopStartupView` dan `DesktopStartupBridge` di akhir file.
  - `packages/client/ui-settings-general/src/client/AdvancedSection.tsx`: render `StartupRow` di bawah `KeepAwakeRow` bila carrier menyediakan `startup`.
  - `packages/client/ui-settings-general/src/client/index.ts`: hanya di dalam blok `// Zerix` (carrier ikut membawa `startup`, di-inject bersama `bridge`).
  - `packages/client/ui-settings-general/src/client/locales.ts`: key `startup.*` di akhir objek `en` dan `zh`.
  - Test: `apps/desktop/tests/installer-packaging.spec.ts` (ekspektasi `appx`), `update-presentation.spec.ts`, `packages/client/ui-settings-general/tests/apply.client.spec.ts`, `components.client.spec.tsx`.
- **Milik Zerix (bukan upstream):** `packages/client/ui-brand-official/src/client/locale-id.ts` berisi key `startup.*` versi Indonesia.
- **Cara menghapus:** hapus file baru di atas, lalu buang tambahan di tiap file upstream yang disentuh (termasuk mengembalikan `show()`/`showInactive()` di `enterWorkspace` dan menghapus `addAutoLaunchExtension`).
- **PR:** #89.

### Deeplink prompt `zerix://prompt?text=`

- **Apa:** `zerix://prompt?text=<teks ter-encode URL>` membuka sesi BARU dengan teks terisi di composer. Teks dari URL tidak tepercaya: tidak pernah dikirim otomatis, pengguna memeriksanya dan menekan kirim. Teks maksimal 4000 karakter (lebih panjang ditolak, bukan dipotong, lalu diperlakukan sebagai `zerix://open`); karakter kontrol dan bidi override dibuang; URL lebih dari 16384 karakter diabaikan.
- **File milik Zerix:**
  - `apps/desktop/src/deeplink.ts`: parser, pencari argumen argv, dan inbox satu-slot (prompt terbaru menang).
  - `apps/desktop/tests/deeplink.spec.ts` dan `packages/client/ui-brand-official/tests/deeplink-prompt.client.spec.ts`.
- **File upstream yang disentuh (titik konflik):**
  - `apps/desktop/src/main.ts`: import baru di akhir daftar import; blok `// Zerix: deeplink prompt` di akhir modul (inbox, `handleDeeplink`, listener awal `will-finish-launching` yang mendaftarkan `open-url` agar link cold start macOS tidak hilang sebelum `ready`, callback second-instance) dan blok yang sama sebelum `createMainWindow()` di `main()` (handler IPC `deeplinkTake`, cold start dari `process.argv`). Baris upstream yang diubah: hanya `setAsDefaultProtocolClient`; handler `open-url` upstream tetap utuh (pemeriksaan `dsh://open` tidak lagi cocok).
  - `apps/desktop/src/single-instance.ts` dan `tests/single-instance.spec.ts`: listener `second-instance` kini meneruskan `argv`.
  - `apps/desktop/src/ipc.ts`: dua kunci baru di akhir `DESKTOP_IPC` (`deeplinkTake`, `deeplinkAvailable`) dan anggota opsional `deeplink` di akhir `DshDesktopProductApi`.
  - `apps/desktop/src/preload-app.ts`: `deeplink` di akhir `createProductApi()`.
  - `packages/client/ui-brand-official/src/client/index.ts`: blok di akhir `apply()` yang menarik prompt dan memanggil `uiWorkspace.startSession(undefined, { prompt, clearPreviousDraft: true })`; `package.json` mendapat devDependency `dsh-client-ui-workspace` (hanya untuk tipe).
- **Cara mengembalikan:** hapus `deeplink.ts`, kedua spec, dan blok `// Zerix: deeplink prompt` di file-file di atas, serta dua kunci IPC dan anggota `deeplink`.
- **PR:** CORE-85 (nomor PR menyusul).

### Session log export: redaksi secret sebelum diunduh

- **Apa:** "Download session log" (`/export`) kini mengganti secret di semua teks log yang masuk ke ZIP (log sesi root dan semua subagent) dengan `[REDACTED]`. Sumbernya berurutan: (1) nilai persis semua credential yang dikenal Host, yaitu setiap ref di credentials store dan setiap string di payload record (token, secret), termasuk bentuk JSON-escaped-nya, nilai < 8 karakter diabaikan; (2) pola umum sebagai jaring pengaman: `Authorization: Bearer <token>`, key gaya `sk-…`, dan baris YAML/ENV/JSON dengan nama key yang terlihat rahasia (`*_KEY`, `*_TOKEN`, `*_SECRET`, `password`, `token`, `secret`), hanya nilainya yang diganti. Setiap baris JSONL tetap valid. Penyebabnya: hasil `grep` atas `~/.dsh/.credentials.yaml` oleh agent tersimpan di log sesi lalu ikut terekspor dan terbagikan. Kalau credentials store tidak bisa dibaca saat export dimulai, export dijawab HTTP 500 (gagal tertutup), bukan mengirim log mentah. Lampiran biner tidak diubah.
- **Batasan:** log di disk TIDAK diredaksi, hanya hasil export. Redaksi bersifat best-effort untuk secret yang tidak dikenal Host (tidak ada di credentials store dan tidak cocok pola umum). Hanya ref yang tersimpan di `.credentials.yaml` yang dienumerasi; nilai yang hanya ada di environment proses atau `.env` hanya terlindungi oleh pola umum.
- **File baru milik Zerix:**
  - `packages/zerix/session-log-redact/` (paket `@deepseek-ai/dsh-session-log-redact`): `src/redact.ts` (fungsi murni), `src/index.ts` (service `ctx.sessionLogRedact`), `tests/`, README trio.
  - `packages/zerix/README.md`, `README.zh.md`, `README.i18n.yaml` (README grup baru).
  - `packages/credentials/credentials/tests/zerix-list-refs.spec.ts` dan `packages/credentials/credentials-local/tests/zerix-list-refs.spec.ts`.
- **File upstream yang disentuh (titik konflik):**
  - `packages/credentials/credentials/src/index.ts`: method non-abstract `listRefs()` (basis mengembalikan `[]`) setelah `listRecords()`, ditandai `// Zerix:`.
  - `packages/credentials/credentials-local/src/index.ts`: override `listRefs()` dari map `values` (hanya nama), ditandai `// Zerix:`.
  - `packages/session-query/session-log-export/src/archive.ts`: field opsional `redact` di `SessionLogExportReady`, tipe `SessionLogRedactor`, deklarasi `Context.sessionLogRedact`, dan dua yield log (root dan subagent) dibungkus `redact(...)`.
  - `packages/session-query/session-log-export/src/index.ts`: blok `// Zerix:` yang memanggil `ctx.get('sessionLogRedact')?.prepare()` (gagal tertutup 500) dan field `redact` pada `ready`.
  - `packages/bundle/web-app/cordis.patch.yml` dan `package.json`: satu row `session-log-redact` di akhir blok insert dan satu dependency.
  - Hasil generator (jalankan ulang `pnpm run gen-cordis-catalog`, `gen-config-catalog`, `gen-plugin-packages` saat merge tag DSH): `docs/subsystems/credentials.md` + `.zh.md`, `packages/extensions/tool-cordis/src/api-catalog.ts` (memuat `listRefs`), `docs/config-catalog.md` + `.zh.md` (baris paket baru), `packages/preset/agent-preset/skills/cordis-composition-reference/references/packages.md` (grup `zerix`; deskripsi `ui-brand-official` ikut tersegarkan karena sudah basi di baseline), dan `scripts/gen-cordis-catalog.ts` (`SERVICE_WALK_EXEMPTIONS` untuk `sessionLogRedact`, di akhir objek).
  - Registri paket baru: `tsconfig.base.json` (alias, hasil `gen-tsconfig-paths`), `tsconfig.host.json`, `pnpm-lock.yaml`, `packages/README.md` + `README.zh.md` (baris grup `zerix`), `scripts/verify-package-readme-model-experience.ts`, `scripts/verify-subsystem-pages.ts`.
- **Cara mengembalikan:** hapus `packages/zerix/` dan kedua spec `zerix-list-refs.spec.ts`; buang blok `// Zerix:` di `archive.ts`, `index.ts` session-log-export, serta `listRefs()` di kedua file credentials; hapus row dan dependency di bundle web-app, entri registri di atas, lalu jalankan `pnpm install`.
- **PR:** (nomor PR menyusul).

## Perubahan lain dari upstream

Ringkasan per PR. Detail ada di PR masing-masing.

- **Brand dan identitas:** produk dan shell berganti nama jadi Zerix Desktop (#16, #46, #64); teks DeepSeek yang terlihat user diganti Zerix (#59, #66, #67); paket library di-scope-rename ke `@foreasylife/zerix-*` (#48); paket provider memakai identitas Zerix (#51); profile, manifest, dan application identifier diganti (#53); URL scheme `zerix`, `zerix-app`, `zerix-resource` menggantikan scheme `dsh` (#56); nama executable `zerix` dengan alias `zrx` (#60, #62); slogan hero jadi "For an Easier Life" (#70); logo sidebar dan sesi kosong memakai simbol For Easy Life (#78); teks About desktop (panel About macOS dan dialog About Windows, key `aboutCredits` di `apps/desktop/src/locale.ts`) jadi "Product of "For Easy Life" Company" di semua bahasa; atribusi DeepSeek/MIT tetap ada di `resources/licenses/LICENSE`, `THIRD_PARTY_NOTICES.md`, dan metadata `copyright` electron-builder (#90).
- **Bahasa:** bahasa produk hanya English (default) dan Bahasa Indonesia; Chinese di runtime dihapus (#55); lapisan dokumen Chinese dihapus dari repo (#54); Bahasa Indonesia dikirim sebagai language pack official di `ui-brand-official` (#84).
- **Akun, model, dan layanan:** Foreasylife Account diarahkan ke `foreasy.life` secara default (#68); plan Zerix ditampilkan dan paket/kredit dijual lewat Subscribe (#71); provider opencode diaktifkan untuk inference BYOK (#61); origin Platform dan inference dipilih saat build (#76); web search lewat proxy akun secara default (#77).
- **Feedback:** menu More → Feedback membuka form Jira Zerix apa adanya, tanpa prefill uid/versi/device; sebelumnya membuka form Feishu DeepSeek (#79).
- **Distribusi:** target packaging MSIX (#65); paket Store memakai akun Partner Center For Easy Life (#74); target minimum Windows 10 1809 untuk MSIX (#80); rilis 0.3.0-rc.1, 0.3.0-rc.2, 0.3.0 (#73, #75).
- **Repo dan legal:** root `AGENTS.md` (dibaca juga lewat symlink `CLAUDE.md`) ditambah section "Zerix fork changes log" di paling bawah, yang mewajibkan AI agent mengisi dokumen ini di setiap PR; batas kata `AGENTS.md` di `scripts/doc-budgets.manifest.json` naik dari 2080 ke 2100 untuk section itu (#85); semua workflow GitHub Actions dihapus (#12); baseline legal dan atribusi (#44); dokumen root dan template GitHub Zerix (#42); pedoman merek Zerix (#45, #52).