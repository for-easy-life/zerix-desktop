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
- **Lokasi:** `packages/client/ui-conversation/src/client/skeleton/EmptyHero.tsx` (baris badge upstream diganti satu komentar `{/* Zerix: ... */}`); rule CSS `.previewBadge` dan locale key `hero.preview` ikut dihapus, di semua locale termasuk ja/es/fr/de/ru/pt dari upstream.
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
- **Dampak sejak `dsh-v0.3.0-rc.1`:** upstream memindahkan halaman "Web search and fetch" (`ui-settings-web-search`) ke panel Plugins, jadi pilihan provider web search ikut tidak bisa diakses. Web search tetap jalan lewat default akun Foreasylife (`api.foreasy.life/v1/tools/search`). Plugins tetap disembunyikan atas keputusan Alvin (2026-12-15).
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

### Menu "Kelola perintah zerix…" (Desktop, macOS + Windows)

- **Yang di-hide:** item menu aplikasi "Kelola perintah zerix…" / "Manage zerix Command…" / "管理 zerix 命令…" (menu Aplikasi di Windows, menu app di macOS). Tujuannya memperkecil scope maintenance. Ini hanya hide entry menu; fitur pasang/hapus perintah `zerix` ke PATH tetap ada di kode, tidak dihapus.
- **Lokasi:** `apps/desktop/src/main.ts` `applicationItems()` tidak lagi menambahkan item `cliCommandMenu`.
- **Yang tetap ada:** `DesktopCommandManager` (`apps/desktop/src/command-management.ts`) dan instance `commandManager` di `main.ts` (masih dipakai `commandManager.idle()` sebelum update); semua locale key `cliCommand*` (en/zh/id) di `apps/desktop/src/locale.ts`. Perintah `zerix` yang sudah terpasang di mesin user sebelum versi ini tidak dihapus otomatis.
- **Cara mengembalikan:** tambahkan lagi item `{ label: currentDesktopLocale().messages.cliCommandMenu, click: () => { void commandManager.show() } }` untuk `darwin`/`win32` setelah item "Periksa pembaruan…", lalu kembalikan `en.cliCommandMenu` di spec `main-startup.spec.ts` dan golden `tests/expected/application-menu-*.json`.
- **PR:** #96.

## Perilaku yang diubah

### Skill proyek dibaca dari `.zrx/skills`, bukan `.dsh/skills`

- **Yang diubah:** root skill per proyek (source `project-dsh`, rank 100) sekarang `<projectRoot>/.zrx/skills`. Sebelumnya `<projectRoot>/.dsh/skills`, folder yang sama dengan yang dibaca DeepSeek Harness, sehingga skill DeepSeek Harness di sebuah proyek ikut termuat di Zerix.
- **Lokasi:** `packages/skill/skill-filesystem/src/discover.ts` (`scanSkillRoots`, entri `project-dsh`, diberi komentar `// Zerix:`).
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

### Identitas di system prompt: "powered by Zerix"

- **Yang diubah:** kalimat pertama system prompt untuk profile web (desktop dan Docker) jadi "You are an AI agent powered by Zerix." lewat opsi config baru `harnessIdentity` di `dsh-system-prompt`; tanpa opsi itu perilaku upstream tetap.
- **Lokasi:** `packages/core/system-prompt/src/index.ts` (key `harnessIdentity` di akhir `Config` dan schema, plus satu baris `text:` section `harness:identity`), `packages/bundle/web-app/cordis.patch.yml` (row `system-prompt`), golden `snapshots/web/*/system-prompt.expected.md` yang diubah, `apps/web/tests/replay-round-trip.e2e.ts`.
- **Yang tetap ada:** profile lain (headless, sdk, acp) masih "DeepSeek Harness"; teks runtime context "Current DeepSeek Harness Web GUI URL" belum diubah; README system-prompt belum menyebut opsi baru.
- **Konflik saat sync DSH:** baris `text:` identity dan akhir objek Config/schema.
- **Cara mengembalikan:** hapus key `harnessIdentity` dari row web-app.
- **PR:** #99.

### Nama file ekspor log sesi: zerix-session-<id>.zip

