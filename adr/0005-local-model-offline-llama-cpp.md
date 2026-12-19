---
date: 2026-12-16
decision-makers: Aziz (Albasyir)
consulted: foreasylife-software-builder, Alvin (Bestelle)
---

# Model offline di Zerix: llama.cpp diunduh dan dijalankan Zerix sendiri

## Context and Problem Statement

Kebutuhan dari Aziz dan Alvin (Discord, 2026-12-15 s.d. 2026-12-19):

- Model berjalan benar-benar lokal. User membuka Zerix, memilih model offline di pemilih model, mengunduhnya kalau belum ada, lalu langsung memakainya.
- Tanpa dependency lain: Zerix sendiri yang mengunduh dan memasang mesinnya. Ollama gak dipakai.
- Tanpa backend For Easy Life.
- Model offline tampil sebagai grup "Local model", setara dengan "Foreasylife Account", dengan ikon `?` yang membuka artikel blog tentang model lokal.
- Daftarnya pendek: cuma model yang direkomendasikan untuk spek PC user, plus pilihan "Lainnya…" untuk model di luar rekomendasi.
- Rekomendasi otomatis mengikuti PC user dan memakai GPU, CPU, atau keduanya. Gak harus sempurna, yang penting mekanismenya ada. Isi rekomendasi awal ditentukan engineering dulu, lalu dicek Alvin.
- Semua kode ada di plugin. Komponen UI upstream gak diubah, dan perubahan kode sekecil mungkin.
- Fitur ini gratis, gak dimonetisasi. Konsepnya nanti dipakai ulang di Zorva.

Yang sudah ada di master `0be074b`:

- **Adapter model sudah terpasang.** Bawaan upstream: `@deepseek-ai/dsh-llm-pi-ai` di-mount dorman di bundle base dengan 0 route. Route aktif tanpa restart begitu namespace setting `llm-pi-ai` diisi (`packages/bundle/base/cordis.patch.yml:132-140`). Adapter ini bisa bicara dengan server OpenAI-compatible yang di-host sendiri (`api: openai-completions` + `baseURL`, `packages/llm/llm-pi-ai/README.md:12,62`). Server tanpa key tetap butuh header `Authorization` (README yang sama, baris 254).
- **Route ditulis lewat satu `settings.mutate`** di `providers.<route>`, pola yang dipakai `CustomProviderCard` (`packages/client/ui-settings-models/src/client/CustomProviderCard.tsx:171-180`). Paket Zerix juga sudah memakai pola ini (`packages/zerix/ui-mcp-servers`).
- **Pemilih model cuma punya satu slot,** yaitu label per model (`conversation.input.model.label`, `packages/client/ui-model-selection/src/client/ModelSelect.tsx:448`). Slot ini dirender di dalam `<button>` item model, jadi gak bisa diisi tombol lain.
- **Pemilih model menyaring grup provider.** Tanpa BYOK, cuma grup `deepseek-account` ("Foreasylife Account") yang ditampilkan (`ModelSelect.tsx:97-101`, patch Zerix dari Alvin). Route `llm-pi-ai` baru gak akan kelihatan tanpa mengubah filter itu.
- **Judul grup cuma teks.** `MenuGroup` menerima `label: string` (`packages/client/ui-primitives/src/MenuGroup.tsx:10`), jadi belum bisa ada ikon `?` di sebelahnya.
- **Di Zerix, panel Plugins dan "Add model provider" disembunyikan** (`ZERIX_CHANGES.md:61-74,90-95`), jadi fitur ini harus ikut dikirim di dalam app.
- Desktop belum punya mesin inference lokal sama sekali.

Pertanyaannya: mesin inference apa yang dipasang dan dijalankan Zerix sendiri, dan bagaimana menyambungkannya ke pemilih model dengan perubahan upstream sekecil mungkin?

## Decision Drivers

- Tanpa install apa pun di luar Zerix.
- Installer Zerix gak boleh membengkak buat user yang gak pakai model offline.
- Pakai yang sudah jadi. Gak menulis mesin inference, adapter LLM, atau downloader model sendiri.
- Diff ke upstream sekecil mungkin. Logikanya masuk paket `packages/zerix/`.
- Tanpa backend For Easy Life sama sekali. Index ikut di dalam plugin.
- Spek komputer user gak dikirim ke server.

## Considered Options

1. **Zerix mengunduh binary resmi `llama-server` (llama.cpp) saat pertama dipakai, lalu menjalankannya dalam mode router.**
2. **`node-llama-cpp` di dalam proses Host.**
3. **Binary `llama-server` dibawa di dalam installer.**
4. **Ollama yang di-install user** (isi awal ADR ini, ditolak Aziz).
5. **`llamafile`, satu executable untuk semua OS.**

