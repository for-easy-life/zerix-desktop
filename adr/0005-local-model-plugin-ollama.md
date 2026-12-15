---
date: 2026-12-15
decision-makers: Aziz (Albasyir)
consulted: foreasylife-software-builder, Alvin (Bestelle)
---

# Plugin model lokal: katalog dari kita, rekomendasi sesuai spek, jalan di Ollama

## Context and Problem Statement

Aziz (2026-12-15): Zerix perlu plugin buat model lokal. User bisa download model dari daftar yang kita kurasi, dan rekomendasinya ngikutin spek komputer user. Plugin ini juga jadi pemanasan go-to-market sebelum Zorva, yang nanti pakai konsep yang sama. Alvin (2026-12-15): "kita nggak cari duit dari local model". Jadi plugin ini gratis, gak ada kredit, gak ada paywall.

Yang udah ada di master `0be074b`:

- **Adapter model sudah terpasang.** `@deepseek-ai/dsh-llm-pi-ai` di-mount di bundle base dalam keadaan dorman (0 route). Route baru aktif tanpa restart begitu namespace setting `llm-pi-ai` diisi (`packages/bundle/base/cordis.patch.yml:132-140`). Adapter ini mendukung server OpenAI-compatible yang di-host sendiri lewat `api: openai-completions` + `baseURL` (`packages/llm/llm-pi-ai/README.md:12,62`). Server lokal tanpa key tetap butuh header `Authorization` placeholder (README yang sama, baris 254).
- **Cara nulis route dari UI sudah ada di upstream.** `CustomProviderCard` cukup memanggil satu `settings.mutate` di `providers.<route>` (`packages/client/ui-settings-models/src/client/CustomProviderCard.tsx:11,171-180`). Paket Zerix juga sudah memakai `settings.mutate` (`packages/zerix/mcp-install-via-prompt`, `packages/zerix/ui-mcp-servers`).
- **Di Zerix, akses provider dan plugin ditutup.** Blok "Add model provider" dan panel Plugins disembunyikan (`ZERIX_CHANGES.md:61-74,90-95`). User awam gak bisa menambah provider atau install plugin sendiri, jadi plugin ini harus ikut dikirim di dalam app.
- Desktop gak punya mesin inference lokal sama sekali.

Pertanyaannya: gimana user awam bisa milih model lokal yang cocok sama komputernya, download, lalu langsung chat, dengan perubahan ke upstream DSH sekecil mungkin?

## Decision Drivers

- Bisa dipakai user awam: tanpa terminal, tanpa edit config.
- Daftar model dikontrol kita, bukan hardcode di desktop. Ganti daftar gak perlu rilis app.
- Pakai yang sudah jadi (prinsip Aziz/Alvin). Gak nulis mesin inference atau adapter LLM sendiri.
- Diff ke upstream sekecil mungkin. Logika masuk paket `packages/zerix/`.
- Spek komputer user gak dikirim ke server.
- Konsepnya bisa dipakai ulang di Zorva.

## Considered Options

1. **Plugin Zerix yang mengendalikan Ollama yang di-install user, lalu menyambungkannya ke `llm-pi-ai`.**
2. **Plugin Zerix yang membawa mesin inference sendiri (`node-llama-cpp`) di dalam proses Host.**
3. **Plugin Zerix yang mengunduh binary `llama-server` resmi llama.cpp dan menjalankannya sebagai child process.**
4. **Bundle tipis tanpa UI, cuma route `llm-pi-ai` ke `localhost`. User install model sendiri lewat CLI Ollama.**

## Decision Outcome

Opsi yang dipilih: "1. Plugin Zerix + Ollama", karena Ollama sudah menangani hal paling berat: deteksi dan offload GPU (CUDA/Metal/Vulkan), penyimpanan model, download dengan progres (`POST /api/pull`), dan endpoint `/v1/chat/completions` yang mendukung streaming dan tool calling. Endpoint itu bisa langsung dipakai `llm-pi-ai` yang sudah terpasang. Yang perlu kita tulis tinggal katalog, aturan rekomendasi, dan satu halaman Settings.

### Paket desktop `packages/zerix/local-models`