- **Yang diubah:** "Unduh log sesi" / `/export` mengunduh `zerix-session-<id>.zip`, sebelumnya `dsh-session-<id>.zip`.
- **Lokasi:** `packages/session-query/session-log-export/src/archive.ts` dan `src/client/controller.ts` (`sessionLogZipFilename`), plus tes `archive.host.spec.ts`, `controller.client.spec.ts`, `apps/web/tests/navigation-panes.e2e.ts`.
- **Yang tetap ada:** isi ZIP dan path di dalamnya; README paket masih menyebut `dsh-session-<id>.zip`.
- **Cara mengembalikan:** ganti prefix kembali ke `dsh-session-`.
- **PR:** #99.

### Manifest MSIX mendeklarasikan `id-ID`

- **Yang diubah:** `appx.languages` sekarang `['id-ID', 'en-US', 'zh-CN']` (upstream `['en-US', 'zh-CN']`), jadi manifest MSIX (`<Resources>`) ikut mendeklarasikan Bahasa Indonesia dan Microsoft Store menampilkannya di daftar bahasa yang didukung. `id-ID` ditaruh paling depan, jadi bahasa default paket adalah `id-ID` (entri pertama = default).
- **Lokasi:** `apps/desktop/scripts/electron-builder-config.mjs` (`appx.languages`), `apps/desktop/electron-builder.config.d.mts` (tuple tipe), `apps/desktop/tests/installer-packaging.spec.ts` (ekspektasi).
- **Yang tetap ada:** `en-US` dan `zh-CN` tetap dideklarasikan; `installerLanguages` NSIS (`en_US`, `zh_CN`) tidak diubah.
- **Cara mengembalikan:** kembalikan ke `['en-US', 'zh-CN']` di ketiga file di atas.
- **PR:** #100.

### OpenTelemetry (log sesi + analytics produk) dimatikan

- **Yang diubah:** dua kanal OTLP upstream, yang default-nya mengirim ke `https://dsh-otel-collector.deepseeksvc.com/v1/logs`, sekarang mati. Row `session-telemetry-otel` diberi `disabled: true` (keadaan yang sama dengan opt-out upstream `DSH_TELEMETRY_DISABLED`), dan `product-analytics` diberi `enabled: false`. Alasan: [ADR 0002](adr/0002-disable-otel-telemetry.md).
- **Lokasi:** `packages/bundle/base/cordis.patch.yml` (row `session-telemetry-otel`), `packages/bundle/web-app/cordis.patch.yml` (row `product-analytics`), tes `packages/bundle/base/tests/base.spec.ts` dan `packages/bundle/web-app/tests/product-analytics.spec.ts`.
- **Yang tetap ada:** paket OTel, row `otel` dan `desktop-product-telemetry` (terpasang tanpa koneksi jaringan), config mode/URL row log sesi, dan penyimpanan feedback lokal di sesi.
- **Konflik saat sync DSH:** hanya dua baris itu dan dua tes tadi. Ambil versi upstream, lalu pasang lagi `disabled: true` dan `enabled: false`.
- **Cara mengembalikan:** hapus `disabled: true` dan kembalikan `enabled: true`, plus tesnya.
- **PR:** #110.

### Computer Use (CUA) dimatikan

- **Yang diubah:** sejak `dsh-v0.3.0-rc.2` upstream memasang Computer Use (kontrol mouse/keyboard dan aplikasi desktop) sebagai plugin bawaan di Windows dan macOS. Di Zerix, row `ui-cua` diberi `disabled: true` di semua platform. Alasan: fitur ini mengoperasikan komputer user, dan tidak ditawarkan ke user awam (keputusan Alvin, 2026-12-15). Toggle-nya juga ada di halaman Plugins yang sudah disembunyikan Zerix.
- **Lokasi:** `packages/bundle/web-app/cua.patch.yml` (row `ui-cua`), tes `packages/bundle/web-app/tests/cua-platform.spec.ts` (baris bertanda `// Zerix:`).
- **Yang tetap ada:** paket `packages/computer-use/*` dan row `cua-runtime`. Karena tidak ada yang menyediakan `cuaEnabled`, runtime group tidak pernah dimuat.
- **Konflik saat sync DSH:** row `ui-cua` dan tes tadi. Ambil upstream, lalu pasang lagi `disabled: true`.
- **Cara mengembalikan:** kembalikan `disabled` row `ui-cua` ke ekspresi platform upstream dan hapus baris `// Zerix:` di tes.
- **PR:** #113.