## Decision Outcome

Opsi yang dipilih: "1. Unduh `llama-server` resmi saat pertama dipakai, jalankan dalam mode router". Alasannya, `llama-server` sendiri sudah menyediakan hampir semua bagian yang dibutuhkan:

- endpoint `/v1/chat/completions` OpenAI-compatible dengan streaming dan tool calling untuk hampir semua model (`--jinja`, aktif default), jadi langsung cocok dengan `llm-pi-ai` yang sudah terpasang;
- **mode router**: satu proses melayani banyak model, memuat model otomatis sesuai field `model` di request, dan membongkar model lama kalau memori gak cukup (`--models-max`, `--models-memory-margin`);
- unduh model dari Hugging Face lewat `POST /models` dengan progres di `GET /models/sse` (`download_progress`, `download_finished`). Unduhan bisa dijeda dan dilanjutkan, dan `DELETE /models` menghapusnya;
- build resmi per platform di setiap rilis GitHub `ggml-org/llama.cpp`.

Dengan begitu yang kita tulis cuma pengelola proses, katalog, aturan rekomendasi, dan UI. Semuanya ada di paket `packages/zerix/local-models` (Host + Client), ikut di bundle `web-app` seperti `ui-mcp-servers`. Host dan Client berkomunikasi lewat Remote milik paket ini, yang di-mount dengan satu baris `// Zerix` di `packages/api/remotes/src/client/index.ts` (pola MCP).

### Mesin: binary `llama-server`

- Binary-nya diunduh di latar belakang saat user pertama kali membuka pemilih model, bukan saat install Zerix. Binary ini dipakai juga untuk membaca GPU (lihat "GPU, CPU, atau keduanya"). Tempatnya `$DSH_HOME/local-models/bin/<build>/`.
- Varian per platform:
  - Windows x64: build Vulkan (sekitar 29 MB, jalan di GPU NVIDIA, AMD, dan Intel tanpa CUDA toolkit), dengan build CPU sebagai cadangan kalau Vulkan gagal start.
  - Windows arm64: build CPU.
  - macOS Apple Silicon: build `macos-arm64` (Metal, sekitar 16 MB).
  - macOS Intel: gak didukung, karena rilis llama.cpp gak menyediakan build `macos-x64`. Model offline gak ditampilkan.
  - Docker: dimatikan. Docker itu jalur cloud dan biasanya tanpa GPU.
- Versi build (tag `bNNNNN`), URL, dan `sha256` tiap varian ditulis di index bawaan plugin (`src/default-catalog.ts`). `sha256` diambil dari field `digest` aset rilis GitHub. File yang `sha256`-nya gak cocok dibuang dan gak dijalankan.
- Prosesnya di-spawn oleh Host saat model offline pertama dipakai, di `127.0.0.1` dengan port acak dan `--api-key` acak per sesi app. Proses dimatikan saat Zerix keluar, dan juga dimatikan setelah 10 menit tanpa request (field `Config`), supaya RAM/VRAM user lepas.
- Argumen: `--models-dir $DSH_HOME/local-models/models`, `--models-preset <file preset yang ditulis plugin>` (berisi `ctx-size` per model dari katalog), dan `--models-max 1`.

### Daftar model dan pemilih model

- Plugin menulis route `zerix-offline` ke namespace `llm-pi-ai` lewat `settings.mutate`: `api: openai-completions`, `baseURL: http://127.0.0.1:<port>/v1`, header `Authorization: Bearer <key sesi>`, dan daftar model (yang sudah diunduh plus model katalog yang belum).
- Daftar ini diambil dari `GET /models` milik router, jadi semua model di folder model ikut muncul, termasuk yang bukan dari katalog (sesuai catatan Alvin, 2026-12-15). Daftar ditulis ulang tiap app start, tiap unduhan selesai, dan tiap model dihapus. Port dan key baru per start juga ikut tertulis di sini.
- **Grup "Local model" setara dengan "Foreasylife Account".** Route `zerix-offline` punya `displayName: Local model`, jadi tampil sebagai grup sendiri di dropdown, dengan model-modelnya di bawahnya. Di sebelah judul grup ada ikon `?` yang membuka artikel blog foreasy.life tentang model lokal di browser. URL-nya ada di index bawaan plugin (`helpUrl`). Artikelnya ditulis Hardi (CMO).
- Isi grup dibuat pendek:
  - model yang sudah diunduh, selalu tampil;
  - **Rekomendasi**: maksimal 3 model yang belum diunduh, yaitu tiga teratas hasil "Rekomendasi untuk PC ini" (lihat bagian GPU/CPU);
  - baris **"Lainnya…"** di paling bawah grup. Baris ini membuka daftar di luar rekomendasi (lihat "Daftar Lainnya"). Karena pemilihnya milik plugin, baris ini gak butuh perubahan upstream.
