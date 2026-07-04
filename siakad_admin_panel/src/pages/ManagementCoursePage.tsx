import React, { useState, useEffect, useCallback } from "react";
import {
  IconFileUpload,
  IconPlus,
  IconSearch,
  IconFilter,
  IconDownload,
  IconEdit,
  IconTrash,
  IconChevronLeft,
  IconChevronRight,
  IconCheck,
  IconAlertCircle,
} from "@tabler/icons-react";
import {
  mataKuliahService,
  type MataKuliah,
} from "@/lib/services/mataKuliah.service";

type FormState = {
  kodeMk: string;
  namaMk: string;
  sks: string;
  semesterPaket: string;
  fakultas: string;
};
const emptyForm: FormState = {
  kodeMk: "",
  namaMk: "",
  sks: "",
  semesterPaket: "",
  fakultas: "",
};
const ITEMS_PER_PAGE = 10;

interface ToastMsg {
  id: number;
  type: "success" | "error";
  message: string;
}

export default function ManajemenMataKuliah() {
  const [data, setData] = useState<MataKuliah[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [searchTerm, setSearchTerm] = useState("");
  const [semesterFilter, setSemesterFilter] = useState("Semua");
  const [currentPage, setCurrentPage] = useState(1);
  const [form, setForm] = useState<FormState>(emptyForm);
  const [editingKode, setEditingKode] = useState<string | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  const addToast = (type: "success" | "error", message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      3500,
    );
  };

  const fetchData = useCallback(async () => {
    try {
      setLoading(true);
      const result = await mataKuliahService.getAll();
      setData(result);
      setError(null);
    } catch {
      setError("Gagal memuat data mata kuliah");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const filteredData = data.filter((item) => {
    const matchSearch =
      item.namaMk.toLowerCase().includes(searchTerm.toLowerCase()) ||
      item.kodeMk.toLowerCase().includes(searchTerm.toLowerCase());
    const matchSemester =
      semesterFilter === "Semua" ||
      String(item.semesterPaket) === semesterFilter;
    return matchSearch && matchSemester;
  });

  const totalPages = Math.ceil(filteredData.length / ITEMS_PER_PAGE);
  const paginatedData = filteredData.slice(
    (currentPage - 1) * ITEMS_PER_PAGE,
    currentPage * ITEMS_PER_PAGE,
  );

  const handleEdit = (row: MataKuliah) => {
    setEditingKode(row.kodeMk);
    setForm({
      kodeMk: row.kodeMk,
      namaMk: row.namaMk,
      sks: String(row.sks),
      semesterPaket: String(row.semesterPaket),
      fakultas: row.fakultas || "",
    });
  };

  const handleDelete = async (kodeMk: string) => {
    if (!window.confirm(`Hapus mata kuliah ${kodeMk}?`)) return;
    try {
      await mataKuliahService.remove(kodeMk);
      addToast("success", `Mata kuliah ${kodeMk} berhasil dihapus`);
      fetchData();
    } catch {
      addToast("error", "Gagal menghapus mata kuliah");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.kodeMk || !form.namaMk || !form.sks || !form.semesterPaket) {
      addToast("error", "Harap isi semua field yang wajib");
      return;
    }
    setSubmitting(true);
    try {
      const payload = {
        kodeMk: form.kodeMk,
        namaMk: form.namaMk,
        sks: Number(form.sks),
        semesterPaket: Number(form.semesterPaket),
        ...(form.fakultas ? { fakultas: form.fakultas } : {}),
      };
      if (editingKode) {
        await mataKuliahService.update(editingKode, payload);
        addToast("success", "Mata kuliah berhasil diperbarui");
      } else {
        await mataKuliahService.create(payload);
        addToast("success", "Mata kuliah berhasil ditambahkan");
      }
      setForm(emptyForm);
      setEditingKode(null);
      fetchData();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      addToast(
        "error",
        axiosErr?.response?.data?.message || "Gagal menyimpan mata kuliah",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(emptyForm);
    setEditingKode(null);
  };

  return (
    <div className="bg-background text-foreground font-sans min-h-screen flex flex-col antialiased">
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

      <main className="flex-grow w-full max-w-7xl mx-auto px-6 py-8 flex flex-col gap-6">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
          <div>
            <h1 className="text-3xl font-semibold tracking-tight text-primary">
              Manajemen Mata Kuliah
            </h1>
            <p className="text-muted-foreground text-sm mt-1">
              Kelola katalog akademik, penyesuaian SKS, dan paket semester
              universitas.
            </p>
          </div>
          <div className="flex gap-2">
            <button className="flex items-center gap-1.5 px-4 py-2 bg-card border border-border rounded-md text-sm font-medium text-foreground hover:bg-accent hover:text-accent-foreground transition-colors">
              <IconFileUpload size={16} /> Import Bulk
            </button>
            <button
              onClick={handleReset}
              className="flex items-center gap-1.5 px-4 py-2 bg-primary text-primary-foreground rounded-md text-sm font-medium hover:opacity-90 transition-opacity shadow-sm"
            >
              <IconPlus size={16} /> Tambah MK Baru
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-6">
          {/* Form Section */}
          <aside className="md:col-span-4">
            <div className="bg-card border border-border p-6 rounded-lg shadow-sm">
              <h2 className="text-xl font-semibold text-foreground mb-4">
                {editingKode
                  ? `Edit: ${editingKode}`
                  : "Form Entri Mata Kuliah"}
              </h2>
              <form className="flex flex-col gap-4" onSubmit={handleSubmit}>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-muted-foreground">
                    Kode Mata Kuliah *
                  </label>
                  <input
                    className="w-full bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-md px-3 py-2 text-sm transition-all outline-none disabled:opacity-60"
                    placeholder="Contoh: IF101"
                    value={form.kodeMk}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, kodeMk: e.target.value }))
                    }
                    disabled={!!editingKode}
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-muted-foreground">
                    Nama Mata Kuliah *
                  </label>
                  <input
                    className="w-full bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-md px-3 py-2 text-sm transition-all outline-none"
                    placeholder="Nama lengkap mata kuliah"
                    value={form.namaMk}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, namaMk: e.target.value }))
                    }
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold mb-1 text-muted-foreground">
                    Fakultas
                  </label>
                  <input
                    className="w-full bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-md px-3 py-2 text-sm transition-all outline-none"
                    placeholder="Contoh: Fakultas Ilmu Komputer"
                    value={form.fakultas}
                    onChange={(e) =>
                      setForm((f) => ({ ...f, fakultas: e.target.value }))
                    }
                  />
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold mb-1 text-muted-foreground">
                      SKS *
                    </label>
                    <input
                      className="w-full bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-md px-3 py-2 text-sm transition-all outline-none"
                      max="8"
                      min="1"
                      placeholder="3"
                      type="number"
                      value={form.sks}
                      onChange={(e) =>
                        setForm((f) => ({ ...f, sks: e.target.value }))
                      }
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-semibold mb-1 text-muted-foreground">
                      Semester Paket *
                    </label>
                    <input
                      className="w-full bg-background border border-border focus:border-primary focus:ring-1 focus:ring-primary rounded-md px-3 py-2 text-sm transition-all outline-none"
                      max="14"
                      min="1"
                      placeholder="1"
                      type="number"
                      value={form.semesterPaket}
                      onChange={(e) =>
                        setForm((f) => ({
                          ...f,
                          semesterPaket: e.target.value,
                        }))
                      }
                      required
                    />
                  </div>
                </div>
                <div className="pt-4 border-t border-border mt-2 flex flex-col gap-2">
                  <button
                    className="w-full py-2 bg-primary text-primary-foreground font-medium text-sm rounded-md hover:shadow-md transition-shadow disabled:opacity-60"
                    type="submit"
                    disabled={submitting}
                  >
                    {submitting
                      ? "Menyimpan..."
                      : editingKode
                        ? "Simpan Perubahan"
                        : "Tambah Mata Kuliah"}
                  </button>
                  <button
                    className="w-full py-2 text-primary font-medium text-sm border border-primary rounded-md hover:bg-accent hover:text-accent-foreground transition-colors"
                    type="button"
                    onClick={handleReset}
                  >
                    Reset Form
                  </button>
                </div>
              </form>
            </div>
          </aside>

          {/* Table Section */}
          <div className="md:col-span-8 flex flex-col gap-4">
            <div className="bg-card border border-border p-4 rounded-lg shadow-sm flex flex-wrap items-center justify-between gap-4">
              <div className="flex-grow max-w-md relative">
                <IconSearch
                  size={18}
                  className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                />
                <input
                  className="w-full pl-10 pr-4 py-2 bg-background border border-border rounded-full text-sm focus:outline-none focus:ring-2 focus:ring-primary transition-all"
                  placeholder="Cari Kode atau Nama MK..."
                  value={searchTerm}
                  onChange={(e) => {
                    setSearchTerm(e.target.value);
                    setCurrentPage(1);
                  }}
                />
              </div>
              <div className="flex items-center gap-2">
                <div className="flex items-center gap-1.5 px-3 py-1.5 bg-background rounded-md border border-border">
                  <IconFilter size={16} className="text-muted-foreground" />
                  <span className="text-xs text-muted-foreground font-medium">
                    Semester:
                  </span>
                  <select
                    className="bg-transparent border-none text-xs font-bold focus:ring-0 cursor-pointer text-foreground outline-none"
                    value={semesterFilter}
                    onChange={(e) => {
                      setSemesterFilter(e.target.value);
                      setCurrentPage(1);
                    }}
                  >
                    <option value="Semua">Semua</option>
                    {[1, 2, 3, 4, 5, 6, 7, 8].map((s) => (
                      <option key={s} value={String(s)}>
                        Semester {s}
                      </option>
                    ))}
                  </select>
                </div>
                <button className="p-2 hover:bg-accent text-muted-foreground hover:text-accent-foreground rounded-md transition-colors border border-border">
                  <IconDownload size={18} />
                </button>
              </div>
            </div>

            <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm flex-grow flex flex-col justify-between">
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="bg-muted text-muted-foreground border-b border-border text-xs font-semibold uppercase tracking-wider">
                      <th className="px-6 py-3">Kode MK</th>
                      <th className="px-6 py-3">Nama Mata Kuliah</th>
                      <th className="px-6 py-3 text-right">SKS</th>
                      <th className="px-6 py-3 text-center">Semester</th>
                      <th className="px-6 py-3 text-center">Aksi</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-border text-sm">
                    {loading ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-10 text-center text-muted-foreground"
                        >
                          Memuat data...
                        </td>
                      </tr>
                    ) : error ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-10 text-center text-destructive"
                        >
                          {error}
                        </td>
                      </tr>
                    ) : paginatedData.length === 0 ? (
                      <tr>
                        <td
                          colSpan={5}
                          className="px-6 py-10 text-center text-muted-foreground"
                        >
                          Tidak ada mata kuliah ditemukan.
                        </td>
                      </tr>
                    ) : (
                      paginatedData.map((row) => (
                        <tr
                          key={row.kodeMk}
                          className="hover:bg-accent/40 transition-colors text-foreground"
                        >
                          <td className="px-6 py-4 font-bold text-primary">
                            {row.kodeMk}
                          </td>
                          <td className="px-6 py-4">
                            <div className="flex flex-col">
                              <span className="font-semibold">
                                {row.namaMk}
                              </span>
                              {row.fakultas && (
                                <span className="text-xs text-muted-foreground">
                                  {row.fakultas}
                                </span>
                              )}
                            </div>
                          </td>
                          <td className="px-6 py-4 text-right font-medium">
                            {row.sks}
                          </td>
                          <td className="px-6 py-4 text-center">
                            <span className="px-2.5 py-0.5 text-xs font-medium rounded border bg-secondary text-secondary-foreground border-border">
                              Semester {row.semesterPaket}
                            </span>
                          </td>
                          <td className="px-6 py-4 text-center">
                            <div className="flex justify-center gap-1">
                              <button
                                onClick={() => handleEdit(row)}
                                className="p-1.5 text-muted-foreground hover:text-primary hover:bg-background rounded transition-all"
                              >
                                <IconEdit size={16} />
                              </button>
                              <button
                                onClick={() => handleDelete(row.kodeMk)}
                                className="p-1.5 text-muted-foreground hover:text-destructive hover:bg-destructive/10 rounded transition-all"
                              >
                                <IconTrash size={16} />
                              </button>
                            </div>
                          </td>
                        </tr>
                      ))
                    )}
                  </tbody>
                </table>
              </div>
              <div className="px-6 py-4 bg-muted/50 border-t border-border flex items-center justify-between">
                <span className="text-xs text-muted-foreground">
                  Menampilkan{" "}
                  {filteredData.length === 0
                    ? 0
                    : (currentPage - 1) * ITEMS_PER_PAGE + 1}
                  -{Math.min(currentPage * ITEMS_PER_PAGE, filteredData.length)}{" "}
                  dari {filteredData.length} Mata Kuliah
                </span>
                <div className="flex gap-1">
                  <button
                    className="p-1 border border-border rounded bg-card hover:bg-accent text-muted-foreground disabled:opacity-50"
                    disabled={currentPage === 1}
                    onClick={() => setCurrentPage((p) => p - 1)}
                  >
                    <IconChevronLeft size={16} />
                  </button>
                  {Array.from(
                    { length: Math.min(totalPages, 5) },
                    (_, i) => i + 1,
                  ).map((p) => (
                    <button
                      key={p}
                      onClick={() => setCurrentPage(p)}
                      className={`px-3 py-1 text-xs font-medium rounded ${
                        currentPage === p
                          ? "bg-primary text-primary-foreground font-bold"
                          : "hover:bg-accent text-foreground"
                      }`}
                    >
                      {p}
                    </button>
                  ))}
                  <button
                    className="p-1 border border-border rounded bg-card hover:bg-accent text-muted-foreground disabled:opacity-50"
                    disabled={currentPage >= totalPages}
                    onClick={() => setCurrentPage((p) => p + 1)}
                  >
                    <IconChevronRight size={16} />
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
