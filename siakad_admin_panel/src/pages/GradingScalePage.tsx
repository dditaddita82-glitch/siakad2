"use client";

import { useMemo, useState, useEffect, useCallback } from "react";
import {
  IconBell,
  IconSettings,
  IconChevronRight,
  IconPlus,
  IconSearch,
  IconEdit,
  IconTrash,
  IconInfoCircle,
  IconCertificate,
  IconRuler2,
  IconAlertTriangle,
  IconBulb,
  IconX,
  IconCheck,
  IconAlertCircle,
} from "@tabler/icons-react";
import {
  skalaNilaiService,
  type SkalaNilai,
} from "@/lib/services/skalaNilai.service";

const parseDecimal = (v: number | string): number => parseFloat(String(v));

const getBadgeClass = (bobot: number): string => {
  if (bobot >= 4.0) return "bg-primary/15 text-primary";
  if (bobot >= 3.0) return "bg-secondary text-secondary-foreground";
  if (bobot >= 2.0) return "bg-muted text-muted-foreground";
  return "bg-destructive/15 text-destructive";
};

export default function GradingScalePage() {
  const [scales, setScales] = useState<SkalaNilai[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [drawerOpen, setDrawerOpen] = useState(false);
  const [editingId, setEditingId] = useState<number | null>(null);

  const [letterInput, setLetterInput] = useState("");
  const [weightInput, setWeightInput] = useState("");
  const [minInput, setMinInput] = useState("");
  const [maxInput, setMaxInput] = useState("");
  const [description, setDescription] = useState("");
  const [error, setError] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [toasts, setToasts] = useState<
    { id: number; type: "success" | "error"; message: string }[]
  >([]);

  const addToast = (type: "success" | "error", message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      3500,
    );
  };

  const fetchScales = useCallback(async () => {
    try {
      setLoading(true);
      const data = await skalaNilaiService.getAll();
      setScales(data);
    } catch {
      // ignore
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchScales();
  }, [fetchScales]);

  const filteredScales = useMemo(() => {
    const q = query.toUpperCase();
    return scales.filter((s) => s.nilaiHuruf.toUpperCase().includes(q));
  }, [scales, query]);

  const openDrawer = () => {
    setEditingId(null);
    setLetterInput("");
    setWeightInput("");
    setMinInput("");
    setMaxInput("");
    setDescription("");
    setError(null);
    setDrawerOpen(true);
  };

  const openEditDrawer = (s: SkalaNilai) => {
    setEditingId(s.id);
    setLetterInput(s.nilaiHuruf);
    setWeightInput(String(parseDecimal(s.bobotIndeks)));
    setMinInput(String(parseDecimal(s.nilaiMinimal)));
    setMaxInput(String(parseDecimal(s.nilaiMaksimal)));
    setDescription(s.keterangan || "");
    setError(null);
    setDrawerOpen(true);
  };

  const closeDrawer = () => {
    setDrawerOpen(false);
    setError(null);
  };

  const handleSave = async () => {
    const min = parseFloat(minInput);
    const max = parseFloat(maxInput);
    const bobot = parseFloat(weightInput);

    if (isNaN(min) || isNaN(max) || min >= max) {
      setError(
        "Skor Minimum tidak boleh lebih besar atau sama dengan Skor Maksimum.",
      );
      return;
    }
    if (!letterInput) {
      setError("Huruf nilai wajib diisi.");
      return;
    }
    if (isNaN(bobot)) {
      setError("Bobot IPK tidak valid.");
      return;
    }

    setError(null);
    setSaving(true);
    try {
      const payload = {
        nilaiHuruf: letterInput,
        bobotIndeks: bobot,
        nilaiMinimal: min,
        nilaiMaksimal: max,
        keterangan: description || undefined,
      };
      if (editingId) {
        await skalaNilaiService.update(editingId, payload);
        addToast("success", "Skala nilai berhasil diperbarui");
      } else {
        await skalaNilaiService.create(payload);
        addToast("success", "Skala nilai berhasil ditambahkan");
      }
      closeDrawer();
      fetchScales();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      setError(
        axiosErr?.response?.data?.message || "Gagal menyimpan skala nilai",
      );
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id: number, huruf: string) => {
    if (!window.confirm(`Hapus skala nilai '${huruf}'?`)) return;
    try {
      await skalaNilaiService.remove(id);
      addToast("success", `Skala nilai '${huruf}' berhasil dihapus`);
      fetchScales();
    } catch {
      addToast("error", "Gagal menghapus skala nilai");
    }
  };

  return (
    <div className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Toast Notifications */}
      <div className="fixed top-4 right-4 z-[100] space-y-2">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium ${
              t.type === "success"
                ? "bg-emerald-600 text-white"
                : "bg-destructive text-destructive-foreground"
            }`}
          >
            {t.type === "success" ? (
              <IconCheck size={16} />
            ) : (
              <IconAlertCircle size={16} />
            )}
            {t.message}
          </div>
        ))}
      </div>

      {/* Top Nav */}
      <header className="sticky top-0 z-40 w-full border-b border-border bg-background">
        <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-6">
          <div className="flex items-center gap-8">
            <span className="text-xl font-bold text-primary">
              SIAKAD Portal
            </span>
            <nav className="hidden gap-6 md:flex">
              <a
                href="#"
                className="py-1 font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Dashboard
              </a>
              <a
                href="#"
                className="border-b-2 border-primary py-1 font-bold text-primary"
              >
                Akademik
              </a>
              <a
                href="#"
                className="py-1 font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Keuangan
              </a>
              <a
                href="#"
                className="py-1 font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Mahasiswa
              </a>
              <a
                href="#"
                className="py-1 font-medium text-muted-foreground transition-colors hover:text-primary"
              >
                Laporan
              </a>
            </nav>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <button className="rounded-full p-2 text-muted-foreground transition-all hover:bg-secondary">
                <IconBell className="size-5" />
              </button>
              <span className="absolute right-1.5 top-1.5 size-2 rounded-full border-2 border-background bg-destructive" />
            </div>
            <button className="rounded-full p-2 text-muted-foreground transition-all hover:bg-secondary">
              <IconSettings className="size-5" />
            </button>
            <div className="ml-2 size-8 cursor-pointer overflow-hidden rounded-full border border-border bg-secondary">
              <img
                className="h-full w-full object-cover"
                alt="Admin avatar"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBSVSDafuSppuOZ_V9iBSV2WSCvP_DvdJ78SSAA2aSnzFqLl84DDonmurCTvzzgtHLUR34zZn6C5ydlFG4otTZVJIVqORcm2fWVnTxgWg-KKsMM0m2yB2JX4vTRs9WZrgTouUVmQHgR1NaG2VbsCM7gFMPLvagJx1aH7Jh0Ye00wiAlXPtXJiYQulaoEOSJZnYIZo-IPapZDo50WzBnIvL1720hS5-tfaV9kQBlsF5ue0-k82nbnYe4ffWCl2UzLJ3BFb3n465-Xzs"
              />
            </div>
          </div>
        </div>
      </header>

      {/* Main Canvas */}
      <main className="mx-auto w-full max-w-7xl flex-grow px-6 py-8">
        {/* Header Section */}
        <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <nav className="mb-1 flex items-center gap-1 text-muted-foreground">
              <span className="text-xs font-semibold">Akademik</span>
              <IconChevronRight className="size-4" />
              <span className="text-xs font-semibold text-primary">
                Konfigurasi Skala Nilai
              </span>
            </nav>
            <h1 className="text-3xl font-semibold tracking-tight text-primary">
              Skala Nilai Kelulusan
            </h1>
            <p className="mt-1 text-muted-foreground">
              Kelola parameter konversi nilai angka ke nilai huruf dan bobot IPK
              institusi.
            </p>
          </div>
          <button
            onClick={openDrawer}
            className="flex items-center gap-2 rounded-xl bg-primary px-6 py-3 text-sm font-semibold text-primary-foreground shadow-sm transition-all hover:opacity-90 active:scale-95"
          >
            <IconPlus className="size-5" />
            Tambah Skala Baru
          </button>
        </div>

        <div className="grid grid-cols-1 gap-8 lg:grid-cols-12">
          {/* Table Container */}
          <div className="h-fit overflow-hidden rounded-xl border border-border bg-card shadow-sm lg:col-span-8">
            <div className="flex items-center justify-between border-b border-border bg-secondary px-6 py-4">
              <span className="text-sm font-semibold text-primary">
                Daftar Skala Nilai Aktif
              </span>
              <div className="relative">
                <IconSearch className="absolute left-3 top-1/2 size-5 -translate-y-1/2 text-muted-foreground" />
                <input
                  type="text"
                  value={query}
                  onChange={(e) => setQuery(e.target.value)}
                  placeholder="Cari Huruf..."
                  className="w-48 rounded-lg border border-input bg-background py-1.5 pl-10 pr-4 text-sm focus:border-primary focus:outline-none focus:ring-1 focus:ring-ring"
                />
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-secondary text-muted-foreground">
                    <th className="px-6 py-4 text-xs font-semibold">HURUF</th>
                    <th className="px-6 py-4 text-right text-xs font-semibold">
                      BOBOT IPK
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold">
                      MIN SKOR
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold">
                      MAX SKOR
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold">
                      KETERANGAN
                    </th>
                    <th className="px-6 py-4 text-center text-xs font-semibold">
                      AKSI
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {loading ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-10 text-center text-muted-foreground"
                      >
                        Memuat data...
                      </td>
                    </tr>
                  ) : filteredScales.length === 0 ? (
                    <tr>
                      <td
                        colSpan={6}
                        className="px-6 py-10 text-center text-muted-foreground"
                      >
                        Tidak ada skala nilai ditemukan.
                      </td>
                    </tr>
                  ) : (
                    filteredScales.map((s) => (
                      <tr
                        key={s.id}
                        className="transition-colors hover:bg-accent/40"
                      >
                        <td className="px-6 py-4 font-bold text-primary">
                          {s.nilaiHuruf}
                        </td>
                        <td className="px-6 py-4 text-right font-medium">
                          {parseDecimal(s.bobotIndeks).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-right text-muted-foreground">
                          {parseDecimal(s.nilaiMinimal).toFixed(2)}
                        </td>
                        <td className="px-6 py-4 text-right text-muted-foreground">
                          {parseDecimal(s.nilaiMaksimal).toFixed(2)}
                        </td>
                        <td className="px-6 py-4">
                          <span
                            className={`rounded px-2 py-1 text-[11px] font-bold uppercase tracking-wider ${getBadgeClass(
                              parseDecimal(s.bobotIndeks),
                            )}`}
                          >
                            {s.keterangan || "-"}
                          </span>
                        </td>
                        <td className="px-6 py-4">
                          <div className="flex justify-center gap-4">
                            <button
                              onClick={() => openEditDrawer(s)}
                              className="text-primary transition-transform hover:scale-110"
                            >
                              <IconEdit className="size-5" />
                            </button>
                            <button
                              onClick={() => handleDelete(s.id, s.nilaiHuruf)}
                              className="text-destructive transition-transform hover:scale-110"
                            >
                              <IconTrash className="size-5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
            <div className="flex items-center gap-2 border-t border-border bg-secondary px-6 py-4 text-xs text-muted-foreground">
              <IconInfoCircle className="size-4" />
              Total {scales.length} entri aktif. Perubahan pada skala nilai akan
              berdampak pada kalkulasi IPK seluruh mahasiswa.
            </div>
          </div>

          {/* Stats & Insights Sidebar */}
          <div className="flex flex-col gap-6 lg:col-span-4">
            {/* Quick Info Card */}
            <div className="relative overflow-hidden rounded-xl bg-primary p-6 text-primary-foreground shadow-lg">
              <div className="relative z-10">
                <span className="text-xs font-semibold uppercase tracking-widest opacity-80">
                  Info Institusi
                </span>
                <h3 className="mt-1 text-xl font-semibold">
                  Standar Skala 4.0
                </h3>
                <p className="mt-4 text-sm leading-relaxed opacity-90">
                  Sistem saat ini menggunakan konversi nilai standar nasional
                  4.00. Batas kelulusan minimum adalah C (2.00).
                </p>
              </div>
              <IconCertificate className="absolute -bottom-8 -right-8 size-32 opacity-20" />
            </div>

            {/* Range Validation Card */}
            <div className="flex flex-col gap-4 rounded-xl border border-border bg-card p-6">
              <h4 className="flex items-center gap-2 text-sm font-semibold text-primary">
                <IconRuler2 className="size-5" />
                Validasi Rentang
              </h4>
              <div className="space-y-4">
                <div className="rounded-lg border-l-4 border-primary bg-secondary p-3">
                  <p className="text-sm font-medium">Cakupan Skor</p>
                  <div className="mt-2 flex h-2 w-full overflow-hidden rounded-full bg-border">
                    <div
                      className="h-full bg-primary"
                      style={{ width: "100%" }}
                    />
                  </div>
                  <p className="mt-1 text-xs text-muted-foreground">
                    Total: 0.00 - 100.00 (Lengkap)
                  </p>
                </div>
                <div className="rounded-lg border-l-4 border-accent-foreground bg-accent p-3">
                  <p className="text-sm font-medium text-accent-foreground">
                    Status Gap
                  </p>
                  <p className="mt-1 text-xs text-accent-foreground/90">
                    Tidak ditemukan celah (gap) antar rentang nilai.
                  </p>
                </div>
              </div>
            </div>

            {/* Guidance Image */}
            <div className="relative h-48 overflow-hidden rounded-xl border border-border">
              <img
                className="h-full w-full object-cover"
                alt="Ilustrasi abstrak akademik"
                src="https://lh3.googleusercontent.com/aida-public/AB6AXuBsE9Ms-ml8GulBui2172QStQ8s0b0zsq26x1922rWJ0DD9I4AwzDjsVjIv6mFRHnOkQehCOqVqV8fDn3eic6rt26A-PfXexHxI_ygtlUnxt9qBYtjemb3SMgwGt7TFOPMsrAjii5QMDm7xdtqjMWU12Lsp-n6umTWKnVxPbFMmAdOlO8Y0uYHVDP7ZTaXAcYg8ICFsmoknJbdjKGiJLFaCNTjNKOuIF8YtxEw1AuDu8v5MGZFgji47KIUcfWoMtco35xcadO_3npQ"
              />
              <div className="absolute inset-0 flex items-end bg-gradient-to-t from-primary/60 to-transparent p-6">
                <span className="text-sm font-medium text-primary-foreground">
                  Panduan Administrasi Akademik
                </span>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="mt-8 w-full border-t border-border bg-secondary">
        <div className="mx-auto flex w-full max-w-7xl flex-col items-center justify-between gap-4 px-6 py-8 md:flex-row">
          <span className="text-sm font-bold text-primary">SIAKAD Portal</span>
          <div className="flex gap-6">
            <a
              href="#"
              className="text-xs font-medium text-muted-foreground transition-all hover:text-primary"
            >
              Privacy Policy
            </a>
            <a
              href="#"
              className="text-xs font-medium text-muted-foreground transition-all hover:text-primary"
            >
              Terms of Service
            </a>
            <a
              href="#"
              className="text-xs font-medium text-muted-foreground transition-all hover:text-primary"
            >
              Help Center
            </a>
          </div>
          <p className="text-xs font-medium text-muted-foreground">
            © 2024 University Academic Information System. All rights reserved.
          </p>
        </div>
      </footer>

      {/* CRUD Drawer */}
      {drawerOpen && (
        <div className="fixed inset-0 z-50">
          <div
            className="absolute inset-0 bg-foreground/40 backdrop-blur-sm"
            onClick={closeDrawer}
          />
          <div className="absolute bottom-0 right-0 top-0 flex w-full max-w-md flex-col bg-background shadow-2xl">
            <div className="flex items-center justify-between border-b border-border bg-primary p-6 text-primary-foreground">
              <h2 className="text-xl font-semibold">
                {editingId ? "Edit Skala Nilai" : "Tambah Skala Nilai"}
              </h2>
              <button
                onClick={closeDrawer}
                className="rounded-full p-1 transition-colors hover:bg-primary-foreground/20"
              >
                <IconX className="size-5" />
              </button>
            </div>
            <div className="flex-grow space-y-8 overflow-y-auto p-6">
              <div className="space-y-4">
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-primary">
                    Huruf Nilai
                  </label>
                  <input
                    type="text"
                    value={letterInput}
                    onChange={(e) => setLetterInput(e.target.value)}
                    placeholder="Contoh: A, B+, C"
                    className="rounded-xl border border-input bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                  <span className="text-[11px] italic text-muted-foreground">
                    Gunakan karakter huruf kapital atau kombinasi simbol (+).
                  </span>
                </div>
                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-primary">
                    Bobot IPK (0.00 - 4.00)
                  </label>
                  <input
                    type="number"
                    step="0.01"
                    value={weightInput}
                    onChange={(e) => setWeightInput(e.target.value)}
                    placeholder="4.00"
                    className="rounded-xl border border-input bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-primary">
                      Skor Minimum
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={minInput}
                      onChange={(e) => setMinInput(e.target.value)}
                      placeholder="85.00"
                      className="rounded-xl border border-input bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                  <div className="flex flex-col gap-2">
                    <label className="text-sm font-semibold text-primary">
                      Skor Maksimum
                    </label>
                    <input
                      type="number"
                      step="0.01"
                      value={maxInput}
                      onChange={(e) => setMaxInput(e.target.value)}
                      placeholder="100.00"
                      className="rounded-xl border border-input bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                    />
                  </div>
                </div>

                {error && (
                  <div className="flex items-start gap-2 rounded-lg border border-destructive/20 bg-destructive/10 p-4 text-sm text-destructive">
                    <IconAlertTriangle className="size-5 shrink-0" />
                    <p>{error}</p>
                  </div>
                )}

                <div className="flex flex-col gap-2">
                  <label className="text-sm font-semibold text-primary">
                    Keterangan / Predikat
                  </label>
                  <textarea
                    rows={3}
                    value={description}
                    onChange={(e) => setDescription(e.target.value)}
                    placeholder="Deskripsikan predikat..."
                    className="rounded-xl border border-input bg-card px-4 py-3 text-sm focus:outline-none focus:ring-2 focus:ring-ring"
                  />
                </div>
              </div>

              <div className="flex items-start gap-4 rounded-xl bg-accent p-6">
                <IconBulb className="size-5 shrink-0 text-accent-foreground" />
                <p className="text-sm leading-tight text-accent-foreground">
                  Pastikan skor maksimum pada skala ini tidak melebihi atau sama
                  dengan skor minimum pada skala di atasnya.
                </p>
              </div>
            </div>
            <div className="flex gap-4 border-t border-border bg-secondary p-6">
              <button
                onClick={handleSave}
                disabled={saving}
                className="flex-grow rounded-xl bg-primary py-3 text-sm font-semibold text-primary-foreground shadow-md transition-all hover:opacity-90 active:scale-95 disabled:opacity-70"
              >
                {saving ? "Menyimpan..." : "Simpan Konfigurasi"}
              </button>
              <button
                onClick={closeDrawer}
                className="rounded-xl border border-border px-6 py-3 text-sm font-semibold transition-all hover:bg-secondary"
              >
                Batal
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