- Model yang belum diunduh tetap bisa dipilih. Pemilih milik plugin (lihat di bawah) menampilkan ukuran dan label rekomendasi di samping nama, contohnya "4,5 GB · Tercepat (GPU)". Begitu model yang belum diunduh dipilih, unduhan langsung jalan, dan progresnya tampil di label tombol pemilih ("Mengunduh 34%"). Kalau user kirim pesan sebelum unduhan selesai, router menolak request karena modelnya belum ada di disk. Pesan error persis yang sampai ke user dicek saat implementasi, dan diganti jadi "model masih diunduh" kalau ada seam-nya. Model yang berlabel "Gak cukup" gak dimasukkan ke grup.
- **Nol perubahan di komponen UI upstream.** Plugin mendaftarkan pemilih model miliknya sendiri ke slot `conversation.input.model` dengan `priority: -1`. Ini mekanisme shadowing resmi di `ui-slots`: kalau ada beberapa isian di satu slot, yang priority-nya paling rendah yang dirender, dan upstream sendiri memakainya (`ui-subagent`, `priority: -10`). Pemilih upstream (`ModelSelect.tsx`) tetap ada tapi gak tampil, dan filter BYOK maupun `MenuGroup` gak disentuh.
- Pemilih milik plugin memakai data yang sama dengan upstream: `ModelDirectoryResolver` (`ctx.modelDirectories`, diekspor `ui-model-selection`) dan `select` yang sama. Jadi pilihan model tetap tersimpan di sesi dan tetap sinkron dengan perintah `/model`. Pemilih ini menampilkan grup Foreasylife Account dan Local model (dengan ikon `?`), plus panel effort, dan memakai primitive `ui-primitives` (`MenuGroup`, `MenuSurface`) supaya tampilannya sama.
- File upstream yang tetap tersentuh cuma wiring yang dibutuhkan semua paket Zerix, persis seperti `ui-mcp-servers`: row di bundle `web-app` + `package.json`, `tsconfig` paths/references, dan katalog yang di-generate. Mount Remote dicoba dari dalam paket sendiri. Kalau gak bisa, baru pakai satu baris `// Zerix` di `packages/api/remotes/src/client/index.ts`, pola yang sama dengan MCP.
- Hapus model dilakukan lewat ikon hapus di baris model yang sudah diunduh, di dalam pemilih. Gak ada halaman Settings terpisah (lihat bagian berikut).
- Semua teks ada di en/zh/id. Copy final ditulis Hardi (CMO).

### Biar kode plugin sesedikit mungkin

Aturannya: setiap kemampuan yang sudah dimiliki `llama-server`, upstream DSH, Node, atau OS dipakai apa adanya. Kode baru cuma lem penghubungnya.

**Gak kita tulis, karena sudah ada:**

- Unduh model, progres, jeda/lanjut, hapus file model, load/unload, pilih GPU, dan context per model: semuanya dari `llama-server` mode router (`POST /models`, `GET /models/sse`, `DELETE /models`, `--models-preset`).
- Chat, streaming, tool calling, dan retry: dari `llm-pi-ai`. Plugin cuma menulis satu profil route.
- Simpan pilihan model per sesi dan sinkron dengan `/model`: dari `ModelDirectoryResolver` + `select` milik `ui-model-selection`.
- Tampilan menu: `MenuSurface` dan `MenuGroup` dari `ui-primitives`.
- Membuka link blog: `window.open` biasa, sama seperti link Feedback.
- Ekstrak binary: `tar` bawaan OS. Windows 10 1809 ke atas (target minimum MSIX kita) sudah punya `tar.exe` yang bisa membuka `.zip`, dan macOS punya `tar`. Jadi gak perlu dependency unzip.
- Verifikasi file: `node:crypto` (`sha256`). Unduh binary: `fetch` bawaan Node.

**Yang kita tulis (perkiraan, `[Asumsi Belum Teruji]` sampai diimplementasi):**

