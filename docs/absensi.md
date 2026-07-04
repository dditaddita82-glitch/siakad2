alur praktik terbaik (*best practice*) adalah menggabungkan **Dynamic QR Code (yang berubah setiap beberapa detik)** dengan **Validasi Geokompas/Geofencing (opsional, tapi disarankan)** atau pembatasan ketat di sisi backend.

Berikut adalah panduan alur backend dan frontend yang aman berdasarkan skema Prisma yang kamu miliki.

---

## 1. Mekanisme Kerja Keamanan Token

Isi dari QR Code **bukanlah data statis** seperti `id_sesi = 10`, melainkan sebuah **Encrypted Token** berdurasi pendek.

* **Dosen (Web/Proyektor):** Halaman web dosen akan melakukan *polling* ke backend atau menggunakan WebSocket untuk meminta QR Token baru setiap **15–30 detik**.
* **Mahasiswa (Mobile):** Aplikasi mobile melakukan scan, mendekripsi token (lewat API), lalu backend mencocokkannya dengan `qrCodeToken` ter-update di database.

---

## 2. Alur Proses Jurnal & Presensi (Workflow)

Berikut adalah urutan eksekusi sistem dari sisi Dosen hingga Mahasiswa.

1. **Dosen Membuka Sesi:** Web Dosen.
Dosen memilih jadwal kuliah hari itu dan mengklik "Buka Sesi Pertemuan". Backend mengubah `statusSesi` menjadi `DIBUKA`.


2. **Sistem Generate QR Pertama:** Backend & Web Dosen.
Web Dosen meminta QR baru. Backend membuat string acak (secure UUID/Crypto Token), menyimpannya ke `qrCodeToken` di tabel `SesiPertemuan`, dan mengatur `tokenExpiresAt = waktu_sekarang + 30 detik`. String ini dirender menjadi gambar QR Code di proyektor.


3. **Looping Perubahan QR:** Setiap 20-30 Detik.
Sebelum token di proyektor habis (expired), skrip JavaScript di Web Dosen otomatis menembak API hit ulang untuk memperbarui `qrCodeToken` dan `tokenExpiresAt` yang baru di database. Gambar QR di proyektor ikut otomatis berubah.


4. **Mahasiswa Melakukan Scan:** Aplikasi Mobile Mahasiswa.
Mahasiswa yang berada di kelas membuka aplikasi, memindai QR Code tersebut, dan mengekstrak string token di dalamnya.


5. **Validasi Berlapis di Backend:** API Gateway / Backend.
Aplikasi mobile mengirimkan token hasil scan beserta data koordinat GPS (opsional) ke endpoint `POST /mahasiswa/absensi/scan`. Backend melakukan pengecekan keamanan berlapis.


---

## 3. Logika Validasi API Backend (Crucial Part)

Saat API `POST /mahasiswa/absensi/scan` menerima data dari mahasiswa, backend harus menjalankan pengecekan dengan urutan berikut:

### 1. Validasi Autentikasi Mahasiswa

Pastikan user yang menembak API adalah mahasiswa aktif yang login (ambil `nim` dari JWT Token, jangan percaya `nim` dari kiriman body request).

### 2. Validasi Token QR (Kredensial & Masa Aktif)

Lakukan query ke database untuk mencari sesi pertemuan yang memiliki token tersebut:

```typescript
const sesi = await prisma.sesiPertemuan.findFirst({
  where: {
    qrCodeToken: body.qr_token,
    statusSesi: "DIBUKA",
    tokenExpiresAt: {
      gte: new Date() // Pastikan waktu expired belum terlewat
    }
  },
  include: { jadwal: true }
});

if (!sesi) {
  throw new Error("QR Code tidak valid atau sudah kedaluwarsa!");
}

```

### 3. Validasi Hak Akses KRS (Kredensial Pengambil Kelas)

Pastikan mahasiswa yang mencoba absen memang benar-benar mengambil mata kuliah tersebut (terdaftar di tabel KRS dan sudah disetujui).

```typescript
const isEnrolled = await prisma.krs.findFirst({
  where: {
    nim: user.nim,
    jadwalId: sesi.jadwalId,
    statusApproval: "DISETUJUI"
  }
});

if (!isEnrolled) {
  throw new Error("Anda tidak terdaftar di mata kuliah ini!");
}

```

### 4. Eksekusi Pengubahan Data

Jika semua validasi di atas lolos, lakukan `upsert` (update jika data alfa sudah di-generate sebelumnya, atau create baru) pada tabel `AbsensiMahasiswa`:

```typescript
await prisma.absensiMahasiswa.upsert({
  where: {
    sesiId_nim: {
      sesiId: sesi.id,
      nim: user.nim
    }
  },
  update: {
    statusKehadiran: "HADIR",
    waktuPresensi: new Date()
  },
  create: {
    sesiId: sesi.id,
    nim: user.nim,
    statusKehadiran: "HADIR",
    waktuPresensi: new Date()
  }
});

```

---

## 4. Tips Tambahan Pencegahan Fraud (Kecurangan)

Meskipun QR Code sudah berganti setiap 30 detik, mahasiswa yang cerdik tetap bisa melakukan *screen sharing* (via Discord/Zoom) dari dalam kelas ke temannya yang di luar kelas. Untuk mencegah ini:

1. **Gunakan Geofencing (GPS):** Saat mahasiswa melakukan scan, kirim koordinat latitude & longitude mereka. Di backend, ukur jarak GPS mahasiswa dengan koordinat gedung kelas/fakultas (bisa hardcoded di tabel `jadwal_kuliah.ruangan` atau master gedung). Jika jarak > 50 meter, tolak absensi.
2. **Device Fingerprinting:** Simpan Device ID (UUID HP) mahasiswa saat pertama kali login. Jangan izinkan satu akun mahasiswa berganti-ganti device dalam rentang waktu perkuliahan untuk menghindari satu orang mengabsenkan banyak akun temannya.
