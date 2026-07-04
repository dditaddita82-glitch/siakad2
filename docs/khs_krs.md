Melihat schema Prisma yang kamu miliki saat ini, strukturnya sebenarnya sudah sangat baik dan siap pakai. Namun, jika kita bedah lebih dalam berdasarkan **logika bisnis riil (real-world business logic) sistem SIAKAD**, ada beberapa celah relasi, redundansi data, dan validasi level database yang perlu diperbaiki agar sistem kamu lebih *bulletproof* (kebal dari bug data).

Berikut adalah poin-poin krusial yang perlu diperbaiki beserta solusinya:

---

### 1. Masalah pada Tabel `Khs` dan `Krs` (Data Redundansi & Desinkronisasi)

Pada model `Krs` dan `Khs`, kamu sama-sama menggunakan `jadwalId`.

* **Masalah:** Jika mahasiswa mengambil `jadwalId` 10 di tabel `Krs`, lalu karena *human error* admin atau bug backend, data yang terbuat di tabel `Khs` malah `jadwalId` 11, data akademik mahasiswa tersebut akan korup (KRS dan KHS tidak sinkron).
* **Solusi Terbaik:** Tabel `Khs` tidak boleh langsung menembak `jadwalId`. Sesuai alur praktik terbaik yang kita bahas sebelumnya, **KHS baru ada kalau KRS sudah disetujui**. Jadi, `Khs` seharusnya memiliki relasi One-to-One langsung ke `id` milik `Krs`.

### 2. Validasi Kuota Terbuka pada `JadwalKuliah`

Model `JadwalKuliah` kamu memiliki field `kuota`. Namun, tidak ada cara cepat di level database untuk menghitung sisa kuota kecuali melakukan *query count* manual ke tabel `Krs` berulang kali setiap ada mahasiswa yang mau war SKS.

* **Solusi Performa:** Tambahkan field `terisi Int @default(0)` pada `JadwalKuliah` agar backend bisa membandingkan kuota dengan cepat lewat satu baris *query*.

### 3. Batasan Unik pada `TagihanPembayaran`

Model `TagihanPembayaran` kamu belum memiliki constraint unik.

* **Masalah:** Mahasiswa bisa saja mendapatkan tagihan UKT ganda untuk semester yang sama jika admin tidak sengaja menekan tombol "Generate" dua kali.
* **Solusi:** Tambahkan `@@unique([nim, jenisTagihan, tahunAkademik, semesterTipe])`.

---

### Perbaikan Schema Prisma (Refactored)

Berikut adalah potongan model yang direkomendasikan untuk diperbarui agar sesuai dengan standar sistem akademik yang aman:

```prisma
// ==========================================
// MODIFIKASI: JADWAL KULIAH (Optimasi War SKS)
// ==========================================
model JadwalKuliah {
  id            Int            @id @default(autoincrement())
  kodeMk        String         @map("kode_mk")
  nidnDosen     String         @map("nidn_dosen")
  tahunAkademik String         @map("tahun_akademik")
  semesterTipe  SemesterTipe   @map("semester_tipe")
  hari          String
  jamMulai      DateTime       @map("jam_mulai") @db.Time
  jamSelesai    DateTime       @map("jam_selesai") @db.Time
  ruangan       String
  kuota         Int
  terisi        Int            @default(0) // <-- TAMBAHAN: Untuk validasi cepat saat War SKS

  mataKuliah    MataKuliah     @relation(fields: [kodeMk], references: [kodeMk], onDelete: Cascade)
  dosen         Dosen          @relation(fields: [nidnDosen], references: [nidn], onDelete: Cascade)
  krs           Krs[]
  sesiPertemuan SesiPertemuan[]

  @@map("jadwal_kuliah")
}

// ==========================================
// MODIFIKASI: KRS (Menjadi Parent dari KHS)
// ==========================================
model Krs {
  id             Int            @id @default(autoincrement())
  nim            String
  jadwalId       Int            @map("jadwal_id")
  statusApproval StatusApproval @default(PENDING) @map("status_approval")
  catatanDosen   String?        @map("catatan_dosen") @db.Text

  mahasiswa      Mahasiswa      @relation(fields: [nim], references: [nim], onDelete: Cascade)
  jadwal         JadwalKuliah   @relation(fields: [jadwalId], references: [id], onDelete: Cascade)
  
  // Relations ke KHS (One-to-One)
  khs            Khs?           

  @@unique([nim, jadwalId]) 
  @@map("krs")
}

// ==========================================
// MODIFIKASI: KHS (Menghilangkan jadwalId, ganti ke krsId)
// ==========================================
model Khs {
  id            Int          @id @default(autoincrement())
  nim           String
  krsId         Int          @unique @map("krs_id") // <-- UTAMAKAN INI: Menjamin KHS mutlak sejalur dengan KRS
  nilaiTugas    Decimal?     @map("nilai_tugas") @db.Decimal(5, 2)
  nilaiUts      Decimal?     @map("nilai_uts") @db.Decimal(5, 2)
  nilaiUas      Decimal?     @map("nilai_uas") @db.Decimal(5, 2)
  nilaiPresensi Decimal?     @map("nilai_presensi") @db.Decimal(5, 2)
  nilaiAngka    Decimal?     @map("nilai_angka") @db.Decimal(5, 2)
  nilaiHurufId  String?      @map("nilai_huruf_id")

  mahasiswa     Mahasiswa    @relation(fields: [nim], references: [nim], onDelete: Cascade)
  krs           Krs          @relation(fields: [krsId], references: [id], onDelete: Cascade)
  skalaNilai    SkalaNilai?  @relation(fields: [nilaiHurufId], references: [nilaiHuruf], onDelete: SetNull)

  @@unique([nim, krsId])
  @@map("khs")
}

// ==========================================
// MODIFIKASI: TAGIHAN PEMBAYARAN (Mencegah Duplikasi)
// ==========================================
model TagihanPembayaran {
  id            Int          @id @default(autoincrement())
  nim           String
  jenisTagihan  String       @map("jenis_tagihan") 
  nominal       Decimal      @db.Decimal(12, 2)
  tahunAkademik String       @map("tahun_akademik")
  semesterTipe  SemesterTipe @map("semester_tipe")
  statusBayar   StatusBayar  @default(BELUM_DIBAYAR) @map("status_bayar")
  vaNumber      String       @map("va_number")
  waktuBayar    DateTime?    @map("waktu_bayar")
  createdAt     DateTime     @default(now()) @map("created_at")

  mahasiswa     Mahasiswa    @relation(fields: [nim], references: [nim], onDelete: Cascade)

  // <-- TAMBAHAN: Biar ga bisa buat tagihan UKT ganda untuk mahasiswa yang sama di semester yang sama
  @@unique([nim, jenisTagihan, tahunAkademik, semesterTipe]) 
  @@map("tagihan_pembayaran")
}

```

---

### Keuntungan Setelah Perbaikan Ini:

1. **Integritas Nilai Aman:** Logika relasi `Khs -> Krs -> JadwalKuliah` mengunci sistem sehingga tidak mungkin ada nilai `Khs` yang keluar untuk mata kuliah yang tidak pernah diambil mahasiswa di `Krs`-nya.
2. **Transaksi War SKS Lebih Ringan:** Lapisan backend cukup mengecek `if (jadwal.terisi < jadwal.kuota)` dan melakukan *increment* `terisi` via Prisma transaction, alih-alih menghitung ulang ribuan baris data KRS yang sedang masuk serentak.
