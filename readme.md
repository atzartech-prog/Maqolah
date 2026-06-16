# 🕌 Aplikasi Maqolah Hikmah - 100+ Oase Ruhani Kreatif ✨

Selamat datang di **Aplikasi Maqolah Hikmah**! Aplikasi web (HTML, CSS, JS) super responsif, interaktif, dan berpenampilan ramah (*fun* tidak kaku, tapi sarat nilai religius) yang dirancang khusus untuk menyimpan, mencari, dan menikmati **100+ Maqolah/Kata Mutiara** indah dari dua mercusuar ilmu Islam:
1. **Sayyidina Ali bin Abi Thalib RA** 🦁 (Gerbang ilmu dan kebijaksanaan)
2. **Syaikh Ibnu Atha'illah Al-Iskandari** 📔 (Dari karya legendaris, *Kitab Al-Hikam*)

---

## 🌟 Fitur Utama Aplikasi

- **100 Maqolah Bawaan:** Sudah dilengkapi dengan 50 petuah dari Sayyidina Ali dan 50 hikmah pilihan dari Kitab Al-Hikam lengkap dengan naskah Arab (berharakat), arti bahasa Indonesia, kategori, dan nama pemaqolah.
- **Amplop Hikmah Acak (Randomizer):** Bosan membaca satu-satu? Klik tombol **"Kocok Amplop Hikmah"** untuk memunculkan satu nasihat acak dengan animasi amplop surat cinta spiritual yang bergetar lucu sebelum terbuka! 💌
- **Pencarian Instan:** Ketik kata kunci apa saja (Arab, Indonesia, Tokoh, atau Kategori) di kolom pencarian, dan kartu maqolah akan langsung menyaring dirinya secara otomatis.
- **Penyaringan Pintar:** Saring berdasarkan tokoh tertentu (Sayyidina Ali, Al-Hikam, atau kreasi kustom) serta kategori bahasan seperti *Ilmu*, *Akhlak*, *Sabar & Syukur*, *Tawakkal*, *Kehidupan*, *Ikhlas*, dan *Sosial*.
- **Bookmark & Favorit:** Simpan kutipan yang paling ngena di hati ke tab "Hikmah Favoritku" agar bisa dibuka kembali dengan cepat kapan saja.
- **Salin & Bagikan ke WhatsApp:** Cukup klik tombol salin atau ikon WhatsApp untuk menyalin format teks rapi beserta dekorasi bintangnya untuk dibagikan ke sanak keluarga atau status WA secara instan.
- **Tambah Maqolah Kustom (Lokal):** Formulir khusus di bagian bawah halaman untuk menulis nasihat baru. Kutipan kustom Anda akan disimpan secara aman di memori browser (`localStorage`), sehingga tidak akan hilang saat halaman dimuat ulang!
- **Mode Siang ☀️ & Mode Malam 🌙:** Toggle ramah mata untuk kenyamanan membaca di waktu malam atau siang.

---

## ✍️ Cara Menambah Maqolah Baru

Ada **dua cara** untuk menambahkan kutipan hikmah baru ke dalam aplikasi ini:

### Cara 1: Menggunakan Form Aplikasi (Sangat Praktis & Instan)
Anda tidak perlu menyentuh baris kode untuk cara ini.
1. Buka aplikasi di browser ponsel/PC Anda.
2. Scroll ke bagian paling bawah ke bagian **"Tulis Hikmah Pilihanmu"**.
3. Isi kolom yang disediakan:
   - **Tokoh Pemaqolah:** Pilih tokoh bawaan atau klik *Karyamu Sendiri / Tokoh Lain* untuk mengetik nama tokoh secara bebas.
   - **Kategori:** Pilih kategori yang sesuai (Ilmu, Akhlak, Sabar, dll).
   - **Teks Arab (Opsional):** Masukkan tulisan Arab jika ada.
   - **Arti / Terjemahan (Wajib):** Masukkan arti/terjemahan bahasa Indonesia atau tulisan hikmah Anda.
