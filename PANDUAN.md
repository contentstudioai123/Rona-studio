# RONA Studio — AI Creative Workspace

RONA Studio adalah aplikasi web responsif yang dirancang untuk dipakai dari HP Android maupun desktop. Aplikasi ini menyediakan generator naskah Shorts, hook, judul-thumbnail, caption-hashtag, kalender konten 30 hari, carousel, copywriting, iklan, artikel SEO, cerita, prompt visual, identitas brand, outline podcast, content repurpose, dan mode bebas.

## Isi paket

- `index.html` — aplikasi utama.
- `worker.js` — proxy aman yang meneruskan request ke Groq; API key tidak ditaruh di HTML.

## Cara memasang (tanpa install aplikasi tambahan)

### 1. Buat API key Groq

1. Buka https://console.groq.com/keys
2. Login atau buat akun.
3. Buat API key baru dan salin sementara ke tempat aman.
4. Jangan kirim API key ke siapa pun dan jangan tempelkan ke `index.html`.

### 2. Pasang Worker di Cloudflare

1. Buka https://dash.cloudflare.com/ lalu login/buat akun.
2. Masuk ke **Workers & Pages** → **Create** → **Create Worker**.
3. Beri nama, misalnya `rona-groq-proxy`, lalu deploy worker kosong.
4. Buka **Edit code**, hapus kode contoh, lalu tempel seluruh isi file `worker.js` dari paket ini. Klik **Deploy**.
5. Di halaman Worker, buka **Settings** → **Variables and Secrets**.
6. Tambahkan Secret bernama `GROQ_API_KEY`, isi dengan API key Groq yang dibuat pada langkah 1.
7. Tambahkan Variable bernama `ALLOWED_ORIGIN`, isi dengan origin domain tempat halaman RONA akan di-host. Contoh: `https://username.github.io` (tanpa garis miring di akhir). Simpan lalu deploy ulang jika diminta.

### 3. Host halaman RONA

Cara paling mudah adalah mengunggah `index.html` ke layanan hosting halaman statis, misalnya GitHub Pages atau Cloudflare Pages. Pastikan URL halaman memiliki domain yang sama persis dengan nilai `ALLOWED_ORIGIN`.

Untuk GitHub Pages:
1. Buat repository baru di GitHub.
2. Upload `index.html` ke repository.
3. Buka **Settings** → **Pages** → pilih deploy dari branch utama dan folder root.
4. Setelah aktif, salin origin URL situs, misalnya `https://username.github.io` atau `https://username.github.io/nama-repo` — gunakan origin saja (`https://username.github.io`) pada Worker.

Jika memakai subdomain custom, isi `ALLOWED_ORIGIN` dengan origin custom tersebut, misalnya `https://studio.domainkamu.com`.

### 4. Hubungkan aplikasi

1. Buka halaman RONA Studio.
2. Tempel URL Worker yang berakhiran `workers.dev` ke kolom **Alamat Worker**. Jangan menambahkan `/models` di belakangnya.
3. Jika kamu mengatur `RONA_ACCESS_CODE`, masukkan kode yang sama di kolom **Kode Akses**.
4. Tekan **Hubungkan**. RONA mengambil daftar model yang bisa diakses API key tersebut.
5. Pilih alat, tulis topik, atur gaya, bahasa, platform, kedalaman, dan jumlah opsi.
6. Tekan **Racik Sekarang**.

## Catatan keamanan

- API key hanya disimpan sebagai Cloudflare Worker Secret, bukan di `index.html` dan bukan di browser.
- `ALLOWED_ORIGIN` membatasi request browser ke origin situs RONA yang ditentukan. Pemeriksaan Origin bukan autentikasi yang kuat. Untuk situs publik, aktifkan `RONA_ACCESS_CODE` sebagai lapisan kode akses tambahan; tetap hindari membagikan kode tersebut secara terbuka.
- Jangan commit API key ke GitHub atau file HTML. Jika key bocor, cabut/revoke dari Groq Console dan buat key baru.
- Model yang muncul tergantung model yang sedang tersedia dan izin/limit pada akun Groq. Batas penggunaan gratis dapat berubah.
- RONA menghasilkan teks dan prompt visual. Ia tidak merender gambar atau video secara langsung.

## Jika gagal tersambung

- Pastikan `GROQ_API_KEY` dibuat sebagai **Secret**, bukan variable biasa.
- Pastikan URL Worker benar, lalu coba lagi.
- Pastikan `ALLOWED_ORIGIN` sama persis dengan origin situs, tanpa path dan tanpa `/` terakhir.
- Jika muncul 401, cek atau ganti API key.
- Jika muncul 429, batas pemakaian akun/model sedang tercapai; tunggu atau pilih model lain yang tersedia.
- Jika model tidak bisa dipakai, pilih model lain dari daftar yang berhasil diambil.
