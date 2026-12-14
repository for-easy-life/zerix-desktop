---
date: 2026-12-11
decision-makers: Alvin (Bestelle, CTO), Aziz (Albasyir)
consulted: foreasylife-software-builder
---

# Update channel dan feed auto-update Zerix Desktop

## Context and Problem Statement

User Zerix jarang update manual, termasuk user MSIX yang update-nya lewat Store. Rem paling keras udah ada: layar wajib update dari backend (`GET /api/v0/check_client_update` + `NUXT_DESKTOP_MIN_VERSION`, platform-web-service #59, dist #7). Masalahnya, layar itu cuma ngasih tombol download. Belum ada yang bikin app update sendiri.

Di master Zerix (`73807df`, 0.5.0) auto-update mati karena dua hal:

- Feed production upstream di-hardcode ke `https://download.deepseek.com` (bucket COS DeepSeek), `apps/desktop/scripts/desktop-auto-update-environment.mjs`.
- Build unsigned gak dapet feed sama sekali: `const update = unsigned ? undefined : resolveDesktopAutoUpdateConfig(...)` (`apps/desktop/scripts/electron-builder-config.mjs`), padahal semua build `zerix-desktop-dist` itu unsigned.

Upstream `dsh-v0.2.3-alpha.4`, yang jadi target sync berikutnya, nambah tiga channel `stable` / `develop` / `nightly`:

- channel ditanam di installer lewat `DSH_DESKTOP_UPDATE_CHANNEL` (default `stable`),
- feed per channel pakai `GenericProvider` electron-updater (`apps/desktop/src/updates/electron-updater/provider.ts`),
- channel bisa dipilih di settings desktop (`apps/desktop/src/update-settings.ts`), dengan `nightly` cuma buat instalasi yang di-unlock,
- script publish dipindah ke `apps/desktop-publisher` dan upload-nya ke Tencent COS.

Remote config Zerix (`GET /api/v0/config`, platform-web-service #106) udah bisa ngirim `recommended_update_channel`, tapi di alpha.4 belum ada kode desktop yang membacanya.

Pertanyaannya: gimana release workflow Zerix diadaptasi ke update channel, biar user Windows update otomatis tanpa server DeepSeek?

## Decision Drivers

- Gak ada request update ke server DeepSeek.
- Diff ke upstream sekecil mungkin. Provider, settings, dan coordinator upstream tetap dipakai, yang diganti cuma origin dan aturan unsigned.
- Gak nambah infra berbayar atau kredensial baru kalau bisa dihindari.
- User Zerix awam. Default-nya harus aman tanpa perlu milih apa-apa.
- Build Mac unsigned. Electron: "Your application must be signed for automatic updates on macOS" (docs `autoUpdater`).

## Considered Options

1. **Feed statis di GitHub Pages `zerix-desktop-dist`, binary di GitHub Release** (provider generic, `url` di file feed absolut ke asset release).
2. **Feed + binary di object storage kita** (Cloudflare R2 dengan domain `download.foreasy.life`, provider generic, layout upstream dipertahankan).
3. **Ganti ke provider `github` electron-updater** (baca GitHub Releases langsung).
4. **Tetap tanpa auto-update.** Cukup layar wajib update plus link download.

## Decision Outcome

Opsi yang dipilih: "1. Feed statis di GitHub Pages `zerix-desktop-dist`, binary di GitHub Release", karena provider generic upstream gak perlu diubah, repo `albasyir-group/zerix-desktop-dist` udah publik dan udah nyimpen installer di GitHub Release (Pages dan Release asset gratis), dan gak butuh kredensial atau infra baru.

### Channel dan rilis

- Tag `zerix-vX.Y.Z` dipublish ke channel `stable`.
- Tag `zerix-vX.Y.Z-rc.N` dipublish ke channel `develop`, buat tester internal.
- `nightly` gak dipakai. Tetap terkunci seperti di upstream, dan gak ada feed nightly.
- Installer publik ditanam `DSH_DESKTOP_UPDATE_CHANNEL=stable`. Pilihan channel di settings desktop disembunyikan buat user umum (aturan Zerix: user awam, zero-config). Tester pindah ke `develop` dengan install installer rc.
- MSIX gak berubah, update tetap lewat Microsoft Store.

### Platform

- **Windows NSIS (exe):** auto-update nyala. Patch Zerix ditaruh di blok paling bawah file upstream: feed tetap dibuat walau `DSH_DESKTOP_UNSIGNED=1` khusus target Windows. `publisherName` dibiarkan kosong, jadi electron-updater gak verifikasi signature publisher.
- **macOS (dmg):** tetap tanpa auto-install sampai ada Developer ID. User Mac tetap kena layar wajib update + link download.

### Feed

- Origin feed: `https://albasyir-group.github.io/zerix-desktop-dist/` (GitHub Pages; repo dist publik, Pages-nya belum aktif dan harus dinyalain admin repo), menggantikan `fixedOrigin` `https://download.deepseek.com`.
- Workflow `release.yml` di dist bikin file metadata channel (`stable.yml` / `develop.yml` per target), upload binary ke GitHub Release tag itu, lalu commit file feed ke branch Pages. Field `url` di file feed absolut ke asset Release.
- Upload ke Tencent COS (`apps/desktop-publisher`) gak dipakai.

### Waktu pengerjaan

Diadaptasi **setelah** sync ke `dsh-v0.2.3-alpha.4`, karena layout publisher upstream baru ada di sana. Kalau dikerjain sebelumnya, ditulis dua kali.

### Consequences

- Good: user Windows exe dapet update otomatis tanpa download manual, dan gak ada traffic ke server DeepSeek.
- Good: tester dapet build rc lewat channel `develop`, sementara user umum tetap di `stable`.
- Good: gak ada biaya atau kredensial baru. Pages dan Release udah ada di repo publik dist.
- Bad: update exe unsigned tetap kena peringatan SmartScreen tiap install.
- Bad: tanpa verifikasi publisher, integritas update cuma bergantung ke HTTPS + hash `sha512` di file feed. Siapa pun yang bisa push ke `zerix-desktop-dist` bisa nerbitin update. Jadi akses tulis repo dist harus dibatasi.
- Bad: Mac belum dapet auto-update.
- Neutral: GitHub Pages butuh sekitar 1 menit buat propagasi setelah file feed di-commit.
- Neutral: `recommended_update_channel` dari remote config belum berefek sampai upstream punya pembacanya.

### Confirmation

- Build exe dari tag rc lama terinstal di Windows. Setelah tag rc baru dipublish, app nawarin update dari feed `develop` dan berhasil install + restart. Ini dites Alvin di Windows asli.
- Feed `stable.yml` dan `develop.yml` bisa diambil dari origin Pages dengan status 200, dan `url` di dalamnya menunjuk asset Release yang ada.
- `grep -r "download.deepseek.com" apps/desktop/lib` di build Zerix kosong.
- Instalasi exe gak pernah kirim request ke `deepseek.com`. Dicek dengan log updater atau proxy saat tes Windows.
- Diff file upstream cuma berupa tambahan di blok Zerix paling bawah, dan dicatat di `ZERIX_CHANGES.md`.

## Pros and Cons of the Options

### 1. GitHub Pages + GitHub Release

- Good, karena `GenericProvider` upstream tetap dipakai, termasuk header channel/versi yang dia kirim.
- Good, karena gratis dan gak butuh kredensial baru. Workflow dist cukup pakai `GITHUB_TOKEN` repo-nya sendiri.
- Bad, karena electron-updater harus bisa baca `url` absolut di file feed generic. **[Asumsi Belum Teruji]**, dibuktiin di Confirmation.
- Bad, karena Pages punya batas bandwidth bulanan. File feed kecil dan binary diambil dari Release, jadi kemungkinan aman.

### 2. Cloudflare R2 + `download.foreasy.life`

- Good, karena layout path upstream (`<origin>/<prefix>/feeds/<target>/`) bisa dipakai apa adanya, termasuk download installer terbaru.
- Bad, karena butuh bucket, domain, dan kredensial upload baru. Itu urusan Infra lewat Aziz.
- Bad, karena publisher upstream upload ke COS, bukan S3/R2, jadi tetap butuh script upload sendiri.
- Ditolak sementara. Ditinjau lagi lewat ADR baru kalau bandwidth Pages gak cukup atau kita butuh CDN sendiri.

### 3. Provider `github`

- Good, karena gak perlu file feed terpisah.
- Bad, karena harus ganti `GenericProvider` turunan upstream, jadi diff ke file upstream lebih gede, dan header channel upstream hilang.
- Bad, karena mapping channel ke prerelease GitHub beda dengan model `stable`/`develop` upstream.

### 4. Tanpa auto-update

- Good, karena gak ada kerjaan.
- Bad, karena user tetap harus download manual tiap rilis, dan layar wajib update jadi satu-satunya cara narik user. Ini persis keluhan awal.

## More Information

- Layar wajib update + versi minimum: platform-web-service #59, zerix-desktop-dist #7.
- Remote config sendiri: platform-web-service #106 (`GET /api/v0/config`).
- Upstream: `dsh-v0.2.3-alpha.4` `apps/desktop-publisher/src/desktop-auto-update-environment.mjs`, `apps/desktop/src/update-settings.ts`, `apps/desktop/src/updates/electron-updater/provider.ts`, `apps/desktop/scripts/electron-builder-config.mjs`.
- Beli Apple Developer ID (auto-update Mac) dan sertifikat code signing Windows (ngilangin SmartScreen) **ditunda** (Alvin, 2026-12-14): harganya belum sebanding sama biaya kita sekarang. Jadi build tetap unsigned: Windows exe auto-update dengan peringatan SmartScreen, Mac tetap download manual. Ditinjau lagi lewat ADR baru kalau budget-nya udah masuk.