4. Klik tombol **"Simpan Hikmah"**.
5. Kutipan Anda langsung terdaftar di daftar utama dan ditandai dengan badge merah muda cantik **"Kreasi Sendiri"**! Anda juga dapat menghapusnya kapan saja dengan ikon tempat sampah di sudut kiri bawah kartu.

---

### Cara 2: Menambah Permanen ke dalam Kode Sumber (`data.js`)
Jika Anda ingin menambahkan kutipan secara permanen ke database bawaan sehingga orang lain yang membuka berkas HTML ini juga bisa melihatnya secara langsung, edit berkas `data.js` dengan langkah berikut:

1. Buka berkas [data.js](file:///storage/emulated/0/Download/maqolah/data.js) menggunakan text editor favorit Anda di HP/PC.
2. Anda akan melihat struktur array JavaScript seperti ini:
   ```javascript
   const maqolahData = [
     {
       "id": 1,
       "arabic": "العِلْمُ خَيْرٌ مِنَ المَالِ...",
       "translation": "Ilmu itu lebih baik daripada harta...",
       "author": "Sayyidina Ali bin Abi Thalib",
       "category": "Ilmu"
     },
     ...
   ]
   ```
3. Gulir ke bagian paling bawah array (sebelum tanda penutup kurung siku `]` dan titik koma `;` pada baris paling akhir berkas).
4. Tambahkan tanda koma `,` setelah tanda kurung kurawal penutup objek sebelumnya, lalu salin format berikut dan isi datanya:
   ```javascript
     {
       "id": 101,
       "arabic": "تَكْتُبُ هُنَا النَّصَّ العَرَبِيَّ",
       "translation": "Tulis terjemahan bahasa Indonesia di sini.",
       "author": "Nama Pemaqolah (Contoh: Sayyidina Ali bin Abi Thalib atau Syaikh Ibnu Atha'illah)",
       "category": "Pilih salah satu: Ilmu / Akhlak / Sabar / Tawakkal / Kehidupan / Ikhlas / Sosial"
     }
   ```
   > [!IMPORTANT]
   > - Pastikan format JSON valid (perhatikan penggunaan tanda petik dua `"` dan tanda koma antar properti).
   > - Gunakan nomor `id` baru yang berurutan (misalnya `101`, `102`, dan seterusnya) agar tidak terjadi konflik data.
   - Kategori harus cocok dengan salah satu kategori bawaan: `"Ilmu"`, `"Akhlak"`, `"Sabar"`, `"Tawakkal"`, `"Kehidupan"`, `"Ikhlas"`, atau `"Sosial"` agar fitur penyaringan kategori berfungsi dengan sempurna.

5. Simpan berkas `data.js` dan muat ulang halaman `index.html` di browser Anda!

---

## 🛠️ Detail Struktur File Projek

Seluruh file aplikasi berada di dalam folder `/Download/maqolah/` di penyimpanan internal HP Anda:
- 📄 [index.html](file:///storage/emulated/0/Download/maqolah/index.html) - Struktur dasar aplikasi web dan modal.
- 🎨 [style.css](file:///storage/emulated/0/Download/maqolah/style.css) - Desain tampilan interaktif (warna, layout responsif, dark mode, animasi).
- ⚙️ [app.js](file:///storage/emulated/0/Download/maqolah/app.js) - Logika penyaringan, pencarian, bookmark, salin teks, kocok amplop, dan integrasi penyimpanan lokal.
- 🗄️ [data.js](file:///storage/emulated/0/Download/maqolah/data.js) - Database 100 kutipan bawaan berbahasa Arab & Indonesia.

*Semoga aplikasi kecil ini bisa menjadi pendingin hati di kala gundah dan pengingat yang menyenangkan di sela-sela rutinitas harian! Selamat meresapi hikmah!* 🌸🕌✨