- Host, sekitar 300–400 baris:
  - ambil katalog dan cache-nya;
  - pilih varian, unduh, cek `sha256`, ekstrak binary;
  - spawn/stop `llama-server`, termasuk mati saat idle;
  - teruskan SSE progres ke Client;
  - tulis route `zerix-offline`;
  - baca spek dari `os` + `llama-server --list-devices`, jadi gak ada dependency baru.
- Client, sekitar 250–350 baris: pemilih model Zerix (dua grup, ikon `?`, label ukuran/rekomendasi/progres, ikon hapus, panel effort).
- Tes unit untuk keduanya.
- Wiring standar paket Zerix (bundle, `tsconfig`, katalog generate). Gak menyentuh komponen UI upstream.

**Dipotong dari fase 1 biar kodenya kecil:**

- Halaman Settings terpisah. Hapus model cukup dari pemilih.
- Pencarian di pemilih. Daftarnya pendek (dua grup), jadi gak perlu.
- Teks khusus "model masih diunduh". Pakai error bawaan router dulu.
- Build CUDA, mirror model milik kita, dan dukungan Docker/Mac Intel.

**Alternatif yang ditolak karena kodenya lebih banyak atau rapuh:**

- Memakai ulang `ModelSelect.tsx` upstream lewat export `./src/*`. Komponen itu menyaring grup selain Foreasylife Account kalau BYOK mati (`ModelSelect.tsx:97-101`). Grup Local model baru lolos kalau kita menyalakan flag global `__ZERIX_BYOK__`, padahal flag itu juga membuka fitur BYOK di Settings dan Sign-in. Jadi ditolak.
- Downloader model sendiri dengan dukungan resume. Router `llama-server` sudah menyediakannya.

### Index model (tanpa backend)

- Index ada di dalam plugin: `packages/zerix/local-models/src/default-catalog.ts`. Isinya:
  - `runtime`: tag build llama.cpp, plus nama aset dan `sha256` per platform;
  - `helpUrl`: URL artikel blog untuk ikon `?`;
  - `models`: daftar tipis `{ hfRepo, quant, displayName, rank, cpuOk, presetArgs? }`. Cuma itu yang kita isi tangan.
- Semua data lain diambil langsung dari Hugging Face, bukan dari server kita:
  - ukuran file per kuantisasi dari `GET https://huggingface.co/api/models/<repo>/tree/main` (field `size` tiap `.gguf`);
  - arsitektur, context maksimal, dan dukungan tool dari `GET https://huggingface.co/api/models/<repo>?expand[]=gguf`.
  Hasilnya di-cache di `$DSH_HOME/local-models/`, jadi model yang sudah diunduh tetap jalan tanpa internet.
- Ganti isi index atau versi llama.cpp = rilis Zerix baru (stable/develop/nightly). Gak ada endpoint, gak ada PR ke repo backend.
- Isi index awal ditentukan engineering dulu, lihat "Index awal".

### Daftar Lainnya

- Isinya dua bagian, dan setiap baris tetap diberi label Tercepat/Lancar/Lambat/Gak cukup dengan rumus yang sama:
  - sisa model di index kita yang gak masuk tiga besar, termasuk yang lebih lambat buat PC itu;
  - model populer dari ekosistem llama.cpp, diambil langsung dari Hugging Face (`GET /api/models?apps=llama.cpp&author=ggml-org&sort=downloads&direction=-1&limit=20`), lalu disaring ke model yang chat template-nya mendukung tool (`tool` ada di `gguf.chat_template`) dan muat di PC itu.
- `ggml-org` adalah organisasi resmi llama.cpp di Hugging Face. Daftar author ini field `Config` (`moreAuthors`). Repo komunitas acak gak ditampilkan, karena daftar trending HF penuh varian "uncensored"/"abliterated" (dicek 2026-12-16).
- Data Hugging Face baru diambil saat "Lainnya…" dibuka, lalu di-cache. Jadi pemilih biasa gak menunggu internet.
- Model dari Hugging Face ditandai "di luar kurasi". Copy-nya ditulis Hardi.

### Index awal (usulan engineering)

Semua dari repo resmi `ggml-org` (kecuali satu dari `unsloth`), lisensi Apache-2.0, dan chat template-nya mendukung tool. Ukuran file diambil dari HF API pada 2026-12-16:

