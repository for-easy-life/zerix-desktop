---
date: 2026-12-11
decision-makers: Aziz (Albasyir)
consulted: foreasylife-software-builder, Alvin (Bestelle)
---

# Matikan OpenTelemetry bawaan upstream di Zerix Desktop

## Context and Problem Statement

Zerix Desktop mewarisi dua kanal OpenTelemetry (OTLP/HTTP) dari DeepSeek Harness. Di master `73807df` (0.5.0) dua-duanya nyala, dan tujuan default-nya collector DeepSeek, bukan server kita:

- **Log sesi** (`session-telemetry-otel`, bundle `base`): mode `FEEDBACK_ONLY`, URL `DSH_TELEMETRY_OTLP_URL ?? https://dsh-otel-collector.deepseeksvc.com/v1/logs`. Isi log sesi dikirim setelah user ngasih feedback (`/feedback` atau rating pesan).
- **Analytics produk** (`desktop-product-telemetry` + `product-analytics`, bundle `web-app`, profil `desktop`): `enabled: true`, endpoint `DSH_PRODUCT_ANALYTICS_OTLP_URL`. Variabel itu gak pernah diisi di `zerix-desktop` maupun `zerix-desktop-dist`, jadi jatuh ke default schema `https://dsh-otel-collector.deepseeksvc.com/v1/logs`. Isinya klik onboarding/auth, mode kirim pesan, kompresi konteks, toggle plugin, OS/arch/CPU, plus `device_id`/`user_id` kalau ada.

`DSH_TELEMETRY_DISABLED=1` di workflow dist cuma env job CI, gak ikut ke installer, dan cuma mematikan log sesi.

Aziz gak pernah memutuskan Zerix pakai OTel. Ini ikut kebawa dari upstream. Dia minta dimatikan (diteruskan Alvin, 2026-12-11) karena khawatir beban infra. Kebutuhan sebenarnya cuma ZIP log sesi dikirim ke tim waktu user ngasih feedback, dan itu diputuskan di [ADR 0003](0003-feedback-session-log-zip-upload.md). Kita juga gak punya collector OTLP sendiri, jadi data yang terkirim saat ini cuma berakhir di DeepSeek.

Pertanyaannya: gimana mematikan dua kanal itu dengan diff sekecil mungkin ke upstream?

## Decision Drivers

- Gak ada data user yang terkirim ke server DeepSeek.
- Gak nambah beban infra kita (gak ada collector baru).
- Diff ke upstream sekecil mungkin, biar sync tag DSH berikutnya gak konflik.
- Pakai saklar yang udah disediakan dan dites upstream, bukan kode baru.

## Considered Options

1. **Matikan lewat config bundle**: row `session-telemetry-otel` diberi `disabled: true`, `product-analytics` diberi `enabled: false`.
2. **Arahkan ke collector OTLP milik kita** (isi `DSH_TELEMETRY_OTLP_URL` dan `DSH_PRODUCT_ANALYTICS_OTLP_URL` saat packaging).
3. **Isi `DSH_TELEMETRY_DISABLED` di runtime aplikasi** (misalnya dari `zerix-paths.ts`).
4. **Hapus paket OTel dari bundle.**

## Decision Outcome

Opsi yang dipilih: "1. Matikan lewat config bundle", karena dua saklar itu memang disediakan upstream: `disabled: true` di row log sesi adalah keadaan yang sama persis dengan hasil opt-out upstream (`resolveTelemetryPatch`, `packages/boot/app-boot/src/profile-context.ts`), dan `enabled: false` di `product-analytics` adalah jalur yang dites di `packages/bundle/web-app/tests/product-analytics.spec.ts` (report tidak membaca identitas dan tidak mengirim). Perubahannya dua baris YAML plus tes yang mengunci nilainya.

### Cakupan

- Berlaku untuk semua target yang memakai bundle ini: Windows (exe + MSIX), macOS (dmg), dan Docker.
- Row `otel` dan `desktop-product-telemetry` tetap terpasang. Upstream mendokumentasikan bahwa memasangnya saja tidak membuat antrean, identitas, atau koneksi jaringan.
- Kanal `session-log-deepseek` (field `dsh_session_log` di request LLM ke origin inference kita) bukan OTel dan tidak diubah di ADR ini.

### Consequences

- Good: tidak ada lagi request OTLP ke `dsh-otel-collector.deepseeksvc.com` dari Zerix.
- Good: tidak ada beban infra baru, dan konflik saat sync DSH cuma di dua baris itu.
- Bad: tim tidak dapat data analytics produk sampai ada keputusan analytics baru (misalnya event server-side di platform-web-service).
- Neutral: feedback user (`/feedback`, rating pesan) tetap tersimpan lokal di sesi, cuma tidak diunggah.
- Neutral: user yang paham bisa menyalakan lagi lewat `~/.zrx/profiles/desktop/cordis.patch.yml`; endpoint default-nya tetap DeepSeek.

### Confirmation

- `packages/bundle/base/tests/base.spec.ts` mengunci `disabled: true` di row `session-telemetry-otel`.
- `packages/bundle/web-app/tests/product-analytics.spec.ts` mengunci policy awal `false` dan memastikan report saat mati tidak memanggil emit.
- Uji manual di installer: pantau trafik ke `deepseeksvc.com` saat onboarding, kirim pesan, dan kirim feedback. Hasil yang diharapkan: tidak ada request.

## Pros and Cons of the Options

### 1. Matikan lewat config bundle

- Good: dua baris, saklar resmi upstream, sudah dites.
- Good: berlaku sama di desktop dan Docker.
- Bad: kalau upstream mengganti nama row atau saklar, patch harus dipasang ulang saat sync.

### 2. Arahkan ke collector milik kita

- Good: tim tetap dapat data.
- Bad: butuh collector OTLP baru, persis beban infra yang mau dihindari Aziz.
- Bad: log sesi bisa berisi isi percakapan, jadi butuh kebijakan privasi dan retensi dulu.
- Ditolak sementara; tinjau ulang lewat ADR baru kalau tim butuh analytics produk dari desktop.

### 3. Isi `DSH_TELEMETRY_DISABLED` di runtime

- Good: pakai saklar upstream.
- Bad: cuma mematikan log sesi, analytics produk tetap jalan.
- Bad: nambah patch di kode boot desktop, lebih rawan konflik daripada YAML.

### 4. Hapus paket OTel dari bundle

- Good: paling bersih secara runtime.
- Bad: diff besar ke `package.json`, lockfile, katalog generated, dan konsumen (`product-analytics` meng-inject `productTelemetry`), jadi konflik di tiap sync DSH.
