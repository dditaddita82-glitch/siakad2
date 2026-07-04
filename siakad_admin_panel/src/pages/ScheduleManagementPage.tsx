import { useState, useEffect, useCallback } from "react";
import {
  IconBell,
  IconHelp,
  IconSettings,
  IconSchool,
  IconLayoutDashboard,
  IconCreditCard,
  IconClipboardCheck,
  IconLogout,
  IconHistory,
  IconDeviceFloppy,
  IconCalendarEvent,
  IconDoorEnter,
  IconAlertTriangle,
  IconEye,
  IconCircleCheck,
  IconEdit,
  IconRefresh,
  IconCheck,
  IconAlertCircle,
} from "@tabler/icons-react";
import {
  jadwalService,
  type JadwalKuliah,
  type DosenItem,
} from "@/lib/services/jadwal.service";
import {
  mataKuliahService,
  type MataKuliah,
} from "@/lib/services/mataKuliah.service";

const HARI_OPTIONS = ["Senin", "Selasa", "Rabu", "Kamis", "Jumat"] as const;
type HariType = (typeof HARI_OPTIONS)[number];

const toISOTime = (timeStr: string): string => `2000-01-01T${timeStr}:00.000Z`;

const formatTime = (isoString: string): string => {
  try {
    return new Date(isoString).toISOString().substring(11, 16);
  } catch {
    return isoString;
  }
};

interface ToastMsg {
  id: number;
  type: "success" | "error";
  message: string;
}