| rank | repo | kuantisasi | ukuran | catatan |
|---|---|---|---|---|
| 1 | `ggml-org/Qwen3.8-27B-GGUF` | Q4_K_M | 19,4 GB | GPU 24 GB |
| 2 | `ggml-org/gemma-4-26B-A4B-it-GGUF` | Q4_0 | 14,6 GB | MoE, enak di GPU + CPU |
| 3 | `ggml-org/gpt-oss-20b-GGUF` | MXFP4 | 12,1 GB | MoE, GPU 16 GB |
| 4 | `ggml-org/gemma-4-12B-it-GGUF` | Q4_0 | 7,2 GB | GPU 12 GB |
| 5 | `unsloth/Qwen3.5-9B-GGUF` | Q4_K_M | 5,7 GB | GPU 8 GB |
| 6 | `ggml-org/gemma-4-E4B-it-GGUF` | Q4_0 | 4,6 GB | `cpu_ok` |
| 7 | `ggml-org/Qwen3.5-4B-GGUF` | Q4_K_M | 3,0 GB | `cpu_ok`, paling ringan |

- `ggml-org/Qwen4-35B-A3B-GGUF` (Q4_K_M sekitar 33 GB, MoE) gak masuk index awal. Model ini tetap bisa muncul di "Lainnya" untuk PC dengan RAM besar.
- Urutan `rank` di atas `[Asumsi Belum Teruji]`: berdasarkan ukuran dan generasi model, belum diuji untuk tool calling Zerix. Sebelum rilis, tiap model diuji satu skenario agent yang sama (baca file, panggil tool, jawab), lalu urutannya dikoreksi. Keputusan akhir isi dan urutannya ada di Aziz/Alvin.

### Kenapa `llama-server`, dan siapa yang memilih model

Pertanyaan yang dijawab di sini: kenapa `llama-server`, ada gak yang cukup satu executable, apakah llama bisa mendeteksi yang terbaik sendiri sehingga index bisa dibuang, dan apakah llama bisa membantu memilih model atau mencarinya di Hugging Face.

- **`llama-server` memang executable.** Rilis resminya berupa satu `llama-server.exe` plus DLL Vulkan/CPU dalam satu zip di Windows, dan satu binary di macOS. Gak ada installer dan gak ada runtime lain. `llama-server` adalah server resmi dari proyek llama.cpp sendiri, jadi selalu dapat fitur terbaru (mode router, `--fit`).
- **Alternatif satu file: `llamafile` (Mozilla, Apache 2.0).** Satu file yang jalan di semua OS, isinya juga llama.cpp. Gak dipilih karena:
  - mengikuti llama.cpp dengan jeda, dan mode router + unduh lewat `POST /models` belum dipastikan ada `[Asumsi Belum Teruji]`;
  - di Windows, executable di atas 4 GB gak bisa jalan (README llamafile), jadi bobot model tetap harus terpisah, sama seperti `llama-server`.
  Untuk kita, satu file gak memberi keuntungan, karena Zerix yang mengunduh dan menjalankannya, bukan user.
- **Yang dideteksi llama sendiri: cara menjalankan model yang sudah dipilih.** Pembagian GPU/CPU, jumlah layer di VRAM, dan context ditangani `-ngl auto` + `--fit on` (lihat bagian berikut). Untuk urusan ini index gak dibutuhkan.
- **Yang gak bisa dilakukan llama: memilih model.** llama.cpp cuma menjalankan model yang kita sebutkan (`-hf <repo>:<quant>` atau `POST /models`). Gak ada perintah untuk "carikan model terbaik buat PC ini". Jadi tetap harus ada yang menentukan daftar model. Karena itu index gak dibuang, tapi dikurangi sampai tinggal yang memang keputusan kita: repo, kuantisasi, urutan (`rank`), dan layak-CPU (`cpu_ok`). Sisanya diambil dari Hugging Face.
- **Alternatif: `llmfit`** (MIT, sekitar 41 ribu bintang, rilis v1.1.26 2026-12-14). Binary ini mendeteksi hardware, menilai ratusan model, dan mengeluarkan JSON (`llmfit recommend --json`) lengkap dengan `gguf_sources` (repo HF), `run_mode`, `fit_level`, dan `capability_ids` (`tool_use`). Gak dipilih untuk fase 1 karena:
  - di Windows, GPU cuma terdeteksi lewat `nvidia-smi` (docs `platform-support.md`), jadi GPU AMD/Intel dianggap gak ada;
  - nambah satu binary pihak ketiga lagi yang harus diunduh dan diverifikasi;
  - skornya umum, gak menilai kemampuan agent/tool calling yang dibutuhkan Zerix, dan daftarnya berubah tiap rilis llmfit tanpa kontrol kita.
  Tinjau ulang lewat ADR baru kalau mengurus index terbukti merepotkan. Spek GPU dari `--list-devices` bisa dioper ke `llmfit --memory=<VRAM> --ram=<RAM>`.

