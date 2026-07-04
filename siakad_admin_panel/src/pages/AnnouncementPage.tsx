"use client";
import React, { useState, useEffect, useRef } from "react";
import {
  IconChevronRight,
  IconBell,
  IconCloudUpload,
  IconFileText,
  IconX,
  IconUsers,
  IconSend,
  IconCheck,
  IconAlertCircle,
  IconTrash,
} from "@tabler/icons-react";
import {
  pengumumanService,
  type Pengumuman,
  type TargetAudien,
} from "@/lib/services/pengumuman.service";

export default function BroadcastPengumuman() {
  const [judul, setJudul] = useState("");
  const [konten, setKonten] = useState("");
  const [targetAudien, setTargetAudien] = useState<TargetAudien>("SEMUA");
  const [targetAngkatan, setTargetAngkatan] = useState<number[]>([]);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [pengumumanList, setPengumumanList] = useState<Pengumuman[]>([]);
  const [loadingList, setLoadingList] = useState(true);
  const [toasts, setToasts] = useState<
    { id: number; type: "success" | "error"; message: string }[]
  >([]);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const addToast = (type: "success" | "error", message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      3500,
    );
  };

  const fetchList = async () => {
    try {
      setLoadingList(true);
      const data = await pengumumanService.getAll();
      setPengumumanList(data);
    } catch {
      // silent
    } finally {
      setLoadingList(false);
    }
  };

  useEffect(() => {
    fetchList();
  }, []);

  const isAngkatanDisabled =
    targetAudien !== "MAHASISWA" && targetAudien !== "SEMUA";

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files?.[0]) setSelectedFile(e.target.files[0]);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    if (e.dataTransfer.files?.[0]) setSelectedFile(e.dataTransfer.files[0]);
  };

  const handleSend = async () => {
    if (!judul.trim()) {
      addToast("error", "Judul pengumuman wajib diisi");
      return;
    }
    if (!konten.trim()) {
      addToast("error", "Konten pengumuman wajib diisi");
      return;
    }

    setSubmitting(true);
    try {
      const formData = new FormData();
      formData.append("judul", judul);
      formData.append("konten", konten);
      formData.append("targetAudien", targetAudien);
      if (targetAngkatan.length > 0 && targetAudien === "MAHASISWA") {
        formData.append("targetAngkatan", String(targetAngkatan[0]));
      }
      if (selectedFile) formData.append("file", selectedFile);

      await pengumumanService.create(formData);
      addToast("success", "Pengumuman berhasil disiarkan!");
      setJudul("");
      setKonten("");
      setSelectedFile(null);
      setTargetAngkatan([]);
      fetchList();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      addToast(
        "error",
        axiosErr?.response?.data?.message || "Gagal menyiarkan pengumuman",
      );
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Hapus pengumuman ini?")) return;
    try {
      await pengumumanService.remove(id);
      addToast("success", "Pengumuman berhasil dihapus");
      fetchList();
    } catch {
      addToast("error", "Gagal menghapus pengumuman");
    }
  };

  return (
    <div className="bg-background text-foreground font-sans min-h-screen flex flex-col antialiased">
      {/* Toast */}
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

      <main className="max-w-7xl w-full mx-auto px-10 py-8 flex-grow">
        {/* Breadcrumb */}
        <div className="mb-6">
          <nav className="flex items-center gap-1 text-muted-foreground text-xs font-semibold mb-1">
            <span>Utilities</span>
            <IconChevronRight size={14} />
            <span className="text-primary font-bold">Broadcast Pengumuman</span>
          </nav>
          <h1 className="text-3xl font-semibold tracking-tight text-primary">
            Buat Pengumuman Baru
          </h1>
          <p className="text-muted-foreground text-sm mt-0.5">
            Kirim informasi penting ke seluruh civitas akademika dengan
            segmentasi yang tepat.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
          {/* Left Column */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-card rounded-lg border border-border p-6 shadow-sm space-y-6">
              {/* Judul */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Judul Pengumuman
                </label>
                <input
                  className="w-full bg-background border border-border rounded-md px-4 py-2 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all"
                  placeholder="Contoh: Pemberitahuan Jadwal Pengisian KRS Semester Genap"
                  type="text"
                  value={judul}
                  onChange={(e) => setJudul(e.target.value)}
                />
              </div>

              {/* Rich Text — plain textarea fallback (react-quill needs npm install) */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Konten Pengumuman
                </label>
                <textarea
                  className="w-full bg-background border border-border rounded-md px-4 py-3 text-sm focus:ring-2 focus:ring-primary focus:border-primary outline-none transition-all resize-y"
                  placeholder="Tulis isi pengumuman di sini..."
                  rows={10}
                  value={konten}
                  onChange={(e) => setKonten(e.target.value)}
                />
                <p className="text-xs text-muted-foreground mt-1">
                  Tip: Install <code>react-quill</code> untuk editor rich text
                  (npm install react-quill).
                </p>
              </div>

              {/* File Upload */}
              <div>
                <label className="block text-sm font-semibold text-foreground mb-2">
                  Lampiran Berkas (Opsional)
                </label>
                <div
                  className="border-2 border-dashed border-border rounded-lg p-8 flex flex-col items-center justify-center bg-muted/30 hover:bg-accent/40 transition-colors cursor-pointer group"
                  onDragOver={(e) => e.preventDefault()}
                  onDrop={handleDrop}
                  onClick={() => fileInputRef.current?.click()}
                >
                  <input
                    ref={fileInputRef}
                    type="file"
                    className="hidden"
                    accept=".pdf,.docx,.jpg,.jpeg,.png"
                    onChange={handleFileChange}
                  />
                  <IconCloudUpload
                    size={48}
                    className="text-muted-foreground mb-2 group-hover:text-primary transition-colors"
                  />
                  <p className="text-sm font-semibold text-foreground">
                    Klik atau seret berkas ke sini untuk mengunggah
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    Maksimal 10MB per berkas (PDF, DOCX, JPG, PNG)
                  </p>
                </div>
                {selectedFile && (
                  <div className="mt-4">
                    <div className="flex items-center justify-between p-3 bg-muted/60 rounded-md border border-border">
                      <div className="flex items-center gap-2">
                        <IconFileText size={18} className="text-primary" />
                        <span className="text-sm font-medium text-foreground">
                          {selectedFile.name}
                        </span>
                        <span className="text-muted-foreground text-xs">
                          ({(selectedFile.size / 1024 / 1024).toFixed(2)} MB)
                        </span>
                      </div>
                      <button
                        onClick={() => setSelectedFile(null)}
                        className="text-destructive hover:bg-destructive/10 p-1 rounded-full transition-colors"
                      >
                        <IconX size={16} />
                      </button>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Existing Announcements List */}
            <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
              <h2 className="text-lg font-semibold text-foreground mb-4">
                Pengumuman Sebelumnya
              </h2>
              {loadingList ? (
                <p className="text-sm text-muted-foreground">Memuat...</p>
              ) : pengumumanList.length === 0 ? (
                <p className="text-sm text-muted-foreground">
                  Belum ada pengumuman.
                </p>
              ) : (
                <div className="space-y-3">
                  {pengumumanList.slice(0, 5).map((p) => (
                    <div
                      key={p.id}
                      className="flex items-start justify-between gap-4 p-3 rounded-md border border-border hover:bg-accent/30 transition-colors"
                    >
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm text-foreground truncate">
                          {p.judul}
                        </p>
                        <p className="text-xs text-muted-foreground mt-0.5">
                          {p.author?.namaLengkap} ·{" "}
                          {new Date(p.createdAt).toLocaleDateString("id-ID")} ·{" "}
                          <span className="uppercase font-medium">
                            {p.targetAudien}
                          </span>
                        </p>
                      </div>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-destructive hover:bg-destructive/10 p-1 rounded-full transition-colors shrink-0"
                      >
                        <IconTrash size={16} />
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>

          {/* Right Column */}
          <div className="lg:col-span-4 space-y-6">
            {/* Segmentasi */}
            <div className="bg-card rounded-lg border border-border p-6 shadow-sm">
              <div className="flex items-center gap-2 mb-6">
                <IconUsers size={22} className="text-primary" />
                <h2 className="text-lg font-semibold text-foreground">
                  Segmentasi Audien
                </h2>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Kategori Penerima
                  </label>
                  <select
                    className="w-full bg-background border border-border rounded-md px-3 py-2 text-sm focus:ring-primary focus:border-primary outline-none text-foreground"
                    value={targetAudien}
                    onChange={(e) =>
                      setTargetAudien(e.target.value as TargetAudien)
                    }
                  >
                    <option value="SEMUA">Seluruh Civitas Akademika</option>
                    <option value="DOSEN">Hanya Dosen</option>
                    <option value="MAHASISWA">Hanya Mahasiswa</option>
                  </select>
                </div>

                <div
                  className="transition-opacity duration-300"
                  style={{
                    opacity: isAngkatanDisabled ? 0.4 : 1,
                    pointerEvents: isAngkatanDisabled ? "none" : "auto",
                  }}
                >
                  <label className="block text-xs font-semibold text-muted-foreground mb-1">
                    Filter Angkatan (Khusus Mahasiswa)
                  </label>
                  <div className="grid grid-cols-2 gap-2">
                    {["Semua", "2024", "2023", "2022"].map((year) => (
                      <label
                        key={year}
                        className="flex items-center gap-2 p-2.5 border border-border rounded-md hover:bg-accent cursor-pointer transition-colors text-sm"
                      >
                        <input
                          type="checkbox"
                          className="rounded border-border text-primary focus:ring-primary"
                          disabled={isAngkatanDisabled}
                          checked={
                            year === "Semua"
                              ? targetAngkatan.length === 0
                              : targetAngkatan.includes(Number(year))
                          }
                          onChange={(e) => {
                            if (year === "Semua") {
                              setTargetAngkatan([]);
                              return;
                            }
                            const yr = Number(year);
                            setTargetAngkatan((prev) =>
                              e.target.checked
                                ? [...prev, yr]
                                : prev.filter((y) => y !== yr),
                            );
                          }}
                        />
                        <span className="text-foreground">{year}</span>
                      </label>
                    ))}
                  </div>
                </div>
              </div>
            </div>

            {/* Live Preview */}
            <div className="bg-muted/40 rounded-lg border border-border overflow-hidden shadow-sm">
              <div className="bg-border/60 p-3 flex items-center justify-between">
                <span className="text-xs font-semibold text-foreground">
                  Preview di Dashboard
                </span>
                <div className="flex gap-1">
                  <div className="w-2.5 h-2.5 rounded-full bg-destructive opacity-60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-secondary opacity-60" />
                  <div className="w-2.5 h-2.5 rounded-full bg-emerald-500 opacity-60" />
                </div>
              </div>
              <div className="p-6 space-y-4">
                <div className="bg-card rounded-md p-4 border border-border shadow-sm">
                  <div className="flex items-center gap-1.5 mb-2">
                    <div className="bg-primary/20 text-primary p-1 rounded">
                      <IconBell size={14} />
                    </div>
                    <span className="text-[10px] font-bold tracking-wider text-primary uppercase">
                      PENGUMUMAN BARU
                    </span>
                  </div>
                  <h3
                    className={`text-base font-semibold text-foreground mb-2 ${
                      !judul && "opacity-40"
                    }`}
                  >
                    {judul || "Judul Pengumuman Akan Muncul Di Sini..."}
                  </h3>
                  <div className="h-3.5 bg-muted rounded w-full mb-1.5" />
                  <div className="h-3.5 bg-muted rounded w-5/6" />
                  <div className="mt-4 pt-3 border-t border-border flex justify-between items-center text-[11px]">
                    <span className="text-muted-foreground">
                      Oleh: Admin SIAKAD
                    </span>
                    <span className="text-primary font-bold">
                      Baca Selengkapnya
                    </span>
                  </div>
                </div>
                <p className="text-center text-muted-foreground text-xs italic">
                  Ini adalah tampilan bagaimana pengumuman akan dilihat oleh
                  target audien.
                </p>
              </div>
            </div>

            {/* Action Button */}
            <div className="flex flex-col gap-2">
              <button
                onClick={handleSend}
                disabled={submitting}
                className="w-full bg-primary text-primary-foreground py-3.5 rounded-md font-semibold text-base hover:opacity-95 active:scale-[0.99] transition-all shadow-md flex items-center justify-center gap-2 disabled:opacity-60"
              >
                <IconSend size={20} />
                {submitting ? "Menyiarkan..." : "Siarkan Sekarang"}
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