- Paket Zerix dengan sisi Host dan Client, ikut di bundle `web-app` (sama seperti `ui-mcp-servers`). Jadi plugin ini built-in, bukan install dari Plugins.
- **Host:**
  - Cek Ollama lewat `GET <ollamaOrigin>/api/version`. `ollamaOrigin` adalah field `Config` dengan default `http://127.0.0.1:11434`.
  - Ambil katalog dari backend (lihat Backend), simpan cache terakhirnya di `DSH_HOME`.
  - Baca spek lewat `systeminformation` (MIT): total RAM, GPU, dan VRAM. Di Apple Silicon memorinya unified, jadi yang dipakai RAM.
  - Download lewat `POST /api/pull` dengan progres `completed`/`total` yang diteruskan ke UI.
  - Sesudah download selesai, buat model turunan `zerix-<id>` lewat `POST /api/create` dengan `parameters.num_ctx` dari katalog. Ini wajib, karena default Ollama cuma 4k context di VRAM < 24 GiB, padahal Ollama sendiri menyarankan minimal 64000 token untuk agent dan coding (docs.ollama.com/context-length).
  - Terakhir, tulis route `zerix-local` ke namespace `llm-pi-ai` lewat `settings.mutate`: `api: openai-completions`, `baseURL: <ollamaOrigin>/v1`, header `Authorization: Bearer ollama`, dan daftar model.
  - Daftar model di route itu adalah **semua model yang terpasang di Ollama user** (`GET /api/tags`), bukan cuma yang dari katalog (Alvin, 2026-12-15). Daftar ini disinkronkan ulang setiap halaman dibuka dan setiap download atau hapus selesai. Model di luar katalog dipakai apa adanya dengan context bawaan Ollama, dan di halaman diberi label "di luar katalog". Model-model ini langsung muncul di pemilih model di samping Zerix Account.
- **Client:** halaman Settings milik Zerix, "Model lokal", `order: 900` (pola yang sama dengan halaman Server MCP). Isinya:
  - kalau Ollama belum ada: tombol "Install Ollama" yang membuka `https://ollama.com/download` di browser, plus tombol "Cek lagi";
  - spek yang terdeteksi (RAM, GPU, VRAM);
  - daftar model dari katalog, tiap model diberi label rekomendasi;
  - tombol Download/Hapus dengan progres per model.
  Semua teks ada di en/zh/id. Copy final ditulis Hardi (CMO).
- Host dan Client berkomunikasi lewat Remote baru milik paket ini, di-mount dengan satu baris `// Zerix` di `packages/api/remotes/src/client/index.ts` (pola MCP).

### Aturan rekomendasi (dihitung lokal)

Tiap entri katalog punya `min_vram_mb` dan `min_ram_mb`. Hasilnya:

- **Direkomendasikan:** muat di VRAM, atau di RAM unified untuk Apple Silicon.
- **Bisa, tapi lambat:** cuma muat di RAM (jalan di CPU).
- **Gak cukup:** tombol Download dimatikan.

Model teratas yang ditandai "Pilihan terbaik" adalah model terbesar yang masih berstatus Direkomendasikan. Angka spek gak pernah dikirim ke server.

### Backend: platform-web-service

- Endpoint `GET /api/v0/local-models`, publik tanpa login (model lokal gak menyentuh akun atau kredit), dengan header cache.
- Respons: `{ version, models: [{ id, ollama_tag, display_name, description: {en, id}, size_bytes, min_ram_mb, min_vram_mb, num_ctx, capabilities: ["tools", "vision"] }] }`.
- Sumbernya file JSON di repo backend, diubah lewat PR. Halaman admin baru dibuat lewat ADR baru kalau gonta-ganti daftar mulai sering.
- Katalog cuma menentukan model mana yang **kita sarankan untuk di-download** dan batas speknya. Katalog tidak membatasi model yang bisa dipakai, karena yang terpasang di Ollama tetap muncul semua. Isi katalog awal (model apa saja, berapa batas spek) menunggu keputusan Aziz/Alvin. Engineering cuma menyiapkan format dan satu contoh.

### Per target

- **Windows (NSIS/MSIX) dan macOS (dmg):** jalan, dengan syarat Ollama terpasang.
- **Docker:** halaman gak didaftarkan selama `ollamaOrigin` gak di-set eksplisit di `cordis.patch.yml`. Tanpa itu, `127.0.0.1` di dalam container bukan Ollama milik host.

### Consequences

