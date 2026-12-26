# AuWaste — Platform Terbuka B2B & B2C (XAMPP Edition · Clean State)

Versi lengkap ini sudah terintegrasi dengan **MySQL XAMPP (PHP API)**, **Chat Bot Global berlogo AuWaste**, **Panel Admin Lengkap**, **Proteksi Pelanggan**, **Jam Digital WIB**, dan **Gambar Material Lokal Anti-Error**.

## Daftar Fitur Baru
1. **Chat Bot Global Berlogo AuWaste (`js/16-chatbot-clock.js`):**
   - Menggunakan paket logo resmi AuWaste terbaru: `assets/logo-auwaste.png` (landscape), `assets/logo-auwaste-portrait.png` (portrait untuk Splash & Sertifikat ESG), `assets/logo-mark.png`, dan `assets/icon-auwaste.png` (ikon persegi untuk favicon, loader, & chatbot).
   - Tetap muncul di **semua halaman** (Splash Screen, Landing Page, Daftar/Masuk, hingga seluruh menu Dashboard).
   - Membaca harga pasar terbaru, stok aktif, mitra Smart Match, dan status XAMPP secara real-time.
2. **Penyimpanan Permanen di XAMPP (`api/config.php`, `api/state.php`, `database/auwaste_db.sql`):**
   - Seluruh transaksi Beli/Jual, perubahan stok, update harga Admin, dan Smart Match tersimpan permanen di database MySQL `auwaste_db`.
   - Kondisi awal **Clean State (Bersih Seperti Baru — 0 transaksi)**.
3. **Panel Admin Sendiri (`tab-admin-panel` & `js/15-admin.js`):**
   - **Kelola Stok & Barang:** Ubah stok (KG), ubah harga satuan, ganti path gambar lokal, ubah status (`Aktif`/`Draft`/`Terjual`), tambah barang baru, atau hapus barang.
   - **Update Harga Pasar:** Ubah harga polimer (Live Ticker) + **Riwayat Update Harga** + tombol 1-klik sinkron ke seluruh katalog, AI Scanner, & ESG.
   - **Smart Match & Nego:** Admin dapat mengatur harga penawaran awal, batas maksimal bonus nego (`+Rp/kg`), berat simulasi, tambah/hapus mitra.
   - **Clean Reset:** Tombol *Kosongkan Transaksi* atau *Clean Reset Total* langsung dari Panel Admin.
4. **Proteksi Pelanggan (`js/06-auth.js`):**
   - Pada **Mode Pelanggan**, menu Panel Admin disembunyikan & diblokir, tombol Clean Reset disembunyikan, dan harga resmi Admin dikunci (`readonly`) agar Pelanggan tidak dapat mengubah harga Admin.
   - PIN Default Admin: **`1234`** (dapat diubah di baris atas `js/01-data.js` pada variabel `ADMIN_PIN`).
5. **Gambar Material Lokal Anti-Error (`assets/materials/`):**
   - Seluruh gambar menggunakan file lokal di `assets/materials/` (tidak lagi tergantung link internet).
   - Untuk memakai foto sendiri lewat codingan: taruh file `.jpg`/`.png` ke `assets/materials/` lalu ubah path-nya di `js/01-data.js` (`MATERIAL_LOCAL_IMAGES`) atau langsung di kolom Path Gambar pada Panel Admin.
6. **Jam Digital Real-Time WIB:**
   - Tampil rapi di Top Bar global (semua layar) dan sebagai kartu jam digital modern di Dashboard utama.

## Cara Menjalankan di XAMPP (Langkah Cepat)
1. Ekstrak file ZIP ini lalu salin folder `AuWaste_B2B_B2C` ke dalam:
   `C:\xampp\htdocs\AuWaste_B2B_B2C`
2. Buka **XAMPP Control Panel**, lalu klik **Start** pada **Apache** dan **MySQL**.
3. *(Opsional — tabel juga bisa terbentuk otomatis)* Buka `http://localhost/phpmyadmin`, buat/impor file `database/auwaste_db.sql`.
4. Buka browser dan akses:
   `http://localhost/AuWaste_B2B_B2C/`
5. Pastikan indikator di bar atas berubah menjadi **🟢 XAMPP MySQL Aktif**.

## Pembaruan v2 (Alur Wajib Daftar/Login & Tampilan Bersih)
- **Wajib Daftar / Masuk Terlebih Dahulu:** Klik *Mulai Gratis (Individu / Bisnis)*, *Jelajahi Katalog B2B & B2C*, *Cek Dampak Karbon*, maupun tombol aplikasi lain dari Landing Page akan diarahkan terlebih dahulu ke halaman **Masuk / Daftar**. Setelah selesai Masuk/Daftar, pengguna otomatis diarahkan ke menu tujuan.
- **Tampilan Bersih Tanpa Label Lokal & Tanpa Banner Mode Pelanggan:** Indikator *Mode Lokal (Jalankan via localhost XAMPP)*, banner *MODE PELANGGAN / Anda bertransaksi menggunakan harga resmi yang ditetapkan Admin...*, tombol *Masuk Mode Admin*, serta tombol *Admin / Pelanggan* di bar atas telah dihilangkan agar tampilan profesional dan rapi.
- **Sinkronisasi MySQL XAMPP Tetap Aktif:** Penyimpanan ke database MySQL XAMPP tetap bekerja otomatis di latar belakang melalui `api/state.php`.

## Pembaruan v3 (Kontrol Tahap Transaksi Admin, Alur Masuk Langsung, & Password Reset)
1. **Transaksi, Biaya Transparan & Logistik (`js/11-transactions.js`):**
   - Tombol **▶ Simulasikan Tahap Berikutnya** hanya muncul dan hanya bisa diakses oleh **Admin**.
   - **Pelanggan** menerima **🔔 Notifikasi Update Status Transaksi** secara otomatis setiap kali Admin memajukan tahap pengiriman, serta dapat memantau **Riwayat Transaksi (B2B & B2C)**, **Bukti Serah Terima**, dan **Laporkan Kendala**.
2. **Alur Terarah ke "Masuk ke Akun AuWaste" (`js/05-navigation.js`):**
   - Klik **Mulai Gratis (Individu / Bisnis)**, **Jelajahi Katalog B2B & B2C**, maupun **🌿 Cek Dampak Karbon** di Landing Page langsung masuk ke tampilan **Masuk ke Akun AuWaste** terlebih dahulu (pengguna baru tinggal klik tab **Daftar Gratis** di bagian atas form), lalu otomatis diteruskan ke menu tujuan setelah login.
3. **Reset Data Khusus Admin Wajib Password (`js/01-data.js` & `js/02-state.js`):**
   - Tombol **Clean Reset** hanya tampil untuk akun **Admin** yang sedang login.
   - Setiap kali Admin klik **Clean Reset**, **Clean Reset Total**, atau **Kosongkan Transaksi**, wajib memasukkan **Password Reset Admin** melalui modal konfirmasi.
   - Pengaturan kode keamanan di baris atas `js/01-data.js`:
     - `ADMIN_PIN = '1234'` (PIN login Admin)
     - `ADMIN_RESET_PASSWORD = 'admin123'` (Password wajib tiap kali Reset Data)
