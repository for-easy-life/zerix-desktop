---
date: 2026-12-11
decision-makers: Aziz (Albasyir)
consulted: foreasylife-software-builder, Alvin (Bestelle)
---

# Feedback user mengirim ZIP log sesi ke tim Zerix

## Context and Problem Statement

Aziz (2026-12-11): "gw tu cuma pengen user click feedback dapet zip trus di kirim ke kita untuk di analisa." Untuk sekarang cukup itu, nanti di-update kalau ada kebutuhan baru. OTel bawaan upstream gak pernah diputuskan dipakai, dan dimatikan di [ADR 0002](0002-disable-otel-telemetry.md).

Yang udah ada di master `73807df` (0.5.0):

- **Tombol feedback di sesi.** Menu `⋯` di header sesi punya "Masukan" (`session-log-export/src/client/HeaderAction.tsx`). Tombol itu membuka dialog "Kirim masukan" (kategori + detail), dan kirimnya menambah event `feedback/record` ke log sesi (`command-feedback/src/index.ts`, `recordFeedback`). Slash command `/feedback <teks>` juga menambah event yang sama. Rating per pesan disembunyikan di Zerix (`ZERIX_CHANGES.md`, `TurnTailNodeView`).
- **Pembuat ZIP.** "Unduh log sesi" udah bikin ZIP log sesi plus subagent dan lampirannya lewat `sessionLogZipEntries` (`session-log-export/src/archive.ts`). PR #95 (belum merge) menambah redaksi secret di jalur yang sama.
- **Tapi isinya gak sampai ke kita.** Feedback cuma tersimpan lokal. Menu More → Feedback membuka form Jira Zerix (`contactFormUrl`, `https://zero-ops.atlassian.net/...`) tanpa log. Field `dsh_session_log` yang ikut di request chat dibuang platform-web-service sebelum diteruskan ke DeepSeek (`apps/platform/docs/dsh-login-api.md`), dan gak disimpan.
- **Auth desktop ke platform** udah ada: header `x-dsh-auth-token` (`credentials/deepseek-account-platform/src/protocol.ts`).
- platform-web-service belum punya object storage.

Pertanyaannya: gimana caranya, begitu user ngirim feedback, ZIP log sesinya sampai ke tim tanpa nambah infra berat?

## Decision Drivers

- Pemicunya feedback eksplisit dari user. Aktivitas biasa gak boleh ngirim apa-apa.
- Yang diterima tim harus ZIP yang sama dengan "Unduh log sesi", biar bisa dibuka pakai tool yang udah ada (`zerix-trace.py`).
- Gak nambah infra berat: gak ada collector, gak ada object storage baru.
- Diff ke upstream sekecil mungkin. Logika Zerix masuk paket di `packages/zerix/`.
- Log sesi bisa berisi isi chat, path file, dan output tool, jadi secret wajib diredaksi dan user harus tahu log-nya ikut terkirim.

## Considered Options

1. **Plugin Zerix bikin ZIP saat `feedback/record`, upload ke platform-web-service, lalu backend bikin issue Jira dengan ZIP sebagai lampiran.**
2. **Plugin yang sama, tapi backend nyimpen ZIP di object storage baru (R2/S3) plus halaman admin.**
3. **Nyalain lagi OTel `FEEDBACK_ONLY` upstream, diarahkan ke receiver OTLP di backend kita.**
4. **Tanpa kode: form Jira minta user lampirkan sendiri hasil "Unduh log sesi".**

## Decision Outcome

Opsi yang dipilih: "1. Plugin Zerix + upload ke platform-web-service + issue Jira", karena pemicu, pembuat ZIP, redaksi, dan auth semuanya udah ada di desktop. Kerja tim untuk feedback juga udah di Jira (form More → Feedback), dan Jira Cloud nyimpen lampiran tanpa kita nambah storage. Yang baru cuma lem penghubung di dua sisi.

### Desktop: paket `packages/zerix/feedback-upload`

- Plugin host yang dengerin event sesi `feedback/record` milik sesi itu sendiri (feedback warisan dari parent gak ikut dihitung, sama seperti aturan upstream).
- Begitu event itu tersimpan (setelah `flushLiveSessionLog`), ZIP sesi dibuat lewat `sessionLogZipEntries`, dengan redaksi `sessionLogRedact` dari PR #95. Kalau redaksi gak bisa disiapkan, upload batal (gagal tertutup), sama seperti export.
- Upload: `POST <platform origin>/api/v0/feedback`, `multipart/form-data` berisi `zip` plus field `session_id`, `category`, `text`, `app_version`, `os`. Header `x-dsh-auth-token` dari akun yang login. Kalau user belum login, gak ada upload.
- Batas ukuran ZIP 20 MB (field `Config`, bisa diubah dari `cordis.patch.yml`). Kalau lebih, lampiran biner dibuang dan cuma log JSONL yang dikirim.
- Upload jalan di background, gak nahan dialog. Toast-nya tetap toast "Terima kasih" yang udah ada. Upload yang gagal dicoba ulang sekali, lalu ditinggal. Gak ada outbox persisten.
- Dialog "Kirim masukan" dapet satu baris info "Log sesi ini ikut dikirim ke tim Zerix untuk dianalisis". Kunci locale-nya en/zh/id, teksnya ditulis Hardi (CMO). Ini satu-satunya sentuhan ke UI upstream (`ui-message-feedback`), ditaruh di akhir blok.
- `/feedback <teks>` ikut memicu upload, karena event-nya sama.

