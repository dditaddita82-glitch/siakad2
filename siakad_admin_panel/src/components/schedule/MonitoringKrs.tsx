import React, { useEffect, useState } from "react";
import { Mail, AlertTriangle, BarChart3, Timer, Filter } from "lucide-react";
import { krsService, type KrsMonitoringData } from "@/lib/services/krs.service";

const STATUS_BADGE: Record<string, string> = {
  BELUM_ISI: "bg-destructive/10 text-destructive",
  PENDING:
    "bg-yellow-100 text-yellow-800 dark:bg-yellow-900/30 dark:text-yellow-400",
  DISETUJUI:
    "bg-green-100 text-green-800 dark:bg-green-900/30 dark:text-green-400",
  DITOLAK: "bg-red-100 text-red-800 dark:bg-red-900/30 dark:text-red-400",
};

const STATUS_LABEL: Record<string, string> = {
  BELUM_ISI: "Belum Isi",
  PENDING: "Menunggu",
  DISETUJUI: "Disetujui",
  DITOLAK: "Ditolak",
};

export const MonitoringKrs: React.FC = () => {
  const [data, setData] = useState<KrsMonitoringData | null>(null);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("SEMUA");

  useEffect(() => {
    krsService
      .getMonitoring()
      .then(setData)
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  const filteredList =
    data?.daftarMahasiswa.filter(
      (m) => filter === "SEMUA" || m.statusKrs === filter,
    ) ?? [];

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-primary">
            Monitoring KRS - Status Pengisian
          </h2>
          <p className="text-sm text-muted-foreground mt-1">
            Pantau mahasiswa yang belum menyelesaikan pengisian KRS
          </p>
        </div>
        <button className="flex items-center gap-2 px-4 py-2 bg-destructive text-destructive-foreground font-semibold text-sm rounded-lg hover:opacity-90 transition-opacity">
          <Mail className="w-4 h-4" /> Kirim Pengingat Massal
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Belum Mengisi
            </p>
            <p className="text-3xl font-bold text-destructive mt-1">
              {loading ? "-" : (data?.summary.belumIsi ?? 0)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              Dari total {data?.summary.totalAktif ?? 0} mahasiswa aktif
            </p>
          </div>
          <div className="w-12 h-12 bg-destructive/10 rounded-full flex items-center justify-center text-destructive">
            <AlertTriangle className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Tingkat Pengisian
            </p>
            <p className="text-3xl font-bold text-primary mt-1">
              {loading ? "-" : `${data?.summary.completionRate ?? 0}%`}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              {data?.summary.sudahIsi ?? 0} sudah mengisi
            </p>
          </div>
          <div className="w-12 h-12 bg-primary/10 rounded-full flex items-center justify-center text-primary">
            <BarChart3 className="w-6 h-6" />
          </div>
        </div>
        <div className="bg-card border border-border p-6 rounded-xl flex items-center justify-between shadow-sm">
          <div>
            <p className="text-xs font-semibold text-muted-foreground uppercase tracking-wider">
              Menunggu Persetujuan
            </p>
            <p className="text-3xl font-bold text-foreground mt-1">
              {loading ? "-" : (data?.summary.pending ?? 0)}
            </p>
            <p className="text-xs text-muted-foreground mt-1">
              KRS dengan status PENDING
            </p>
          </div>
          <div className="w-12 h-12 bg-muted rounded-full flex items-center justify-center text-muted-foreground">
            <Timer className="w-6 h-6" />
          </div>
        </div>
      </div>

      {/* Table */}
      <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-border flex justify-between items-center">
          <h3 className="font-semibold text-foreground">Daftar Mahasiswa</h3>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Filter className="absolute left-2 top-1/2 -translate-y-1/2 text-muted-foreground w-4 h-4" />
              <select
                className="pl-8 pr-4 py-1.5 bg-background border border-border rounded-lg text-xs focus:ring-0 outline-none text-foreground"
                value={filter}
                onChange={(e) => setFilter(e.target.value)}
              >
                <option value="SEMUA">Semua Status</option>
                <option value="BELUM_ISI">Belum Isi</option>
                <option value="PENDING">Menunggu</option>
                <option value="DISETUJUI">Disetujui</option>
                <option value="DITOLAK">Ditolak</option>
              </select>
            </div>
          </div>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full border-collapse">
            <thead className="bg-muted text-muted-foreground">
              <tr>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                  Nama Mahasiswa
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                  NIM
                </th>
                <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                  Email
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider">
                  Angkatan
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider">
                  Status KRS
                </th>
                <th className="px-4 py-3 text-center text-xs font-semibold uppercase tracking-wider">
                  Aksi
                </th>
              </tr>
            </thead>
            <tbody className="divide-y divide-border">
              {loading ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    Memuat data...
                  </td>
                </tr>
              ) : filteredList.length === 0 ? (
                <tr>
                  <td
                    colSpan={6}
                    className="px-4 py-10 text-center text-sm text-muted-foreground"
                  >
                    Tidak ada data.
                  </td>
                </tr>
              ) : (
                filteredList.map((m) => (
                  <tr
                    key={m.nim}
                    className="hover:bg-accent/30 transition-colors"
                  >
                    <td className="px-4 py-4 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full bg-secondary flex items-center justify-center text-secondary-foreground font-bold text-xs shrink-0">
                        {m.namaLengkap.charAt(0).toUpperCase()}
                      </div>
                      <span className="text-sm font-medium text-foreground">
                        {m.namaLengkap}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {m.nim}
                    </td>
                    <td className="px-4 py-4 text-sm text-muted-foreground">
                      {m.email}
                    </td>
                    <td className="px-4 py-4 text-sm text-center text-foreground">
                      {m.angkatan}
                    </td>
                    <td className="px-4 py-4 text-center">
                      <span
                        className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                          STATUS_BADGE[m.statusKrs] ||
                          "bg-muted text-muted-foreground"
                        }`}
                      >
                        {STATUS_LABEL[m.statusKrs] || m.statusKrs}
                      </span>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button className="px-3 py-1 bg-secondary text-primary rounded-lg text-xs font-bold hover:bg-accent transition-colors border border-border">
                        Kirim Pengingat
                      </button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
};
