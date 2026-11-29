# Jejak Digitalku

Simulasi **visual novel** literasi digital untuk siswa: penipuan online, hoaks, dan privasi data. Peserta login, lalu mulai sesi dengan kode anonim, mengerjakan pre-test, membuat profil fiktif, memainkan tiga skenario, lalu melihat rapor digital, post-test, dan kuesioner.

Dibangun dengan **React 19 + Vite 8 + Tailwind CSS 4 + Supabase** (autentikasi email/kata sandi). Progres disimpan di `localStorage`; hasil bisa dikirim ke server lokal (file JSON), Google Apps Script, atau diunduh manual.

## Menjalankan

```bash
npm install
npm run dev
```

Buka `http://localhost:5173`.

```bash
npm run build    # build produksi ke dist/
npm run preview  # pratinjau hasil build
npm run lint     # cek ESLint
npm run assets   # konversi aset desain ke WebP
```

## Alur

`Landing → Login/Daftar → Pre-Test (5 soal) → Profil fiktif → 3 skenario (bebas urutan) → Rapor → Post-Test (5 soal) → Kuesioner SUS + kepuasan → Selesai`

- Autentikasi email + kata sandi via **Supabase** (fitur login dari `main`): tombol **Masuk / Daftar** di landing membuka layar login/registrasi; sesi baru bisa dimulai setelah login, dan **Keluar** tersedia di landing serta modal profil. Nama display dibaca dari tabel `profiles`.
- Skenario boleh dimainkan dalam urutan bebas. Rapor terbuka setelah ketiganya selesai.
- Setiap skenario berisi cerita bergambar, satu titik keputusan, konsekuensi, dan refleksi + tips.
- Skenario 3 memiliki epilog tambahan bila peserta memilih jalur aman.

## Tampilan

Mobile-first mulai 360 px dengan target sentuh minimal 44 px. Di ponsel, layar aplikasi memakai tinggi penuh; tablet (≥768 px) memakai panel 672 px; desktop (≥1024 px) memakai layout lebar—Beranda dan Rapor dua kolom, skenario hingga 896 px, serta tes, profil, dan kuesioner dalam kolom fokus. Modal tampil sebagai bottom sheet di ponsel dan dialog tengah di layar besar.

## Aturan skor

Tiga indikator: **Privasi**, **Reputasi**, **Keamanan** (mulai 100, dibatasi 0–100).

- Setiap pilihan keputusan memberi delta pada ketiga indikator.
- Profil **Publik** membuat delta Privasi negatif 20% lebih besar.
- Gelar akhir: 80–100 **Warga Digital Bijak**, 50–79 **Pengguna Waspada**, 0–49 **Pemula Digital**.
- Pre/post-test: 5 soal × 20 poin.
- SUS: item ganjil `(skor − 1)`, item genap `(5 − skor)`, total × 2,5.

## Pengiriman hasil

Salin `.env.example` menjadi `.env` lalu pilih salah satu opsi:

### Server lokal 

Jalankan server bawaan yang menyimpan tiap sesi ke `data/results.json`:

```bash
# Terminal 1 — jalankan server penerima data
npm run server

# Terminal 2 — jalankan Vite seperti biasa
npm run dev
```

Lalu isi `.env`:

```env
VITE_SUBMIT_URL=http://localhost:3001/submit
```

Setiap sesi yang selesai akan ditambahkan sebagai entri baru di `data/results.json` (array JSON). Log konfirmasi muncul di terminal server.


### Tanpa konfigurasi

Jika `VITE_SUBMIT_URL` dikosongkan, hasil tetap tersimpan di `localStorage` dan peserta dapat mengunduh `jejak-digitalku-<kode>.json` secara manual dari layar Selesai.

---

Payload mencakup: timestamp, kode peserta, profil fiktif, skor pre/post-test, skor akhir, pilihan tiap skenario, jawaban SUS, skor SUS, jawaban kepuasan, masukan, dan durasi sesi. Tidak ada nama asli, email, atau nomor telepon.

## Aset desain

Frame asli ada di `LD_JEJAK_DIGITALKU_DESIGN/` dan **tidak diubah**. Frame dipilih lalu dikonversi ke WebP di `public/scenarios/` (plus `public/hero.webp`) oleh:

```bash
npm run assets
```

Membutuhkan Python 3 + Pillow. Skrip ada di `scripts/prepare-assets.py`; sumber tetap dibaca dari folder desain, sehingga aman dijalankan ulang.

## Struktur

```
src/
  components/
    layout/   PhoneFrame, TopBar, ProgressDots
    ui/       Button, Icon, Modal, Likert, ScoreBar, Badge
  context/    SessionContext (reducer + localStorage)
  data/       scenarios, questions, survey, avatars
  lib/        scoring, sus, storage, submit, payload, utils
  screens/    Landing, TestScreen, ProfileSetup, Home,
              ScenarioScreen, Report, Survey, Finish
  App.jsx     state machine layar
scripts/
  prepare-assets.py
server.js     server lokal penerima data (Opsi A)
data/
  results.json  hasil sesi peserta (dibuat otomatis saat server dijalankan)
```

## Catatan

- Narasi dan teks pilihan sudah tercetak di dalam frame desain; teks transkrip disimpan di `src/data/scenarios.js` untuk aksesibilitas dan ditampilkan di bawah gambar.
- Progres tersimpan otomatis. "Mulai ulang sesi" menghapus data dari perangkat.
- Target perangkat: ponsel 360 px ke atas; tombol minimal 44 px.
