---
date: 2026-12-14
decision-makers: Alvin (Bestelle, CTO), Aziz (Albasyir)
consulted: foreasylife-software-builder
---

# Channel nightly dari setiap commit di master

Menggantikan sebagian [ADR 0001](0001-desktop-update-channel.md): bagian "`nightly` gak dipake".

## Context and Problem Statement

ADR 0001 cuma bikin dua channel: `stable` dari tag rilis dan `develop` dari tag `-rc`. Akibatnya tester baru dapet build setelah ada yang motong tag, dan perubahan di master gak bisa dicoba di Windows/Mac asli sebelum rilis.

Alvin (2026-12-14) minta tiga channel:

> Stable: Tagged Release · Develop: Tagged Pre-release · Nightly: Every Commit

Repo `zerix-desktop` dan `zerix-desktop-dist` sekarang publik, jadi runner GitHub-hosted gratis buat build tiap commit.

Upstream DSH (`dsh-v0.3.0-rc.1`) udah nyiapin semua bahannya:

- Channel `nightly` cuma bisa dipilih di instalasi yang di-unlock (`apps/desktop/src/update-settings.ts`, "only an unlocked installation may select nightly").
- Versi build non-rilis lewat `DSH_DESKTOP_BUILD_VERSION`, formatnya `<versi>-test.<YYYYMMDD>.<run>` (versi master stabil) atau `<versi>-<pre>.<YYYYMMDD>.<run>` (versi master prerelease). Formatnya divalidasi `semver` yang sama dengan electron-updater (`apps/desktop/scripts/desktop-build-version.mjs`).

Pertanyaannya: gimana tiap commit di master jadi build nightly yang bisa di-update otomatis, tanpa nyampur ke user `stable`?

## Decision Drivers

- Tiap merge ke master bisa dites di mesin asli tanpa motong tag.
- User `stable` dan `develop` gak pernah dapet build nightly.
- Pake mekanisme versi dan channel bawaan upstream, bukan bikin sendiri.
- Gak nambah kredensial lintas repo kalau bisa dihindari.

## Considered Options

1. **Dist polling master tiap jam**: workflow terjadwal di `zerix-desktop-dist` ngecek SHA `master`, lalu build kalau SHA-nya belum pernah di-build.
2. **Push di repo desktop kirim `repository_dispatch` ke dist**: build langsung tiap push.
3. **Build terjadwal sekali sehari (nightly harfiah).**

## Decision Outcome

Opsi yang dipilih: "1. Dist polling master tiap jam", karena master itu PR-only, jadi tiap SHA baru = satu merge, dan polling per jam praktis sama dengan "every commit" tanpa perlu token lintas repo. Deploy key yang udah dipake dist (`ZERIX_DESKTOP_DEPLOY_KEY`, read-only) cukup buat checkout.

### Channel

- `stable`: tag `zerix-vX.Y.Z`, GitHub Release biasa (tetap ADR 0001).
- `develop`: tag `zerix-vX.Y.Z-rc.N`, GitHub Release prerelease (tetap ADR 0001).
- `nightly`: tiap SHA baru di `master`. Versi `DSH_DESKTOP_BUILD_VERSION=<versi master>-test.<YYYYMMDD>.<run_number>`, atau `<versi>-<pre>.<YYYYMMDD>.<run_number>` kalau versi master prerelease.
- Installer publik tetap dikunci ke `stable`. Tester masuk `nightly` dengan install installer nightly (channel ditanam di installer) atau unlock channel di instalasi yang ada, sesuai mekanisme upstream.

### Pipeline dist

- Workflow `nightly.yml`: `schedule` tiap jam + `workflow_dispatch`, `concurrency` satu grup dengan `cancel-in-progress: false`.
- Job pertama ngebandingin SHA `master` dengan SHA nightly terakhir (dari `provenance.json` release nightly terbaru). Kalau sama, stop.
- Build pake job matrix yang sama dengan `build-unsigned.yml` (exe Windows + dmg Mac), dengan `DSH_DESKTOP_UPDATE_CHANNEL=nightly`.
- Hasilnya jadi GitHub Release prerelease tag `zerix-nightly-<versi build>`, terus feed `nightly.yml` per target di-commit ke branch Pages (layout sama kayak ADR 0001).
- Retensi: cuma 10 release nightly terakhir yang disimpen, sisanya dihapus beserta tag-nya. Feed selalu nunjuk build terbaru.
- MSIX gak dibuat buat nightly.

### Consequences

- Good: tiap merge bisa langsung dites di Windows/Mac asli, tanpa motong tag.
- Good: versi nightly selalu naik sesuai `semver`, jadi electron-updater nawarin update ke build terbaru.
- Good: gak ada kredensial baru.
- Bad: jeda maksimal ±1 jam dari merge sampai build mulai.
- Bad: setelah rilis stable `X.Y.Z`, versi master harus langsung di-bump ke versi berikutnya. Kalau gak, build nightly `X.Y.Z-test.*` lebih rendah dari `X.Y.Z` (aturan `semver`), dan tester nightly yang terlanjur di `X.Y.Z` gak dapet nightly baru sampai bump.
- Bad: tiap build nightly makan menit runner macOS. Repo publik gratis, tapi antre bareng build rilis.
- Neutral: build nightly tetap unsigned dan kena SmartScreen, sama kayak `stable` dan `develop`.

### Confirmation

- Merge PR ke master menghasilkan release `zerix-nightly-*` dalam ≤ 2 jam, dan `provenance.json`-nya nyebut SHA merge itu.
- Dua jadwal berturut-turut tanpa merge baru gak menghasilkan build kedua.
- Instalasi nightly lama nawarin update ke nightly terbaru. Instalasi `stable` gak pernah nawarin build nightly. Dua-duanya dites Alvin di Windows asli.
- Jumlah release nightly gak pernah lebih dari 10.

## Pros and Cons of the Options

### 1. Polling tiap jam

- Good: gak butuh token lintas repo.
- Good: kalau runner antre atau gagal, jadwal berikutnya otomatis ngejar SHA terakhir.
- Bad: jeda sampai 1 jam.

### 2. `repository_dispatch` dari repo desktop

- Good: build langsung tiap push.
- Bad: repo desktop gak punya workflow (workflow upstream sengaja dihapus Zerix), jadi perlu workflow baru plus token/App yang bisa nulis ke dist. Itu kredensial baru, urusan Infra.
- Ditolak sementara. Ditinjau lagi lewat ADR baru kalau jeda 1 jam kerasa kelamaan.

### 3. Build sekali sehari

- Good: paling hemat runner.
- Bad: gak sesuai permintaan "every commit". Merge pagi baru bisa dites besok.

## More Information

- [ADR 0001](0001-desktop-update-channel.md): feed di GitHub Pages dist, binary di GitHub Release, Windows exe auto-update unsigned, Mac manual.
- Upstream `dsh-v0.3.0-rc.1`: `apps/desktop/scripts/desktop-build-version.mjs`, `apps/desktop/src/update-settings.ts`, `apps/desktop-publisher/src/desktop-auto-update-environment.mjs`.
- Implementasi nunggu PR sync `dsh-v0.3.0-rc.1` merge, sama kayak ADR 0001.