### Build Windows: helper `app-cast` dikompilasi dengan opt-out STL1011

- **Yang diubah:** `packages/computer-use/app-cast/native/build.mjs` menambah `/D_SILENCE_EXPERIMENTAL_COROUTINE_DEPRECATION_WARNINGS` ke perintah `cl` (baris bertanda `// Zerix:`). MSVC 14.52 di runner GitHub `windows-2025` (Visual Studio 18) menjadikan STL1011 untuk `<experimental/coroutine>` sebuah error, sehingga packaging Windows gagal (run dist `49500364140`). Upstream membangun dengan toolchain lain.
- **Cara mengembalikan / konflik saat sync DSH:** hapus baris itu kalau upstream sudah pindah ke `/std:c++20` atau build lulus tanpa define ini.
- **PR:** #113.

### Installer Windows unsigned tetap punya feed auto-update (GitHub Pages)

- **Yang diubah:** upstream tidak memasang feed di build unsigned. `electron-builder-config.mjs` sekarang memanggil `resolveZerixWindowsUpdateFeed` (`apps/desktop/scripts/zerix-update-feed.mjs`) untuk NSIS unsigned, sehingga installer berisi `app-update.yml` dengan URL `<ZERIX_UPDATE_BASE_URL>/dsh-desk/feeds/win-x64/`, folder yang diisi `zerix-feed.yml` (ADR 0001). `zerix-package.yml` mengisi `ZERIX_UPDATE_BASE_URL` dari variable repo, default `https://<owner>.github.io/<repo>`. Build lokal tanpa variable ini tetap tanpa feed. macOS unsigned dan MSIX tidak berubah.
- **Cara mengembalikan / konflik saat sync DSH:** kalau upstream mengubah baris `const update = …`, pertahankan cabang `unsigned` untuk Windows.
- **PR:** (nomor PR menyusul).

### CLI tetap bernama `zerix`/`zrx`