export default function ClassSchedulingAdmin() {
  const [selectedDay, setSelectedDay] = useState<HariType>("Selasa");
  const [checkingConflict, setCheckingConflict] = useState(false);
  const [conflictStatus, setConflictStatus] = useState<
    "idle" | "success" | "error" | "none"
  >("none");
  const [conflictDetail, setConflictDetail] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [toasts, setToasts] = useState<ToastMsg[]>([]);

  // Form state
  const [kodeMk, setKodeMk] = useState("");
  const [nidnDosen, setNidnDosen] = useState("");
  const [ruangan, setRuangan] = useState("");
  const [kuota, setKuota] = useState("");
  const [jamMulai, setJamMulai] = useState("08:00");
  const [jamSelesai, setJamSelesai] = useState("10:00");
  const [tahunAkademik, setTahunAkademik] = useState("2025/2026");
  const [semesterTipe, setSemesterTipe] = useState<"GANJIL" | "GENAP">(
    "GANJIL",
  );

  // Data state
  const [mataKuliahList, setMataKuliahList] = useState<MataKuliah[]>([]);
  const [dosenList, setDosenList] = useState<DosenItem[]>([]);
  const [recentJadwal, setRecentJadwal] = useState<JadwalKuliah[]>([]);

  const addToast = (type: "success" | "error", message: string) => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, type, message }]);
    setTimeout(
      () => setToasts((prev) => prev.filter((t) => t.id !== id)),
      3500,
    );
  };

  const fetchInitialData = useCallback(async () => {
    try {
      const [mk, dosen, jadwal] = await Promise.all([
        mataKuliahService.getAll(),
        jadwalService.getDosen(),
        jadwalService.getAll({ tahunAkademik, semesterTipe }),
      ]);
      setMataKuliahList(mk);
      setDosenList(dosen);
      setRecentJadwal(jadwal.slice(0, 5));
    } catch {
      addToast("error", "Gagal memuat data awal");
    }
  }, [tahunAkademik, semesterTipe]);

  useEffect(() => {
    fetchInitialData();
  }, [fetchInitialData]);

  const handleCheckConflict = async () => {
    if (!nidnDosen || !ruangan || !jamMulai || !jamSelesai) {
      addToast("error", "Isi dosen, ruangan, dan jam terlebih dahulu");
      return;
    }
    setCheckingConflict(true);
    try {
      const result = await jadwalService.checkConflict({
        hari: selectedDay,
        jamMulai: toISOTime(jamMulai),
        jamSelesai: toISOTime(jamSelesai),
        ruangan,
        nidnDosen,
      });
      setConflictDetail(result.detail);
      setConflictStatus(result.ada_konflik ? "error" : "success");
    } catch {
      setConflictStatus("error");
      setConflictDetail(["Gagal memeriksa konflik"]);
    } finally {
      setCheckingConflict(false);
    }
  };

  const handleSave = async () => {
    if (
      !kodeMk ||
      !nidnDosen ||
      !ruangan ||
      !kuota ||
      !jamMulai ||
      !jamSelesai
    ) {
      addToast("error", "Harap lengkapi semua field yang wajib");
      return;
    }
    setSubmitting(true);
    try {
      await jadwalService.create({
        kodeMk,
        nidnDosen,
        tahunAkademik,
        semesterTipe,
        hari: selectedDay,
        jamMulai: toISOTime(jamMulai),
        jamSelesai: toISOTime(jamSelesai),
        ruangan,
        kuota: Number(kuota),
      });
      addToast("success", "Jadwal berhasil disimpan!");
      setKodeMk("");
      setNidnDosen("");
      setRuangan("");
      setKuota("");
      setJamMulai("08:00");
      setJamSelesai("10:00");
      setConflictStatus("none");
      fetchInitialData();
    } catch (err: unknown) {
      const axiosErr = err as { response?: { data?: { message?: string } } };
      addToast(
        "error",
        axiosErr?.response?.data?.message || "Gagal menyimpan jadwal",
      );
    } finally {
      setSubmitting(false);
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

      {/* Header */}
      <header className="w-full h-16 sticky top-0 z-40 bg-card border-b border-border shadow-none">
        <div className="flex justify-between items-center px-6 w-full max-w-7xl mx-auto h-full">
          <div className="flex items-center gap-4">
            <span className="text-xl font-bold text-primary tracking-tight">
              SIAKAD Admin
            </span>
          </div>
          <div className="flex items-center gap-4">
            <div className="flex items-center gap-1">
              <button className="text-muted-foreground cursor-pointer transition-colors hover:bg-muted p-2 rounded-full">
                <IconBell size={20} />
              </button>
              <button className="text-muted-foreground cursor-pointer transition-colors hover:bg-muted p-2 rounded-full">
                <IconHelp size={20} />
              </button>
              <button className="text-muted-foreground cursor-pointer transition-colors hover:bg-muted p-2 rounded-full">
                <IconSettings size={20} />
              </button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex flex-1 relative">
        {/* Sidebar */}
        <aside className="w-64 h-[calc(100vh-4rem)] sticky top-16 left-0 z-30 bg-muted/30 border-r border-border hidden lg:flex flex-col py-4 px-3 gap-1">
          <div className="px-4 py-4 mb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-primary rounded-xl flex items-center justify-center text-primary-foreground">
                <IconSchool size={22} />
              </div>
              <div>
                <div className="text-sm font-bold text-primary leading-tight">
                  SIAKAD University
                </div>
                <div className="text-xs text-muted-foreground mt-0.5">
                  Admin Portal v2.0
                </div>
              </div>
            </div>
          </div>
          <nav className="flex-1 space-y-1">
            <a
              className="flex items-center gap-3 px-4 py-2.5 text-muted-foreground hover:bg-muted hover:text-foreground rounded-md transition-all text-sm font-medium"
              href="#"
            >
              <IconLayoutDashboard size={18} />
              <span>Dashboard</span>
            </a>
            <a
              className="flex items-center gap-3 px-4 py-2.5 bg-primary/10 text-primary font-bold rounded-md transition-all text-sm"
              href="#"
            >
              <IconSchool size={18} />
              <span>Academic Management</span>
            </a>
            <a
              className="flex items-center gap-3 px-4 py-2.5 text-muted-foreground hover:bg-muted hover:text-foreground rounded-md transition-all text-sm font-medium"
              href="#"
            >
              <IconCreditCard size={18} />
              <span>Financial Monitoring</span>
            </a>
            <a
              className="flex items-center gap-3 px-4 py-2.5 text-muted-foreground hover:bg-muted hover:text-foreground rounded-md transition-all text-sm font-medium"
              href="#"
            >
              <IconClipboardCheck size={18} />
              <span>Content Management</span>
            </a>
          </nav>
          <div className="mt-auto border-t border-border pt-4">
            <a
              className="flex items-center gap-3 px-4 py-2.5 text-muted-foreground hover:bg-destructive/10 hover:text-destructive rounded-md transition-all text-sm font-medium"
              href="#"
            >
              <IconLogout size={18} />
              <span>Logout</span>
            </a>
          </div>
        </aside>

        {/* Main Content */}
        <main className="flex-1 p-6 max-w-7xl mx-auto w-full">
          <div className="mb-6 flex flex-col sm:flex-row justify-between items-start sm:items-end gap-4">
            <div>
              <h1 className="text-2xl font-bold text-primary tracking-tight">
                Pembuatan Jadwal Kuliah
              </h1>
              <p className="text-sm text-muted-foreground mt-1">
                Tambahkan jadwal kuliah baru, atur dosen, dan kelola ruang
                kelas.
              </p>
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button className="flex items-center justify-center gap-2 px-4 py-2.5 border border-primary text-primary text-sm font-medium rounded-md hover:bg-primary/5 transition-colors flex-1 sm:flex-initial">
                <IconHistory size={16} /> Riwayat
              </button>
              <button
                onClick={handleSave}
                disabled={submitting}
                className="flex items-center justify-center gap-2 px-4 py-2.5 bg-primary text-primary-foreground text-sm font-medium rounded-md hover:opacity-90 transition-opacity shadow-sm flex-1 sm:flex-initial disabled:opacity-60"
              >
                <IconDeviceFloppy size={16} />
                {submitting ? "Menyimpan..." : "Simpan Jadwal"}
              </button>
            </div>
          </div>

          <div className="grid grid-cols-12 gap-6">
            {/* Form */}
            <div className="col-span-12 lg:col-span-8 space-y-6">
              <div className="bg-card border border-border rounded-lg p-6 shadow-sm">
                <div className="flex items-center gap-2 mb-6 border-b border-border pb-3">
                  <IconCalendarEvent size={20} className="text-primary" />
                  <h2 className="text-lg font-semibold text-foreground">
                    Detail Jadwal
                  </h2>
                </div>

                <form
                  className="grid grid-cols-1 md:grid-cols-2 gap-6"
                  onSubmit={(e) => e.preventDefault()}
                >
                  {/* Mata Kuliah */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Mata Kuliah *
                    </label>
                    <select
                      className="w-full bg-background border border-border rounded-md p-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      value={kodeMk}
                      onChange={(e) => setKodeMk(e.target.value)}
                    >
                      <option value="">Pilih Mata Kuliah</option>
                      {mataKuliahList.map((mk) => (
                        <option key={mk.kodeMk} value={mk.kodeMk}>
                          {mk.namaMk} ({mk.kodeMk}) - {mk.sks} SKS
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Dosen */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Dosen *
                    </label>
                    <select
                      className="w-full bg-background border border-border rounded-md p-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      value={nidnDosen}
                      onChange={(e) => setNidnDosen(e.target.value)}
                    >
                      <option value="">Pilih Dosen</option>
                      {dosenList.map((d) => (
                        <option key={d.nidn} value={d.nidn}>
                          {d.user.namaLengkap} ({d.nidn})
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Tahun Akademik */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Tahun Akademik *
                    </label>
                    <input
                      className="w-full bg-background border border-border rounded-md p-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      placeholder="Contoh: 2025/2026"
                      value={tahunAkademik}
                      onChange={(e) => setTahunAkademik(e.target.value)}
                    />
                  </div>

                  {/* Semester Tipe */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Tipe Semester *
                    </label>
                    <select
                      className="w-full bg-background border border-border rounded-md p-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      value={semesterTipe}
                      onChange={(e) =>
                        setSemesterTipe(e.target.value as "GANJIL" | "GENAP")
                      }
                    >
                      <option value="GANJIL">Ganjil</option>
                      <option value="GENAP">Genap</option>
                    </select>
                  </div>

                  {/* Ruangan */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Ruangan *
                    </label>
                    <div className="relative">
                      <input
                        className="w-full bg-background border border-border rounded-md p-2.5 pr-10 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        placeholder="Contoh: Lab 204, Aula B"
                        value={ruangan}
                        onChange={(e) => setRuangan(e.target.value)}
                      />
                      <IconDoorEnter
                        size={18}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                      />
                    </div>
                  </div>

                  {/* Kuota */}
                  <div className="space-y-1.5">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Kuota *
                    </label>
                    <input
                      className="w-full bg-background border border-border rounded-md p-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                      placeholder="40"
                      type="number"
                      min="1"
                      value={kuota}
                      onChange={(e) => setKuota(e.target.value)}
                    />
                  </div>

                  {/* Day Picker */}
                  <div className="space-y-1.5 md:col-span-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Hari *
                    </label>
                    <div className="flex gap-1">
                      {HARI_OPTIONS.map((day) => (
                        <button
                          key={day}
                          type="button"
                          onClick={() => setSelectedDay(day)}
                          className={`flex-1 py-2.5 border text-xs font-medium rounded-md transition-colors ${
                            selectedDay === day
                              ? "border-primary bg-primary text-primary-foreground font-bold"
                              : "border-border text-muted-foreground hover:border-primary hover:text-foreground"
                          }`}
                        >
                          {day.substring(0, 3)}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Time */}
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Jam Mulai
                      </label>
                      <input
                        className="w-full bg-background border border-border rounded-md p-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        type="time"
                        value={jamMulai}
                        onChange={(e) => setJamMulai(e.target.value)}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Jam Selesai
                      </label>
                      <input
                        className="w-full bg-background border border-border rounded-md p-2.5 text-sm focus:border-primary focus:ring-1 focus:ring-primary outline-none transition-all"
                        type="time"
                        value={jamSelesai}
                        onChange={(e) => setJamSelesai(e.target.value)}
                      />
                    </div>
                  </div>

                  {/* Actions */}
                  <div className="md:col-span-2 pt-4 flex flex-col sm:flex-row justify-between gap-3">
                    <button
                      onClick={handleCheckConflict}
                      disabled={checkingConflict}
                      className="flex items-center justify-center gap-2 px-5 py-2.5 bg-secondary text-secondary-foreground font-semibold text-xs rounded-md hover:bg-muted transition-all border border-border disabled:opacity-50"
                      type="button"
                    >
                      {checkingConflict ? (
                        <IconRefresh size={16} className="animate-spin" />
                      ) : (
                        <IconAlertTriangle size={16} />
                      )}
                      {checkingConflict ? "Memeriksa..." : "Cek Konflik"}
                    </button>
                    <button
                      className="flex items-center justify-center gap-2 px-5 py-2.5 border border-border text-foreground font-semibold text-xs rounded-md hover:bg-muted transition-all"
                      type="button"
                    >
                      <IconEye size={16} /> Pratinjau Jadwal
                    </button>
                  </div>
                </form>
              </div>
            </div>

            {/* Sidebar */}
            <div className="col-span-12 lg:col-span-4 space-y-6">
              {/* Conflict Status */}
              <div className="bg-card border border-border rounded-lg p-5 space-y-4 shadow-sm">
                <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                  Status Validasi
                </h4>
                {conflictStatus === "none" ? (
                  <div className="flex items-start gap-3 p-4 bg-muted/40 text-muted-foreground rounded-lg border border-border">
                    <IconAlertTriangle size={20} className="shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold">
                        Belum Diperiksa
                      </div>
                      <p className="text-xs mt-0.5">
                        Klik "Cek Konflik" untuk memeriksa.
                      </p>
                    </div>
                  </div>
                ) : conflictStatus === "success" ? (
                  <div className="flex items-start gap-3 p-4 bg-emerald-500/5 text-emerald-600 rounded-lg border border-emerald-500/15">
                    <IconCircleCheck size={20} className="shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold">
                        Tidak Ada Konflik
                      </div>
                      <p className="text-xs text-muted-foreground mt-0.5">
                        Ruangan dan Dosen tersedia.
                      </p>
                    </div>
                  </div>
                ) : (
                  <div className="flex items-start gap-3 p-4 bg-destructive/5 text-destructive rounded-lg border border-destructive/15">
                    <IconAlertTriangle size={20} className="shrink-0 mt-0.5" />
                    <div>
                      <div className="text-sm font-semibold">
                        Konflik Ditemukan!
                      </div>
                      {conflictDetail.map((d, i) => (
                        <p
                          key={i}
                          className="text-xs text-muted-foreground mt-0.5 leading-relaxed"
                        >
                          {d}
                        </p>
                      ))}
                    </div>
                  </div>
                )}
              </div>

              {/* Recent Schedules */}
              <div className="bg-card border border-border rounded-lg overflow-hidden shadow-sm">
                <div className="p-3.5 bg-muted/40 border-b border-border">
                  <h4 className="text-xs font-bold text-muted-foreground uppercase tracking-wider">
                    Baru Ditambahkan
                  </h4>
                </div>
                <div className="divide-y divide-border text-xs">
                  {recentJadwal.length === 0 ? (
                    <div className="p-4 text-muted-foreground text-center">
                      Belum ada jadwal
                    </div>
                  ) : (
                    recentJadwal.map((j) => (
                      <div
                        key={j.id}
                        className="p-3.5 hover:bg-muted/40 transition-colors flex justify-between items-center gap-4"
                      >
                        <div>
                          <p className="font-semibold text-foreground">
                            {j.mataKuliah?.namaMk || j.kodeMk}
                          </p>
                          <p className="text-muted-foreground mt-0.5">
                            {j.hari}, {formatTime(j.jamMulai)} - {j.ruangan}
                          </p>
                        </div>
                        <button className="text-primary hover:bg-primary/5 p-1.5 rounded transition-colors">
                          <IconEdit size={16} />
                        </button>
                      </div>
                    ))
                  )}
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
