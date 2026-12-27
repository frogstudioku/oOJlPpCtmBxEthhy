# TradeTab

**Profit and Loss in One Tab.** Pembukuan hasil trading saham AS: buy, sell, biaya broker, dan untung/rugi.

- Login Google atau email (Firebase Authentication)
- Data tersimpan dan tersinkron di Cloud Firestore
- Harga realtime dari Finnhub, grafik dari TradingView
- Ekspor PDF dan CSV, mode gelap/terang, bahasa Inggris/Indonesia

## 1. Siapkan Firebase

Nama menu di Firebase Console bisa sedikit berbeda dari yang tertulis di sini.

1. Buka https://console.firebase.google.com lalu **Create project**.
2. Tambahkan **Web app** (ikon `</>`). Salin objek `firebaseConfig` ke `js/firebase-config.js`.
3. Buka **Authentication > Sign-in method**, aktifkan **Google**. Aktifkan juga **Email/Password** bila ingin form daftar email berfungsi.
4. Buka **Authentication > Settings > Authorized domains**, tambahkan `USERNAME.github.io` (ganti dengan username GitHub Anda). Untuk uji di komputer, tambahkan juga `localhost`.
5. Buka **Firestore Database > Create database**. Pilih lokasi terdekat (misalnya `asia-southeast2`, Jakarta) dan mode **production**.
6. Di tab **Rules**, ganti isinya dengan isi file `firestore.rules`, lalu **Publish**. Langkah ini wajib. Tanpanya aplikasi menampilkan "Firestore menolak akses".

## 2. Upload ke GitHub Pages

1. Buat repository baru, misalnya `tradetab`.
2. Upload **isi** folder ini (bukan foldernya) sehingga `index.html` ada di halaman utama repository.
   Lewat browser: **Add file > Upload files**, lalu tarik semua file dan folder.
3. Buka **Settings > Pages**. Pada **Source** pilih **Deploy from a branch**, branch `main`, folder `/ (root)`, lalu **Save**.
4. Tunggu beberapa menit, lalu buka `https://USERNAME.github.io/tradetab/`.

## 3. Pasang API key Finnhub

Masuk ke aplikasi, ketuk foto profil, isi **API key Finnhub**, lalu simpan.
Key tersimpan di dokumen akun Anda di Firestore, jadi cukup diisi sekali untuk semua perangkat.
**Jangan menulis key Finnhub di dalam kode** karena repository bisa dibaca orang lain.

## Keamanan

- Nilai di `firebase-config.js` memang boleh publik. Data dijaga oleh `firestore.rules`.
- Siapa pun yang tahu alamat situs bisa membuat akun, tetapi hanya bisa melihat datanya sendiri.
- Setelah logout, cache offline Firestore tetap ada di perangkat. Jangan dipakai di komputer umum.

## Menjalankan di komputer

Login tidak berfungsi bila `index.html` dibuka langsung sebagai file. Jalankan server lokal:

```bash
python3 -m http.server 8000
```

Lalu buka http://localhost:8000.

## Alternatif: Firebase Hosting

```bash
npm install -g firebase-tools
firebase login
firebase use --add
firebase deploy
```

Perintah ini sekaligus memasang `firestore.rules`.

## Struktur

```
index.html              halaman utama
css/                    base, splash (animasi pembuka), auth (login), app
js/firebase-config.js   konfigurasi Firebase (WAJIB diisi)
js/auth.js              login, daftar, logout, kartu akun
js/store.js             baca/tulis Firestore
js/calc.js, fees.js     untung/rugi (FIFO/rata-rata) dan biaya
js/finnhub.js           harga dan daftar saham
js/views.js, dialogs.js tampilan halaman dan form
js/profile.js           profil, tema, favorit
js/export.js            PDF dan CSV
js/util.js, state.js, i18n.js, events.js, zoom.js
assets/img/             logo dan ikon
firestore.rules         aturan keamanan database
firebase.json           konfigurasi Firebase Hosting/CLI
manifest.webmanifest    ikon saat ditambahkan ke layar utama
```

## Catatan

- Data dari versi percobaan tidak ikut pindah. Cadangan JSON lama bisa diimpor lewat menu profil.
- Jika login Google gagal saat dibuka dari ikon layar utama atau dari browser di dalam aplikasi lain (Instagram, WhatsApp), buka di Safari atau Chrome.
- Aplikasi ini hanya mencatat. Tidak mengirim order ke broker.
- Gunakan Finnhub, TradingView, dan sumber logo saham sesuai ketentuan masing-masing.