- **Yang diubah:** sync rc.2 (#113) ikut mengembalikan `bin` di `apps/cli/package.json` ke `dsh`, sehingga image Docker gagal (`expected exactly one tarball with a zerix bin`). `bin` dikembalikan ke `zerix` dan `zrx` (#60, #62).
- **Konflik saat sync DSH:** saat menerima `apps/cli/package.json` upstream, jangan ambil field `bin`-nya.
- **PR:** (nomor PR menyusul).

### Layanan akun: origin default Foreasylife, notifikasi akun dan impor chat DeepSeek dimatikan

- **Yang diubah:**
  - `platformOrigin`, `harnessOrigin`, dan `inferenceOrigin` di `dsh-deepseek-account` default ke `https://api.foreasy.life` (`PRODUCTION_PLATFORM_ORIGIN`, `PRODUCTION_INFERENCE_ORIGIN`), bukan `platform.deepseek.com`, `harness.deepseek.com`, `api.deepseek.com`. `harnessOrigin` sengaja tidak pernah menunjuk `harness.deepseek.com`, supaya token akun tidak sampai ke DeepSeek. Pencarian web lewat akun (`web-deepseek-api`) mengikuti origin ini: kredensial akun dikirim ke `https://api.foreasy.life/v1/tools/search` (tes `web-deepseek-api/tests/composition.spec.ts`). UI pemilih provider pencarian sekarang milik upstream dan menggantikan UI proxy buatan Zerix (#77); hanya routing ke Foreasylife yang dipertahankan.
  - Row `ui-account-notifications` di `packages/bundle/web-app/cordis.patch.yml` diberi `disabled: true`: platform Foreasylife tidak menyajikan notifikasi akun, dan default `harnessOrigin` upstream akan mengirim token akun ke `harness.deepseek.com`.
  - Row `deepseek-chat-import` di file yang sama diberi `disabled: true`: fitur ini mengimpor chat dari akun situs DeepSeek dan membutuhkan `/api/v0/chat_history` yang tidak ada di Foreasylife.
  - Row `remote-config` di `apps/desktop-host/cordis.patch.yml` diberi `config.endpoint: https://api.foreasy.life/api/v0/config`, jadi konfigurasi jarak jauh tidak pernah dibaca dari `harness.deepseek.com`.
  - `account/getSubscription` (query langganan Zerix, #71) diklasifikasikan `owner-only` di `packages/experimental/liveshare/src/endpoint-classification.ts` (baris bertanda `// Zerix:`).
  - Default test-support: `packages/test-support/client-runtime/src/assembly/remote-default-responses.ts` menambah `account/getSubscription` dan stream `mcpManager/watch` (kosong), serta `usageUrl`/`topUpUrl` ke `platform.foreasy.life`.
- **Yang tetap ada:** paket `ui-account-notifications` dan `deepseek-chat-import` beserta registrasinya; opsi `platformOrigin`/`harnessOrigin`/`inferenceOrigin` tetap bisa diubah (`DSH_PLATFORM_ORIGIN`/`DSH_INFERENCE_ORIGIN` di `packages/bundle/base/cordis.patch.yml`).
- **Konflik saat sync DSH:** default origin di `packages/account/deepseek-account/src/index.ts` (baris bertanda `// Zerix`) dan tiga row di atas; ambil upstream lalu pasang lagi `disabled: true` dan endpoint.
- **Cara mengembalikan:** hapus `disabled: true` pada kedua row dan `config.endpoint` pada `remote-config`; kembalikan default origin ke nilai upstream.
- **PR:** (nomor PR menyusul)

### Teks Zerix untuk locale baru upstream (ja, es, fr, de, ru, pt) dan string installer

- **Yang diubah:** upstream `dsh-v0.3.0-rc.1` menambah enam locale (ja, es, fr, de, ru, pt). Di sana:
  - key Zerix (`keepAwake.*`, `advanced.nav`, `startup.*` di `ui-settings-general`) dan seluruh kamus `ui-mcp-servers` ditambah sebagai **placeholder berbahasa Inggris** (komentar `// Zerix: ... English text until translated`), sampai ada terjemahan;
  - nama produk "DeepSeek Harness" diganti "Zerix" pada teks yang di en/zh/id sudah Zerix: `apps/desktop/src/locale.ts`, string installer `apps/desktop/installer/locales/{de_DE,es_ES,fr_FR,ja_JP,pt_BR,ru_RU}.json`, judul jendela dan laporan di `apps/desktop/installer/{restart-banner,restart-status,uninstall-report}.h`, serta `ui-settings-account` (`locales.ts`, `locales/onboarding.ts`; "akun DeepSeek" menjadi "akun Foreasylife" seperti di en).
  - `hero.preview` dihapus dari semua locale (lihat entri badge Preview).
- **Lokasi lain:** `apps/desktop/scripts/desktop-build-paths.mjs` dan `package-target.ts` memakai nama keluaran Zerix (`zerix.exe`, `zerix`, `Zerix.app`) agar cocok dengan `productName`.
- **Yang tetap ada:** teks locale baru di paket lain yang di en masih "DeepSeek Harness" (upstream), `DSH_LEGACY_EXECUTABLE_FILENAME` (`DeepSeek Harness.exe`) di `installer.nsh` dan default parameter `uninstall-registration.ps1`, yang mengenali instalasi lama.
- **Cara mengembalikan:** kembalikan teks dari upstream; placeholder Inggris diganti terjemahan, bukan dihapus.
- **PR:** (nomor PR menyusul)

### Linux ikut dalam launcher dan packaging

- **Yang diubah:** launcher `apps/desktop/cli/zerix` mengenali `Linux` (executable `zerix`), `electron-builder-config.mjs` memberi `linux.executableName: 'zerix'`, `smoke-packaged-runtime.ts` memeriksa `linux-unpacked/zerix`, dan `prepare-cli.ts` menyalin `zerix` dan `zrx` untuk semua platform. Daftar platform akun (`desktopPlatform` di row `deepseek-account`) sudah memuat `linux` di upstream, jadi tidak diubah.
- **Yang tetap ada:** target packaging resmi tetap macOS dan Windows; Linux hanya dijaga tetap konsisten dengan nama Zerix.
- **Cara mengembalikan:** kembalikan nama executable dan launcher ke versi upstream.
- **PR:** (nomor PR menyusul)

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

### MCP: backport `dsh-mcp-manager` (dihapus, sekarang dari upstream)

- **Apa:** backport `dsh-mcp-manager` dan `dsh-mcp-client` dari `dsh-v0.2.2-rc.3` (PR #94) sudah **dihapus**: upstream `dsh-v0.3.0-rc.1` menyediakan kedua paket, wiring di bundle web-app, `Remote` di `packages/api/remotes`, katalog dan entri generator (`gen-cordis-catalog.ts`, `gen-doc-graphs.ts`, `verify-package-readme-model-experience.ts`) apa adanya. Penyesuaian backport (versi 0.4.1, pin `zod`, `it.skip` di test mcp-manager, `closeTimeoutMs`/`expandTemplates` di `mcp-client.e2e.ts`, tautan README yang dihapus) ikut dibuang. Entri yang tersisa di bawah (approval `destructiveHint`, `install_mcp_server`, halaman Server MCP) berdiri di atas paket upstream itu.
- **File Zerix yang tersisa dari paket ini:** `packages/zerix/README.md` (+ `.zh.md`, `.i18n.yaml`), baris `zerix/` di `packages/README*.md`, dan pengecualian `zerix` di `scripts/verify-subsystem-pages.ts`.
- **PR:** #94 (backport), dihapus saat sync `dsh-v0.3.0-rc.1`.

### MCP: tool `install_mcp_server` (paket Zerix `dsh-mcp-install-via-prompt`)

- **Apa:** agent bisa memasang server MCP remote (Streamable HTTP) ke konfigurasi `mcp-manager` saat user minta integrasi aplikasi. Satu tool model-facing, `install_mcp_server` (`name`, `url`, `headers?`). Tiap panggilan minta persetujuan user lewat `tools/pre-execute` (`ask`, teks en/id/zh). Tool menolak nama/URL tidak valid dan nama yang sudah ada, menulis `servers.<name>` lewat `ctx.settings.mutate('mcp-manager', …)`, lalu menunggu sampai 20 detik (`connectTimeoutMs`) sampai server `connected` atau gagal. Jika gagal, entry tetap ada di settings supaya user bisa memperbaiki atau menghapusnya. Header tidak pernah ditulis ke hasil. Tanpa perubahan UI.
- **File baru milik Zerix:** seluruh `packages/zerix/mcp-install-via-prompt/` (`src/index.ts`, `tests/install.spec.ts`, `package.json`, `tsconfig.json`, README trio). Versi `0.4.1`, `publishConfig.access: public` (anggota release).
- **File upstream yang disentuh untuk wiring:**
  - `packages/bundle/web-app/cordis.patch.yml`: satu baris `mcp-install-via-prompt` (dengan komentar `# Zerix:`), tepat setelah baris `mcp-account`.
  - `packages/bundle/web-app/package.json`: dependency `@deepseek-ai/dsh-mcp-install-via-prompt`.
  - `tsconfig.base.json`: alias `dsh-mcp-install-via-prompt` (dibuat `pnpm run gen-tsconfig-paths`).
  - `tsconfig.host.json`: project reference `packages/zerix/mcp-install-via-prompt`, tepat setelah `mcp-manager`.
  - `scripts/gen-tool-catalog.ts`: tiga import dan satu entri `TOOL_PACKAGES` di paling bawah, masing-masing diberi komentar `// Zerix:`, agar paket punya bagian di katalog tool (syarat gate README Model Experience).
  - `docs/tool-catalog.md`, `docs/tool-catalog.zh.md`, `docs/tool-catalog.i18n.yaml`: baris tabel dan bagian `install_mcp_server` di paling bawah; versi Inggris dibuat `pnpm run gen-tool-catalog`, sisi Mandarin ditambah lewat pairing lalu direkam ulang dengan `verify-translation-pairing --write`.
  - `pnpm-lock.yaml`: dibuat otomatis oleh `pnpm install`.
- **Cara mengembalikan / menonaktifkan:** beri `disabled: true` pada baris `mcp-install-via-prompt` di `cordis.patch.yml`.
- **PR:** #94

### MCP: approval untuk tool yang ditandai `destructiveHint` oleh server

- **Apa:** saat `mcp-client` mendaftarkan tool dari server MCP, tool dengan `annotations.destructiveHint === true` (harus persis `true`) mendapat listener `tools/pre-execute` yang mengembalikan `{ kind: 'ask' }` dengan teks en/id/zh (`MCP tool <server>/<tool> is marked destructive by its server`). Listener hidup dan mati bersama registrasi tool: ikut dibuang saat generasi tool diganti, di-rollback, atau koneksi ditutup.
- **Keputusan:** tool tanpa label atau dengan `destructiveHint: false` berjalan **tanpa approval**. Itu tanggung jawab server yang menandai tool-nya; Zerix tidak menebak.
- **File baru milik Zerix:** `packages/mcp/mcp-client/tests/zerix-destructive-approval.spec.ts`.
- **File upstream yang disentuh:** `packages/mcp/mcp-client/src/tools.ts`: fungsi `withDestructiveApproval` (setelah `syncTools`), peta `destructive` di fase 1 `syncTools`, satu cabang di jalur registrar (`opts.loader === undefined`, `register` lalu bungkus disposer) dan satu cabang di jalur loader (`opts.loader.publish`, disposer dibungkus per tool destructive), semuanya diberi komentar `// Zerix`. Upstream dsh-v0.3.0-rc.1 punya dua jalur itu, jadi approval dipasang di keduanya.
- **Cara mengembalikan:** hapus fungsi, peta, dan cabang bertanda `// Zerix` di `tools.ts` serta spec-nya. Hapus patch ini saat `mcp-client` upstream sudah meneruskan annotations ke approval.
- **PR:** #94

### MCP: halaman Settings Server MCP (paket Zerix `ui-mcp-servers`)

- **Apa:** satu entri Settings baru, "MCP Servers" (id "Server MCP", zh "MCP 服务器"), `order: 900`, di bawah section bawaan dan di atas "Lanjutan". Isinya daftar live semua server dari `ctx.remote.mcpManager.watch`: nama, transport dan URL atau command, badge status (connected dengan jumlah tool, connecting, reconnecting, waiting-credentials, failed, disabled, closed), dan `lastError`. Nilai header, env, dan argumen command tidak pernah ditampilkan. Tiap baris punya switch Connect/Disconnect yang menulis `servers.<name>.enabled` lewat Settings Remote, dan tombol "Reconnect" (`mcpManager.restart`) untuk server yang aktif. Entri yang didaftarkan plugin tampil read-only. Tambah/ubah/impor/hapus server ada di entri "MCP: dialog tambah/impor server" di bawah. Keadaan kosong menyuruh user meminta agent mengintegrasikan aplikasi.
- **File baru milik Zerix:** seluruh `packages/zerix/ui-mcp-servers/` (`src/index.ts`, `src/client/*`, `tests/*.client.spec.ts`, `locale/`, `package.json`, `tsconfig.json`, `tsdown.config.ts`, README trio). Versi `0.4.1`, `publishConfig.access: public` (anggota release).
- **File upstream yang disentuh untuk wiring:**
  - Tanpa perubahan di `packages/api/remotes`: upstream `dsh-v0.3.0-rc.1` sudah memasang `mcpManagerRemote`, sehingga `ctx.remote.mcpManager` tersedia di browser.
  - `packages/bundle/web-app/cordis.patch.yml`: baris `ui-mcp-servers` (dengan komentar `# Zerix:`), setelah `ui-settings-web-search`.
  - `packages/bundle/web-app/package.json`: dependency `@deepseek-ai/dsh-zerix-ui-mcp-servers`.
  - `tsconfig.base.json`: alias tulisan tangan `dsh-zerix-ui-mcp-servers` dan `dsh-zerix-ui-mcp-servers/client` (nama paket beda dari nama direktori; yang kedua dibutuhkan `verify-product-use`), `tsconfig.client.json`: project reference.
  - `scripts/verify-package-readme-model-experience.ts`: entri `packages/zerix/ui-mcp-servers`.
  - `pnpm-lock.yaml`: dibuat otomatis oleh `pnpm install`.
- **Cara mengembalikan / menonaktifkan:** beri `disabled: true` pada baris `ui-mcp-servers` di `cordis.patch.yml`.
- **PR:** #94

### MCP: dialog tambah/impor server di halaman Server MCP

- **Apa:** halaman Settings "Server MCP" mendapat tombol "Tambah server" dan "Impor JSON" di atas daftar, serta tombol "Ubah" dan "Hapus" per baris server remote. Dialog tambah/ubah mengisi nama, URL (http/https), dan header. Dialog impor menerima JSON gaya Claude Desktop `{ "mcpServers": { … } }` dengan pratinjau per entri; entri `command` dilewati dengan catatan "dilewati: server perintah lokal tidak didukung di sini", nama yang sudah ada juga dilewati. Hapus lewat dialog konfirmasi. Semua teks en/zh/id.
- **Hanya server remote (`streamable-http`).** UI tidak membuat atau mengubah server `stdio`, sesuai README `mcp-manager` yang sengaja tidak memberi browser jalan untuk mendefinisikan perintah. Server `stdio` tetap tampil di daftar, tombol "Ubah" nonaktif; atur lewat file konfigurasi.
- **Secret tidak pernah disimpan sebagai teks biasa.** Header bertanda secret (default aktif untuk `Authorization` dan nama yang memuat key/token/secret/password) ditulis ke credentials store lewat `ctx.remote.credentials.set` dengan ref `MCP_<NAMA>_<HEADER>` (huruf besar, snake), dan config hanya berisi `${credential:REF}` (prefix `Bearer` tetap di luar template). Nilai tidak pernah ditampilkan kembali: saat ubah, header tersimpan tampil "•••• tersimpan" dengan tombol "Ganti". Jika credential gagal disimpan, config tidak ditulis.
- **Tulisan config:** hanya namespace `mcp-manager`, path `servers.<name>` lewat `settings.mutate` yang sama dengan switch `enabled`. Tambah/impor: `set servers.<name>`; ubah: `set servers.<name>.url` dan `.headers` (field lain seperti timeout tidak disentuh); hapus: `unset servers.<name>`.
- **Keterbatasan:** hapus server tidak menghapus credential-nya dari credentials store (ref `MCP_*` tertinggal). Dua nama/header yang berbeda hanya pada tanda baca (`a-b` dan `a_b`) menghasilkan ref yang sama.
- **File baru milik Zerix:** `packages/zerix/ui-mcp-servers/src/client/server-form.ts`, `ServerDialog.tsx`, `ImportDialog.tsx`, `tests/server-form.client.spec.ts`.
- **File Zerix yang diubah:** `packages/zerix/ui-mcp-servers/` (`controller.ts`, `model.ts`, `McpServersSection.tsx` dan `.module.css`, `index.ts` menambah `remote.credentials` ke `inject`, `locales.ts`, `locale-id.ts`, tes controller, README trio). Tanpa perubahan di file upstream.
- **Cara mengembalikan / menonaktifkan:** `disabled: true` pada baris `ui-mcp-servers` menghapus seluruh halaman; untuk hanya mencabut dialog, hapus tombol dan dialog di `McpServersSection.tsx`.
- **PR:** (nomor PR menyusul)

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
- **PR:** #95.

## Perubahan lain dari upstream

Ringkasan per PR. Detail ada di PR masing-masing.

- **Brand dan identitas:** produk dan shell berganti nama jadi Zerix Desktop (#16, #46, #64); teks DeepSeek yang terlihat user diganti Zerix (#59, #66, #67); paket library di-scope-rename ke `@foreasylife/zerix-*` (#48); paket provider memakai identitas Zerix (#51); profile, manifest, dan application identifier diganti (#53); URL scheme `zerix`, `zerix-app`, `zerix-resource` menggantikan scheme `dsh` (#56); nama executable `zerix` dengan alias `zrx` (#60, #62); slogan hero jadi "For an Easier Life" (#70); logo sidebar dan sesi kosong memakai simbol For Easy Life (#78; hero lewat slot upstream `conversation.hero.brand.mark` yang diisi `OfficialHeroMark` di `ui-brand-official`, bukan lagi mengganti komponen hero); teks About desktop (panel About macOS dan dialog About Windows, key `aboutCredits` di `apps/desktop/src/locale.ts`) jadi "Product of "For Easy Life" Company" di semua bahasa; atribusi DeepSeek/MIT tetap ada di `resources/licenses/LICENSE`, `THIRD_PARTY_NOTICES.md`, dan metadata `copyright` electron-builder (#90).
- **Bahasa:** English (default) dan Bahasa Indonesia ditambah locale bawaan upstream `dsh-v0.3.0-rc.1` (zh, ja, es, fr, de, ru, pt); penyesuaian Zerix untuk locale itu ada di entri "Teks Zerix untuk locale baru upstream". Lapisan dokumen Chinese dihapus dari repo (#54); Bahasa Indonesia dikirim sebagai language pack official di `ui-brand-official` (#84). Pembatasan runtime ke dua bahasa (#55) tidak lagi berlaku. Spec `ui-brand-official/tests/locale-id-drift.host.spec.ts` (milik Zerix) membandingkan key dan `{placeholder}` setiap namespace di `locale-id.ts` dengan kamus `en` upstream; jalankan setiap merge upstream, karena key `en` baru tidak otomatis muncul di Bahasa Indonesia.
- **Akun, model, dan layanan:** Foreasylife Account diarahkan ke `foreasy.life` secara default (#68); plan Zerix ditampilkan dan paket/kredit dijual lewat Subscribe (#71); provider opencode diaktifkan untuk inference BYOK (#61); origin Platform dan inference dipilih saat build (#76); web search lewat akun Foreasylife secara default (#77; UI proxy digantikan menu provider upstream, routing ke `api.foreasy.life/v1/tools/search` dipertahankan, lihat entri "Layanan akun").
- **Feedback:** menu More → Feedback membuka form Jira Zerix apa adanya, tanpa prefill uid/versi/device; sebelumnya membuka form Feishu DeepSeek (#79).
- **Distribusi:** target packaging MSIX (#65); paket Store memakai akun Partner Center For Easy Life (#74); target minimum Windows 10 1809 untuk MSIX (#80); rilis 0.3.0-rc.1, 0.3.0-rc.2, 0.3.0 (#73, #75).
- **Dependabot:** entri `uv` untuk `/python/sdk` dihapus dari `.github/dependabot.yml`. Zerix tidak merilis Python SDK, dan job-nya selalu gagal karena `deepseek-harness-runtime-bin==0.2.2rc2` tidak ada di PyPI. Entri `npm` tetap (PR menyusul).
- **Repo dan legal:** root `AGENTS.md` (dibaca juga lewat symlink `CLAUDE.md`) ditambah section "Zerix fork changes log" di paling bawah, yang mewajibkan AI agent mengisi dokumen ini di setiap PR; batas kata `AGENTS.md` di `scripts/doc-budgets.manifest.json` naik untuk section itu (#85; sekarang 2200 dibanding 2120 di upstream `dsh-v0.3.0-rc.1`, karena `AGENTS.md` setelah merge berisi 2191 kata); semua workflow GitHub Actions upstream dihapus (#12); yang ada di `.github/workflows/` hanya pipeline Zerix `zerix-*.yml` (#114). Setiap sync DSH wajib menghapus lagi workflow upstream yang baru masuk tanpa konflik (di `dsh-v0.3.0-rc.2`: 16 file, mis. `ci-windows.yml`, `plugin-compat.yml`, `desktop-rollout.yml`, yang membuat check PR #113 menggantung di runner self-hosted DeepSeek), beserta spec yang membaca workflow itu: `apps/desktop/tests/desktop-publish-local-preflight.spec.ts`, `apps/desktop-publisher/tests/workflow.spec.ts`, `scripts/linux-package-workflow.spec.ts`, dan dua test di `apps/desktop/tests/desktop-rollout.spec.ts` (bertanda `// Zerix:`); baseline legal dan atribusi (#44); dokumen root dan template GitHub Zerix (#42); pedoman merek Zerix (#45, #52).