- Good: gak ada mesin inference atau adapter LLM buatan sendiri. GPU, download, dan format model diurus Ollama. Chat lewat `llm-pi-ai` yang sudah teruji upstream.
- Good: daftar model dan batas spek bisa diganti dari backend tanpa rilis app.
- Good: sentuhan ke upstream cuma wiring: row bundle `web-app` + `package.json`, `tsconfig` paths, satu baris di `remotes`, dan katalog yang di-generate. Gak ada logika upstream yang berubah.
- Bad: user harus install Ollama sendiri sekali. Ini satu langkah tambahan buat user awam.
- Bad: model lokal yang kecil lemah di tool calling dan instruksi agent yang panjang, jadi kualitasnya jauh di bawah Zerix Basic/Pro. UI harus jujur soal ini (copy dari Hardi).
- Bad: route `zerix-local` ditulis lewat `settings.mutate` milik `llm-pi-ai`. Kalau upstream mengubah format profilnya, gak ada konflik git, tapi plugin perlu disesuaikan setelah sync.
- Bad: deteksi VRAM lewat `systeminformation` bisa salah di sebagian GPU, terutama GPU terintegrasi di Windows. Kalau hasilnya gak jelas, kita turun ke aturan RAM.
- Neutral: gak ada pendapatan dari fitur ini, sesuai keputusan Alvin.

### Confirmation

- Tes unit paket:
  - aturan rekomendasi untuk spek palsu: GPU 8 GB, tanpa GPU, Apple Silicon 16 GB;
  - parsing progres `/api/pull` dari server Ollama tiruan;
  - `/api/create` mengirim `num_ctx` dari katalog;
  - route `zerix-local` yang ditulis sama persis dengan format `CustomProviderCard`;
  - Docker tanpa `ollamaOrigin` gak mendaftarkan halaman.
- QA web di sandbox dengan server Ollama tiruan (`/api/version`, `/api/pull`, `/api/create`, `/v1/chat/completions`): download sampai 100%, model muncul di pemilih, lalu satu chat terkirim ke tiruan.
- Uji di hardware asli oleh Alvin: Windows dengan Ollama dan GPU NVIDIA, satu model dari katalog, chat + satu tool call.
- `ZERIX_CHANGES.md` dapat entri "Fitur baru".

## Pros and Cons of the Options

### 1. Plugin Zerix + Ollama

- Good: semua bagian berat sudah jadi dan dirawat pihak lain. Endpoint OpenAI-compatible-nya langsung cocok dengan `llm-pi-ai`.
- Good: model yang sudah ada di Ollama user bisa dipakai bareng aplikasi lain.
- Bad: ada ketergantungan ke aplikasi pihak ketiga yang harus di-install user.

### 2. `node-llama-cpp` di dalam Host

- Good: gak perlu install apa-apa lagi. Paket ini sudah punya download model dan deteksi GPU/VRAM.
- Bad: belum ada adapter DSH untuknya. Kita harus menulis provider LLM sendiri, termasuk tool calling dan streaming. Itu kode custom yang besar.
- Bad: binary native per platform, plus build CUDA yang besar, harus ikut dipaketkan di installer Electron dan MSIX.
- Ditolak sementara. Tinjau ulang lewat ADR baru kalau langkah install Ollama terbukti jadi penghambat utama adopsi.

### 3. `llama-server` resmi sebagai child process

- Good: OpenAI-compatible dan tanpa install terpisah.
- Bad: kita yang harus mengurus download binary per OS dan GPU, update, start/stop proses, dan penyimpanan model. Itu sama saja menulis ulang Ollama.

### 4. Bundle tipis tanpa UI

- Good: kodenya paling sedikit.
- Bad: gak memenuhi kebutuhannya: gak ada katalog dari kita, gak ada rekomendasi spek, dan user awam gak bisa install lewat CLI.

## More Information

- Ollama API: https://docs.ollama.com/api/pull, https://docs.ollama.com/openai, `CreateRequest.parameters` di https://docs.ollama.com/openapi.yaml.
- `systeminformation` (MIT). Versi dipilih saat implementasi: 6.0.0 baru rilis 2026-12-12, jadi kalau ada regresi kita pakai rilis 5.x terakhir.
- `node-llama-cpp` 3.22.4 (MIT) dicatat sebagai alternatif di opsi 2.
- Pola halaman Settings Zerix: `packages/zerix/ui-mcp-servers`.