### GPU, CPU, atau keduanya

Pertanyaannya: apakah model bisa jalan di GPU dan CPU sekaligus, bagaimana kalau cuma salah satu, dan bagaimana index tahu model mana yang cocok untuk PC user.

**Bisa pakai keduanya, dan itu bawaan `llama-server`.** Default-nya `-ngl auto` dan `--fit on`: sebanyak mungkin layer model ditaruh di VRAM, sisanya jalan di RAM/CPU, dan context otomatis diatur supaya muat di memori yang ada (minimal 4096, `--fit-ctx`). Untuk model MoE, `--cpu-moe`/`--n-cpu-moe` menyimpan bobot expert di CPU sementara bagian lain tetap di GPU. Jadi plugin **gak** mengatur pembagian GPU/CPU sendiri. Kalau ada model yang perlu argumen khusus, nilainya ditaruh di `preset_args` katalog dan ditulis apa adanya ke file preset router. Gak perlu kode.

Ada tiga mode jalan, dan yang menentukan llama.cpp sendiri saat model dimuat:

- **GPU penuh:** model + context muat di VRAM. Paling cepat.
- **GPU + CPU:** sebagian layer di VRAM, sisanya di RAM. Lebih lambat dari GPU penuh, tapi jauh lebih cepat dari CPU saja, terutama untuk model MoE.
- **CPU saja:** tanpa GPU yang bisa dipakai (gak ada GPU, driver Vulkan gak ada, atau Mac Intel yang memang gak didukung). Cuma layak untuk model kecil.

**Spek dibaca dari dua sumber, tanpa dependency tambahan:**

- RAM dari `os.totalmem()` / `os.freemem()` bawaan Node.
- GPU dan VRAM dari `llama-server --list-devices`. Daftar perangkatnya sama persis dengan yang nanti dipakai llama.cpp: GPU Vulkan di Windows, Metal di Apple Silicon beserta memori yang boleh dipakai GPU. Ini lebih jujur daripada library spek umum, karena GPU yang gak bisa dipakai Vulkan memang gak akan muncul. Karena itu `systeminformation` dihapus dari rencana.
- Akibatnya binary `llama-server` (16–29 MB) diunduh di latar belakang saat user pertama kali membuka pemilih model, bukan saat klik unduh model. Sebelum binary siap, label model tampil "Mengecek komputer…".

**Rumus rekomendasi (dihitung lokal, angka spek gak dikirim ke server).** Untuk tiap model, `butuh = ukuran file GGUF × 1,2 + 512` MB. Faktor 1,2 menutup KV cache pada context minimal `--fit` (4096). Faktor ini field `Config`, dan dikalibrasi waktu uji hardware. Lalu:

- `butuh ≤ VRAM − 1024` → **Tercepat (GPU)**.
- Selain itu, kalau ada GPU dan `butuh ≤ VRAM + RAM − 4096` → **Lancar (GPU + CPU)**. Margin 4 GB disisakan untuk OS dan Zerix.
- Selain itu, kalau `cpu_ok` true dan `butuh ≤ RAM − 4096` → **Lambat (CPU saja)**.
- Selain itu → **Gak cukup**, dan model gak ditampilkan.

Angka 1024 MB sama dengan margin bawaan `--fit-target`. Margin 4096 MB adalah field `Config`, jadi bisa diubah tanpa ubah kode.

**Rekomendasi untuk PC ini, dan apa yang berasal dari llama.cpp.** Rekomendasi diminta sebisa mungkin berasal dari llama.cpp. Pembagiannya:

- **Dari llama.cpp:** daftar GPU dan VRAM yang bisa dipakai (`--list-devices`), cara model dijalankan di PC itu (`--fit`), dan setelah model diunduh, memori yang benar-benar dibutuhkan (`GET /models` → `memory.min`/`max`). Begitu angka asli ini ada, labelnya memakai angka llama.cpp, bukan estimasi.
- **Gak bisa dari llama.cpp:** model mana yang layak ditawarkan sebelum diunduh. Pengukuran router dan `llama-fit-params` butuh file GGUF ada di disk. README menulis: "a model whose measurement fails (for example … an `-hf` model that is not downloaded yet)". Jadi sebelum unduh, label dihitung dari VRAM/RAM hasil llama.cpp + ukuran file dari HF dengan rumus di atas.
- Tiga besar rekomendasi diurutkan menurut label (Tercepat → Lancar → Lambat), lalu `rank`. Model teratas diberi tanda "Pilihan terbaik".

