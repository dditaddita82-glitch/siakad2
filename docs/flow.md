Berikut adalah **praktik alur terbaik (Best-Practice Workflow)** siklus akademik satu semester penuh yang dipetakan langsung berdasarkan schema Prisma kamu:

---

### Fase 1: Pra-KRS (Administrasi & Keuangan)

Sebelum semester dimulai, Admin Keuangan membuat tagihan dan sistem mengunci hak akses mahasiswa berdasarkan status pembayaran tersebut.

```
+------------------+     Lunas     +-------------------+
|  Tagihan Aktif   | -------------> | Sinkronisasi KRS  |
| (Belum Dibayar)  |                |   (Akses Dibuka)  |
+------------------+                +-------------------+

```

1. **Pembuatan Tagihan:** Bagian Keuangan merilis data di tabel `TagihanPembayaran` untuk semester baru (misal: `tahunAkademik: "2026/2027"`, `semesterTipe: GANJIL`). Status default-nya adalah `BELUM_DIBAYAR`.
2. **Pengecekan Akses Pembayaran:** Ketika mahasiswa membuka menu KRS di aplikasi mobile, backend wajib memvalidasi tabel `TagihanPembayaran` terlebih dahulu:
```typescript
const isLunas = await prisma.tagihanPembayaran.findFirst({
  where: { nim: user.nim, tahunAkademik: "2026/2027", semesterTipe: "GANJIL", statusBayar: "LUNAS" }
});
if (!isLunas) throw new Error("Menu KRS dikunci. Selesaikan pembayaran UKT terlebih dahulu.");

```


3. **Webhook Gateway:** Setelah mahasiswa membayar via VA, webhook mengubah `statusBayar` menjadi `LUNAS` dan secara *real-time* membuka gembok fitur KRS mahasiswa.

---

### Fase 2: Pengisian KRS (Penyusunan Jadwal & Kredensial Kelas)

Mahasiswa memilih kelas berdasarkan master data `MataKuliah` dan `JadwalKuliah` yang telah disiapkan oleh Admin Akademik.

1. **Filter Berdasarkan Paket:** Aplikasi menampilkan `JadwalKuliah` yang terikat dengan `MataKuliah` di mana `semesterPaket`-nya sesuai dengan semester berjalan mahasiswa.
2. **Validasi Transaksional SKS:** Saat mahasiswa menembak API `POST /krs`, backend menjalankan pengecekan kuota `JadwalKuliah.kuota` dan kalkulasi jumlah SKS yang diajukan agar tidak melebihi batas (didapat dari IPK semester sebelumnya di tabel `Khs`).
3. **Pencatatan State Pending:** Pilihan tersimpan di tabel `Krs` dengan `statusApproval: PENDING`.
4. **Dosen Wali Approval:** Dosen Wali membuka dashboard web-nya, memeriksa list `Krs` mahasiswa bimbingannya (berdasarkan relasi `dosenWaliId`), lalu mengubah status menjadi `DISETUJUI`.

---

### Fase 3: Berjalannya Perkuliahan (Sinkronisasi Otomatis ke Absensi & KHS)

**Ini poin arsitektur paling krusial:** Setelah masa KRS ditutup dan disetujui, data mahasiswa harus segera terikat ke sistem Absensi dan KHS agar tidak terjadi kebocoran data di tengah jalan.

> 💡 **Best Practice Trigger:** Begitu `Krs.statusApproval` berubah menjadi `DISETUJUI`, sistem backend harus langsung mengonstruksikan baris kosong (*placeholder*) pada tabel `Khs` untuk mahasiswa tersebut secara otomatis.

```typescript
// Jalankan ini di backend tepat saat Dosen Wali menyetujui KRS mahasiswa
await prisma.khs.create({
  data: {
    nim: krs.nim,
    jadwalId: krs.jadwalId,
    // nilai-nilai dibiarkan null terlebih dahulu
  }
});

```

*Mengapa ini penting?* Ini memastikan bahwa data peserta kelas di tabel `Khs` sudah terkunci sejak awal semester dan mencegah manipulasi nilai gaib di akhir semester.

#### **Alur Validasi Absensi Harian:**

1. Dosen membuat `SesiPertemuan` (Pertemuan 1-16).
2. Mahasiswa melakukan scan QR Code dinamis lewat aplikasi mobile.
3. API Backend melakukan check-cross menggunakan `Krs` atau `Khs` untuk memastikan kredensial:
```typescript
const terdaftar = await prisma.khs.findUnique({
  where: { nim_jadwalId: { nim: user.nim, jadwalId: sesi.jadwalId } }
});
if (!terdaftar) throw new Error("Anda tidak berhak absen karena tidak mengambil kelas ini di KRS.");

```


4. Record kehadiran tercatat di tabel `AbsensiMahasiswa`.

---

### Fase 4: Akhir Semester (Kalkulasi Nilai KHS & Pemblokiran Nilai)

Proses penutupan semester, penginputan nilai oleh dosen, dan penerbitan hasil belajar.

1. **Kalkulasi Komponen Absensi:** Sistem menarik rekapitulasi data dari `AbsensiMahasiswa` untuk dikonversi menjadi `Khs.nilaiPresensi` secara otomatis (misal: Hadir 16/16 = 100).
2. **Input Nilai Kolektif:** Dosen mengisi `nilaiTugas`, `nilaiUts`, dan `nilaiUas` melalui web.
3. **Otomatisasi Skala Nilai:** Backend menjumlahkan seluruh komponen nilai menjadi `nilaiAngka`. Lalu, backend melakukan *query lookup* ke tabel `SkalaNilai` untuk mengisi `nilaiHurufId` (Foreign Key) secara otomatis berdasarkan rentang nilai minimal dan maksimal.
4. **Locking KHS View (Opsional - Kebijakan Kampus):** Agar mahasiswa mengisi kuisioner evaluasi dosen terlebih dahulu, atau untuk memastikan tidak ada tunggakan pembayaran lain, backend bisa memberikan *middleware* opsional sebelum memunculkan data tabel `Khs` di aplikasi mobile mahasiswa.

---

### Rekap Ringkas Alur Ketergantungan Data (Data Dependency)

```
[TagihanPembayaran: LUNAS]
           │
           ▼
     [Krs: APPROVED] ──(Otomatis Generate)──> [Khs: PLACEHOLDER NULL]
           │                                             │
           ▼                                             ▼
[AbsensiMahasiswa: VALID] ──(Akumulasi Akhir)──> [Khs: INPUT NILAI DOSEN]
                                                         │
                                                         ▼
                                             [SkalaNilai: HITUNG IPK/IPS]

```

Dengan mengunci alur seperti ini di backend, aplikasi SIAKAD kamu akan memiliki integritas data yang sangat tinggi, tahan terhadap manipulasi dari sisi klien, dan meminimalkan beban *query* yang berulang-ulang pada saat kalkulasi nilai akhir.
