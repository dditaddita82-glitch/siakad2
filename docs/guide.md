# Review Modifikasi Schema

Modifikasi ini **sudah tepat arahnya**, tapi ada beberapa celah yang perlu dibenahi sebelum dipakai di production — terutama karena arsitektur kamu split 3 layanan (mobile, admin panel, backend), yang berarti *race condition* dan konsistensi state jadi isu nyata, bukan cuma teori.

---

## 1. `terisi` di JadwalKuliah — Bagus, tapi Rawan Race Condition

Penambahan field `terisi` itu keputusan tepat untuk validasi cepat saat War SKS. Tapi **jangan divalidasi lalu di-update secara terpisah**, karena dua mahasiswa yang submit di detik yang sama bisa sama-sama lolos validasi sebelum salah satu increment ke-commit.

**Yang harus dihindari:**
```typescript
// ❌ SALAH - ada gap antara cek dan update
const jadwal = await prisma.jadwalKuliah.findUnique({ where: { id } });
if (jadwal.terisi >= jadwal.kuota) throw new Error("Kuota penuh");
await prisma.jadwalKuliah.update({ where: { id }, data: { terisi: jadwal.terisi + 1 } });
```

**Yang benar — pakai atomic update dengan conditional where:**
```typescript
// ✅ BENAR - atomic, database yang jaga integritas
const result = await prisma.jadwalKuliah.updateMany({
  where: { id: jadwalId, terisi: { lt: prisma.jadwalKuliah.fields.kuota } },
  data: { terisi: { increment: 1 } }
});

if (result.count === 0) throw new Error("Kuota penuh, silakan pilih kelas lain");

// Baru buat KRS setelah slot ke-lock
await prisma.krs.create({ data: { nim, jadwalId, statusApproval: "PENDING" } });
```

> ⚠️ Catatan: Prisma tidak mengizinkan `lt: prisma.jadwalKuliah.fields.kuota` langsung di `updateMany` (itu bukan syntax valid). Gunakan **raw query** atau **transaction dengan row lock**:

```typescript
await prisma.$transaction(async (tx) => {
  const jadwal = await tx.$queryRaw`
    SELECT * FROM jadwal_kuliah WHERE id = ${jadwalId} FOR UPDATE
  `; // row lock — mahasiswa lain nunggu di sini, bukan lolos bareng

  if (jadwal[0].terisi >= jadwal[0].kuota) throw new Error("Kuota penuh");

  await tx.jadwalKuliah.update({
    where: { id: jadwalId },
    data: { terisi: { increment: 1 } }
  });

  return tx.krs.create({ data: { nim, jadwalId, statusApproval: "PENDING" } });
});
```

**Konsekuensi penting:** kalau `Krs.statusApproval` berubah jadi `DITOLAK` oleh Dosen Wali, atau mahasiswa cancel KRS sebelum masa KRS ditutup, kamu **wajib** decrement `terisi` di transaction yang sama. Kalau tidak, `terisi` akan drift dari jumlah `Krs` aktif yang sebenarnya — dan kuota akan terlihat penuh padahal sebenarnya kosong.

---

## 2. Krs → Khs One-to-One — Perlu Diperjelas Cardinality-nya

Perubahan ini logically benar (KHS memang harusnya "anak" dari KRS yang disetujui, bukan berdiri sendiri dari `jadwalId`). Tapi ada dua hal yang perlu diperbaiki:

**a) Field `khs Khs?` di model Krs itu virtual relation — pastikan arahnya benar.**
Karena `krsId` di `Khs` sudah `@unique`, relasi ini otomatis 1-1 dari sisi Prisma. Ini sudah benar, tidak perlu opsi tambahan.

**b) `@@unique([nim, krsId])` di Khs itu redundant.**
Karena `krsId` sudah `@unique` sendiri (satu-ke-satu dengan Krs), dan satu `Krs` sudah pasti terikat ke satu `nim` (lewat relasi `Krs.nim`), maka kombinasi `[nim, krsId]` tidak menambah proteksi apa pun — `krsId` saja sudah cukup unik. Kamu bisa sederhanakan:

```prisma
model Khs {
  id            Int          @id @default(autoincrement())
  nim           String
  krsId         Int          @unique @map("krs_id")
  // ... field lain tetap
  mahasiswa     Mahasiswa    @relation(fields: [nim], references: [nim], onDelete: Cascade)
  krs           Krs          @relation(fields: [krsId], references: [id], onDelete: Cascade)
  skalaNilai    SkalaNilai?  @relation(fields: [nilaiHurufId], references: [nilaiHuruf], onDelete: SetNull)

  @@map("khs")
  // @@unique([nim, krsId]) dihapus — sudah ter-cover oleh krsId @unique
}
```

**c) Trigger auto-generate KHS di dokumen referensi kamu perlu disesuaikan** — karena sekarang pakai `krsId`, bukan `jadwalId`:

```typescript
// Jalankan tepat saat Dosen Wali approve KRS
await prisma.khs.create({
  data: {
    nim: krs.nim,
    krsId: krs.id, // bukan jadwalId lagi
  }
});
```

**d) Absensi cross-check juga perlu disesuaikan.** Karena `Khs` sekarang tidak punya `jadwalId` langsung, validasi absensi harus jalan lewat relasi ke `Krs`:

```typescript
const terdaftar = await prisma.krs.findUnique({
  where: { nim_jadwalId: { nim: user.nim, jadwalId: sesi.jadwalId } },
  include: { khs: true }
});

if (!terdaftar || terdaftar.statusApproval !== "DISETUJUI" || !terdaftar.khs) {
  throw new Error("Anda tidak berhak absen untuk kelas ini.");
}
```

Ini justru langkah maju — dengan validasi lewat `Krs.statusApproval === "DISETUJUI"`, kamu menutup celah yang ada di alur lama: seharusnya mahasiswa dengan `Krs` yang masih `PENDING` atau `DITOLAK` **tidak boleh** bisa absen sama sekali, meskipun placeholder `Khs` sudah ter-generate.

---

## 3. Unique Constraint di TagihanPembayaran — Tepat, Tinggal Satu Detail

`@@unique([nim, jenisTagihan, tahunAkademik, semesterTipe])` sudah benar untuk mencegah duplikasi tagihan UKT per semester. Tapi pertimbangkan implikasinya di endpoint pembuatan tagihan oleh Keuangan:

```typescript
try {
  await prisma.tagihanPembayaran.create({ data: { nim, jenisTagihan: "UKT", tahunAkademik, semesterTipe, nominal, vaNumber } });
} catch (e) {
  if (e.code === "P2002") {
    throw new Error("Tagihan untuk semester ini sudah dibuat sebelumnya.");
  }
  throw e;
}
```

Ini penting karena SIAKAD Admin Panel (Vite) kemungkinan besar punya fitur "generate tagihan massal" untuk satu angkatan — tanpa handling P2002 yang eksplisit, error Prisma akan bocor ke response API dengan pesan yang tidak jelas bagi user Admin Keuangan.

---

## 4. Yang Belum Disentuh Tapi Perlu Diperhatikan di Arsitektur 3-Layanan Ini

Karena Backend NestJS kamu melayani **dua client terpisah** (mobile Flutter untuk Mahasiswa/Dosen, admin panel Vite untuk Keuangan/Admin), beberapa hal di alur lama masih relevan tapi butuh penguatan di level *authorization*, bukan cuma schema:

- **Guard berbasis role wajib eksplisit di setiap endpoint**, bukan hanya cek `role` di JWT payload secara implisit. Endpoint `PATCH /krs/:id/approve` misalnya harus memvalidasi bahwa `Dosen` yang request adalah `dosenWaliId` dari `Mahasiswa` pemilik `Krs` tersebut — bukan sekadar role `DOSEN` generik.
- **Endpoint generate tagihan massal** (kemungkinan dipakai Admin Panel) harus jalan sebagai batch transaction dengan `skipDuplicates: true` kalau pakai `createMany`, supaya satu NIM yang gagal karena constraint tidak menggagalkan seluruh batch.
- **`terisi` di JadwalKuliah** harus di-reset atau di-reconcile lewat scheduled job (cron) sebelum setiap periode KRS baru dibuka, sebagai *safety net* kalau ada drift dari bug decrement yang tidak konsisten di masa lalu.
