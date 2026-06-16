# Maqolah - Untaian Hikmah & Quotes Islami

Aplikasi web modern dan interaktif untuk menjelajahi, meresapi, dan membagikan kutipan kata hikmah (maqolah) islami pilihan. Data aplikasi ini bersumber dari nasihat **Sayyidina Ali bin Abi Thalib** dan nasihat makrifat dari **Kitab Al-Hikam** oleh **Syaikh Ibnu Atha'illah as-Sakandari**.

Aplikasi ini dibuat murni menggunakan teknologi web modern standard: **HTML5, CSS3, dan Vanilla Javascript** (tanpa framework eksternal).

---

## ✨ Fitur Utama

1. **Featured Quote & Acak (Shuffle)**
   * Menampilkan kutipan pilihan di bagian atas layar. Anda bisa mengeklik tombol **"Acak Quote"** untuk mengganti kutipan terpilih dengan transisi animasi yang halus.
2. **Pencarian Real-Time**
   * Cari kutipan favorit Anda secara instan menggunakan kata kunci dalam bahasa Indonesia, kata kunci Arab, nama tokoh, atau nama kategori topik.
3. **Filter Sumber & Kategori**
   * Filter kutipan berdasarkan Tokoh (Sayyidina Ali / Al-Hikam) atau kategori hikmah secara dinamis (Ilmu, Akhlak, Sabar, Kehidupan, Tawakkal, dll.).
4. **Sistem Favorit (Bookmark)**
   * Simpan kutipan pilihan Anda ke daftar favorit. Data disimpan secara lokal di browser melalui `localStorage`, sehingga tidak akan hilang saat halaman dimuat ulang.
5. **Dengarkan Suara (Audio Reader)**
   * Dengarkan pembacaan terjemahan quote bahasa Indonesia secara langsung menggunakan Speech Synthesis API browser Anda.
6. **Pembuat Kartu Quote Aesthetic (Canvas Creator & Exporter)**
   * Buat dan kustomisasi desain kartu quote Anda sendiri untuk dibagikan di media sosial (Instagram, WhatsApp, Twitter).
   * **Pilihan Tema Warna:** Emerald Deep, Midnight Blue, Golden Amber, Royal Plum, & Warm Light.
   * **Pilihan Aksen Ornamen:** Mandala Islami geometric, Pojok Klasik vintage, atau minimalis tanpa ornamen.
   * **Custom Ukuran Font:** Slider interaktif untuk menyesuaikan teks Arab dan terjemahan.
   * **Download PNG:** Unduh kartu dengan format resolusi tinggi (800x800) sekali klik.
7. **Statistik Penggunaan**
   * Panel visual (grafik batang murni CSS) untuk melihat jumlah total maqolah, distribusi kategori terpopuler, dan sebaran kutipan dari masing-masing tokoh.
8. **Layout Responsif & Tema Gelap/Terang**
   * Tampilan flexibel di komputer, tablet, maupun HP.
   * Toggle tema gelap (Deep Emerald) dan tema terang (Warm Mint) yang ramah mata.
   * Toggle mode tampilan grid (kartu) dan mode tampilan list (baris).

---

## 🛠️ Struktur Proyek

* `index.html` — Struktur utama antarmuka pengguna, SEO meta tags, penautan Google Fonts (Amiri, Inter, Playfair Display) dan FontAwesome.
* `style.css` — Seluruh visual layout, warna CSS variables (Light/Dark), animasi transisi, glassmorphism, dan visual charts.
* `app.js` — Logika pemrosesan pencarian, speech synthesis, penggambaran Canvas 2D (beserta algoritma pembungkusan baris/wrap text untuk teks Arab RTL), event listener, dan local storage.
* `data.js` — Database lokal berisi 100 kutipan maqolah islami pilihan dalam bentuk array objek JSON.

---

## 🚀 Cara Menjalankan Aplikasi

Aplikasi ini bersifat **static client-side**, sehingga Anda tidak membutuhkan instalasi database SQL ataupun PHP. Ada dua cara untuk menjalankannya:

### Cara 1: Langsung Klik Double (Tanpa Server)
Cukup buka folder proyek lalu klik ganda pada file **`index.html`** menggunakan browser pilihan Anda (Chrome, Edge, Firefox, atau Safari).

### Cara 2: Menjalankan Server Lokal (Direkomendasikan)
Menjalankan server lokal memastikan semua API modern seperti *Speech Synthesis* dan penyimpanan *Local Storage* berjalan maksimal di lingkungan sandbox yang aman.

1. Buka PowerShell atau Command Prompt pada folder proyek.
2. Jalankan salah satu perintah berikut:

   * **Menggunakan Python 3:**
     ```bash
     python -m http.server 8000
     ```
     Kemudian buka browser dan ketik alamat: `http://localhost:8000`

   * **Menggunakan Node.js (Browser-Sync):**
     ```bash
     npx browser-sync start --server --files "*.*"
     ```
     Ini akan membuka browser secara otomatis di alamat `http://localhost:3000` dan mendeteksi perubahan file jika Anda mengedit kodenya.

---

## 📝 Format Data (data.js)

Data kutipan disimpan dalam file `data.js` dengan format objek array seperti contoh berikut:

```javascript
const maqolahData = [
  {
    "id": 1,
    "arabic": "العِلْمُ خَيْرٌ مِنَ المَالِ، العِلْمُ يَحْرُسُكَ وَأَنْتَ تَحْرُسُ المَالِ",
    "translation": "Ilmu itu lebih baik daripada harta. Ilmu menjagamu, sedangkan kamu harus menjaga harta.",
    "author": "Sayyidina Ali bin Abi Thalib",
    "category": "Ilmu"
  },
  ...
];
```
Anda dapat dengan bebas menambahkan, mengubah, atau menghapus kutipan langsung di dalam file `data.js` tanpa perlu merusak logika program utama.
