import React from "react";
import { Edit, Trash2, ChevronLeft, ChevronRight } from "lucide-react";
import { type JadwalKuliah } from "@/lib/services/jadwal.service";

interface ScheduleTableProps {
  schedules: JadwalKuliah[];
  loading: boolean;
  onDelete?: (id: number) => void;
}

const formatTime = (isoString: string): string => {
  try {
    return new Date(isoString).toISOString().substring(11, 16);
  } catch {
    return isoString;
  }
};

export const ScheduleTable: React.FC<ScheduleTableProps> = ({
  schedules,
  loading,
  onDelete,
}) => {
  return (
    <div className="bg-card border border-border rounded-xl overflow-hidden shadow-sm">
      <div className="overflow-x-auto">
        <table className="w-full border-collapse">
          <thead>
            <tr className="bg-muted text-muted-foreground border-b border-border">
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                Mata Kuliah
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                Dosen
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                Waktu
              </th>
              <th className="px-4 py-3 text-left text-xs font-semibold uppercase tracking-wider">
                Ruangan
              </th>
              <th className="px-4 py-3 text-right text-xs font-semibold uppercase tracking-wider">
                Kuota/Terisi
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
            ) : schedules.length === 0 ? (
              <tr>
                <td
                  colSpan={6}
                  className="px-4 py-10 text-center text-sm text-muted-foreground"
                >
                  Tidak ada jadwal ditemukan.
                </td>
              </tr>
            ) : (
              schedules.map((item) => {
                const percentage =
                  item.kuota > 0 ? (item.terisi / item.kuota) * 100 : 0;
                return (
                  <tr
                    key={item.id}
                    className="hover:bg-accent/40 transition-colors"
                  >
                    <td className="px-4 py-4">
                      <p className="font-semibold text-primary text-sm">
                        {item.mataKuliah?.namaMk || item.kodeMk}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        {item.mataKuliah?.kodeMk} • {item.mataKuliah?.sks} SKS
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm text-foreground">
                      {item.dosen?.user.namaLengkap || item.nidnDosen}
                    </td>
                    <td className="px-4 py-4">
                      <p className="text-sm text-foreground">{item.hari}</p>
                      <p className="text-xs text-muted-foreground">
                        {formatTime(item.jamMulai)} -{" "}
                        {formatTime(item.jamSelesai)}
                      </p>
                    </td>
                    <td className="px-4 py-4 text-sm text-foreground">
                      {item.ruangan}
                    </td>
                    <td className="px-4 py-4 text-right">
                      <div className="flex items-center justify-end gap-2">
                        <span className="text-sm font-bold text-foreground">
                          {item.terisi}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          / {item.kuota}
                        </span>
                        <div className="w-16 h-1.5 bg-muted rounded-full overflow-hidden ml-2">
                          <div
                            className="h-full bg-primary"
                            style={{ width: `${percentage}%` }}
                          />
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-4 text-center">
                      <button className="text-muted-foreground hover:text-primary transition-colors inline-flex items-center">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => onDelete?.(item.id)}
                        className="text-muted-foreground hover:text-destructive transition-colors ml-2 inline-flex items-center"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>
      <div className="px-4 py-3 border-t border-border flex justify-between items-center bg-muted/30">
        <span className="text-xs text-muted-foreground">
          Menampilkan {schedules.length} jadwal
        </span>
        <div className="flex gap-1">
          <button className="px-3 py-1 border border-border rounded hover:bg-accent transition-colors inline-flex items-center text-muted-foreground">
            <ChevronLeft className="w-4 h-4" />
          </button>
          <button className="px-3 py-1 bg-primary text-primary-foreground rounded text-xs font-semibold">
            1
          </button>
          <button className="px-3 py-1 border border-border rounded hover:bg-accent transition-colors inline-flex items-center text-muted-foreground">
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      </div>
    </div>
  );
};