### Backend: platform-web-service

- Route `POST /api/v0/feedback`. Token dicek di `sessions` (`kind='dsh'`), sama seperti route desktop lain. Ukuran dibatasi 20 MB, dan rate limit 5 feedback per user per jam.
- Backend bikin issue di project Jira Zerix (yang dipakai form feedback sekarang) lewat Jira REST API: judul `Feedback desktop: <kategori>`, isinya teks user, `session_id`, user id, versi app, dan OS. ZIP dilampirkan ke issue itu. Email user gak ditulis di issue, cuma user id.
- Kredensial Jira (`NUXT_JIRA_*`) cuma ada di server, dipasang Infra. Desktop gak pernah pegang token Jira.
- Kalau Jira gagal, response 502 ke desktop dan dicatat di log. Desktop cukup coba ulang sekali.

### Consequences

- Good: tiap feedback otomatis jadi satu issue Jira berisi ZIP yang bisa langsung dianalisis, gak perlu user upload sendiri.
- Good: gak ada infra baru. Lampiran disimpan Jira Cloud, dan backend cuma meneruskan.
- Good: semua di sisi desktop ada di paket Zerix sendiri. Upstream kesentuh cuma satu baris info di dialog plus satu row bundle.
- Bad: isi ZIP (chat, path, output tool) masuk ke Jira. Akses project itu harus dibatasi ke tim, dan kebijakan privasi perlu nyebut bahwa feedback ngirim log sesi.
- Bad: redaksi itu best-effort (lihat batasan PR #95). Secret yang gak dikenal host bisa lolos.
- Bad: bergantung ke kuota dan batas lampiran Jira Cloud. Kalau feedback ramai, kita pindah ke opsi 2 lewat ADR baru.
- Neutral: implementasi desktop nunggu PR #95 merge, karena redaksi wajib ada.

### Confirmation

- Tes unit paket `feedback-upload`: `feedback/record` milik sesi sendiri memicu satu upload, feedback warisan parent gak memicu apa-apa, user belum login gak upload, redaksi gagal berarti upload batal, dan ZIP di atas batas cuma berisi JSONL.
- Tes backend (e2e platform-web-service): tanpa token 401, lebih dari 20 MB 413, lebih dari 5 per jam 429, dan request valid memanggil Jira dengan lampiran (Jira di-stub).
- QA web: kirim "Masukan" di sesi berisi secret palsu, upload ditangkap stub server, ZIP-nya dibuka, dan secret-nya `[REDACTED]`.
- Uji manual di staging: satu feedback dari installer muncul jadi issue Jira dengan ZIP.

## Pros and Cons of the Options

### 1. Plugin Zerix + platform-web-service + issue Jira

- Good: pakai ulang pemicu, ZIP, redaksi, auth, dan tempat kerja tim yang udah ada.
- Good: gak ada storage atau collector baru.
- Bad: butuh token Jira di server, plus route baru di backend.

### 2. Plugin Zerix + object storage baru + halaman admin

- Good: data penuh di tangan kita, retensi bisa diatur sendiri.
- Bad: bucket, kredensial, dan halaman admin baru, persis beban infra yang mau dihindari.
- Ditolak sementara. Tinjau ulang lewat ADR baru kalau volume feedback atau batas Jira jadi masalah.

### 3. OTel `FEEDBACK_ONLY` ke receiver OTLP kita

- Good: desktop cuma ganti URL, karena pemicu feedback-nya udah dibuat upstream.
- Bad: yang dikirim record OTLP per event, bukan ZIP. Backend harus nyusun ulang log, dan lampirannya gak ikut.
- Bad: exporter OTLP gak bawa token user, jadi endpoint-nya terbuka tanpa auth.
- Bad: butuh receiver OTLP, padahal ADR 0002 mematikan OTel biar gak ada collector.

### 4. User lampirkan sendiri hasil "Unduh log sesi" di form Jira

- Good: tanpa kode.
- Bad: user Zerix awam. Kebanyakan gak akan unduh lalu lampirkan, jadi tim jarang dapat log.