**"Pilihan terbaik"** diambil dari model ber-`rank` tertinggi di katalog yang dapat label terbaik yang tersedia di PC itu. Urutannya Tercepat dulu, lalu Lancar, lalu Lambat. Jadi kurasi tetap di tangan kita lewat `rank` (misalnya kualitas tool calling), dan PC user cuma menentukan model mana yang lolos. `cpu_ok` juga diisi kita: hanya model kecil yang masih enak dipakai tanpa GPU.

**User gak memilih GPU/CPU sendiri di fase 1.** Pilihan otomatis dari llama.cpp sudah cukup untuk user awam, dan satu toggle lagi berarti kode dan teks tambahan. Kalau nanti ada keluhan (misalnya GPU dipakai game), tambah lewat ADR baru dengan `--device none` di preset.

**Kesalahan estimasi tetap aman.** Rumusnya cuma buat label. Kalau ternyata gak muat, `--fit` mengecilkan context atau memindahkan layer ke CPU. Setelah model pernah dimuat, router melaporkan memori yang benar-benar dipakai (`GET /models`, field `memory`), dan label model itu diperbarui dengan angka asli.

### Consequences

- Good: gak ada backend baru. Semua kerja di PC user plus Hugging Face dan GitHub Releases.
- Good: user gak install apa-apa di luar Zerix, dan installer gak membengkak. Yang cuma pakai Zerix Account gak mengunduh apa pun.
- Good: unduh model, progres, jeda/lanjut, ganti model, dan tool calling semuanya dari `llama-server`. Kode kita sebatas pengelola proses dan UI.
- Good: chat lewat `llm-pi-ai` yang sudah teruji upstream. Gak ada adapter LLM baru.
- Good: komponen UI upstream gak disentuh, jadi gak ada konflik git di UI saat sync DSH. Mencabut plugin dari bundle otomatis mengembalikan pemilih upstream.
- Bad: kita punya pemilih model sendiri. Perbaikan upstream di `ModelSelect.tsx` (pencarian, navigasi keyboard, effort) gak otomatis ikut. Ini risiko penyesuaian, bukan konflik: setiap sync DSH, diff `ModelSelect.tsx` dibandingkan dan yang perlu diporting ke pemilih Zerix. Langkahnya dicatat di `ZERIX_CHANGES.md`.
- Bad: pemilih Zerix bergantung ke API `ModelDirectoryResolver` dan `ModelSelectInjected`. Kalau upstream mengubah bentuknya, typecheck akan gagal setelah sync dan harus disesuaikan.
- Bad: binary llama.cpp diunduh dari GitHub dan dijalankan dari folder user. Ini dijaga lewat `sha256` di index bawaan plugin. Belum teruji: Defender/SmartScreen di Windows, Gatekeeper di macOS untuk binary yang diunduh lewat Node tanpa atribut karantina, dan apakah paket MSIX boleh spawn exe dari `$DSH_HOME`. Alvin perlu cek di hardware asli sebelum fitur ini dirilis.
- Bad: model offline kecil lemah di tool calling dan instruksi agent yang panjang, jadi kualitasnya jauh di bawah Zerix Basic/Pro. Copy UI harus jujur soal ini (ditulis Hardi).
- Bad: ganti daftar model atau versi llama.cpp butuh rilis Zerix baru, karena gak ada backend.
- Bad: model diunduh langsung dari Hugging Face. Kalau HF lambat atau diblokir di jaringan user, unduhan gagal. Pindah ke mirror milik kita lewat ADR baru kalau ini kejadian.
- Bad: build Vulkan bisa lebih lambat dari CUDA di GPU NVIDIA. Build CUDA 200–400 MB terlalu besar untuk unduhan pertama, jadi ditunda.
- Neutral: route `zerix-offline` ditulis lewat format profil `llm-pi-ai`. Kalau upstream mengubah format itu, gak ada konflik git, tapi plugin perlu disesuaikan setelah sync.
- Neutral: gak ada pendapatan dari fitur ini, sesuai keputusan Alvin.

### Confirmation

- Tes unit:
  - pemilihan varian binary per OS/arch dan cadangan CPU;
  - verifikasi `sha256` (file salah ditolak);
  - rumus rekomendasi untuk spek palsu: GPU 8 GB + RAM 16 GB (Tercepat dan Lancar), tanpa GPU + RAM 8 GB (cuma model `cpu_ok`), Apple Silicon 16 GB;
  - pemilihan "Pilihan terbaik" berdasarkan `rank` dan label;
  - parsing output `--list-devices` dari build Vulkan, Metal, dan CPU;
  - penulisan route sama persis dengan format `CustomProviderCard`;
  - proses dimatikan saat idle dan saat app keluar.
- Tes di sandbox Linux dengan `llama-server` asli (build `ubuntu-x64` CPU) dan model GGUF kecil: unduh lewat `POST /models` sampai `download_finished`, model muncul di route, lalu satu chat + satu tool call lewat `llm-pi-ai`.
- QA web, tanpa BYOK:
  - grup "Local model" tampil di bawah "Foreasylife Account";
  - ikon `?` membuka URL blog (dicek lewat stub `window.open`);
  - memilih model yang belum diunduh memulai unduhan, dan progresnya tampil di tombol pemilih.
  - grup cuma berisi model terunduh + maksimal 3 rekomendasi + "Lainnya…"; "Lainnya…" menampilkan sisa index dan daftar `ggml-org` dari HF (HF di-stub di QA).
- Uji hardware asli oleh Alvin: Windows (GPU NVIDIA lewat Vulkan, dan tanpa GPU), macOS Apple Silicon, installer NSIS dan MSIX.
- Tes unit: metadata dari HF (`tree` + `expand[]=gguf`) diparsing jadi ukuran file per kuantisasi, dari respons HF yang direkam.
- `git diff origin/master --stat -- packages/client` cuma memuat file wiring, tanpa satu pun file `.tsx` upstream.
- Tes: pemilih upstream gak dirender selama plugin terpasang, dan muncul lagi saat row plugin dicabut dari bundle.
- `ZERIX_CHANGES.md` dapat entri "Fitur baru", termasuk langkah membandingkan `ModelSelect.tsx` di setiap sync.

## Pros and Cons of the Options

### 1. Unduh `llama-server` resmi + mode router

- Good: tanpa install terpisah, installer tetap kecil, semua fitur berat sudah ada di build resmi.
- Bad: ada proses anak yang harus dikelola, dan binary hasil unduhan perlu dicek keamanannya (`sha256`, perilaku antivirus).

### 2. `node-llama-cpp` di dalam Host

- Good: satu paket npm, deteksi GPU dan unduh model sudah ada.
- Bad: gak OpenAI-compatible. Kita harus menulis adapter LLM sendiri, termasuk streaming dan tool calling. Itu kode custom yang besar.
- Bad: binary native per platform (paket CUDA-nya ratusan MB) ikut di installer Electron/MSIX untuk semua user, dan crash di native ikut menjatuhkan Host.

### 3. `llama-server` di dalam installer

- Good: langsung jalan tanpa unduhan binary.
- Bad: semua user menanggung ukuran tambahan, dan varian GPU harus dipilih saat build. Update llama.cpp juga harus lewat rilis Zerix.

### 4. Ollama yang di-install user

- Good: kode paling sedikit.
- Bad: user harus install aplikasi lain. Ini melanggar syarat tanpa dependency lain, jadi ditolak.

### 5. `llamafile` (satu executable untuk semua OS)

- Good: satu file, lisensi Apache 2.0, isinya llama.cpp.
- Bad: mengikuti llama.cpp dengan jeda, dan mode router belum dipastikan ada. Bobot model di atas 4 GB tetap harus terpisah di Windows. Gak lebih sederhana untuk kita dibanding `llama-server`.

## More Information

- llama.cpp server, mode router dan API `/models`: https://github.com/ggml-org/llama.cpp/blob/master/tools/server/README.md
- Tool calling: https://github.com/ggml-org/llama.cpp/blob/master/docs/function-calling.md
- Rilis binary: https://github.com/ggml-org/llama.cpp/releases (contoh `b13359`, 2026-12-16: `win-vulkan-x64` 29 MB, `macos-arm64` 16 MB, `win-cpu-x64` 26 MB).
- Opsi `-ngl auto`, `--fit`, `--fit-target`, `--cpu-moe`, `--list-devices`, dan field `memory` router: README server llama.cpp di atas.
- `llamafile`: https://github.com/mozilla-ai/llamafile (catatan batas 4 GB Windows di README).
- `llmfit`: https://github.com/AlexsJones/llmfit (`docs/json-output.md`, `docs/platform-support.md`, `docs/cli.md` hardware overrides).
- Hugging Face Hub API: `/api/models/<repo>/tree/main` (ukuran file) dan `/api/models/<repo>?expand[]=gguf` (arsitektur, context).
- Pola paket Zerix (Host + Client + Remote): `packages/zerix/ui-mcp-servers`.
