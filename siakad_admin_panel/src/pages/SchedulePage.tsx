import React, { useState, useEffect, useCallback } from "react";
import { FilterSection } from "@/components/schedule/FilterSection";
import { ScheduleTable } from "@/components/schedule/ScheduleTable";
import { MonitoringKrs } from "@/components/schedule/MonitoringKrs";
import { Download, Plus } from "lucide-react";
import { Footer } from "@/components/layout/Footer";
import { useNavigate } from "react-router-dom";
import {
  jadwalService,
  type JadwalKuliah,
} from "@/lib/services/jadwal.service";

export const SchedulePage: React.FC = () => {
  const [activeView, setActiveView] = useState<"schedule" | "monitoring">(
    "schedule",
  );
  const [filters, setFilters] = useState({
    tahunAkademik: "2025/2026",
    semesterTipe: "GANJIL",
    hari: "",
  });
  const [schedules, setSchedules] = useState<JadwalKuliah[]>([]);
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();
  useEffect(() => {
    const handleHashChange = () => {
      const hash = window.location.hash.replace("#", "");
      setActiveView(hash === "monitoring" ? "monitoring" : "schedule");
    };
    window.addEventListener("hashchange", handleHashChange);
    handleHashChange();
    return () => window.removeEventListener("hashchange", handleHashChange);
  }, []);

  const fetchSchedules = useCallback(async () => {
    setLoading(true);
    try {
      const data = await jadwalService.getAll({
        tahunAkademik: filters.tahunAkademik || undefined,
        semesterTipe: filters.semesterTipe || undefined,
      });
      // Client-side filter by hari
      const filtered = filters.hari
        ? data.filter((j) => j.hari === filters.hari)
        : data;
      setSchedules(filtered);
    } catch {
      setSchedules([]);
    } finally {
      setLoading(false);
    }
  }, [filters.tahunAkademik, filters.semesterTipe, filters.hari]);

  useEffect(() => {
    if (activeView === "schedule") fetchSchedules();
  }, [activeView, fetchSchedules]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const handleDelete = async (id: number) => {
    if (!window.confirm("Hapus jadwal ini?")) return;
    try {
      await jadwalService.remove(id);
      fetchSchedules();
    } catch {
      // ignore
    }
  };

  return (
    <div className="bg-background text-foreground min-h-screen flex flex-col">
      <main className="min-h-screen flex flex-col flex-1">
        {/* Tab Navigation */}
        <div className="px-6 pt-4 max-w-7xl mx-auto w-full flex gap-2">
          <button
            onClick={() => {
              window.location.hash = "schedule";
            }}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
              activeView === "schedule"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-primary hover:bg-muted"
            }`}
          >
            Jadwal Kuliah
          </button>
          <button
            onClick={() => {
              window.location.hash = "monitoring";
            }}
            className={`px-4 py-2 text-sm font-bold rounded-lg transition-colors ${
              activeView === "monitoring"
                ? "bg-primary text-primary-foreground"
                : "bg-secondary text-primary hover:bg-muted"
            }`}
          >
            Monitoring KRS
          </button>
        </div>

        <section className="p-6 max-w-7xl mx-auto w-full flex-1">
          {activeView === "schedule" && (
            <div className="space-y-6">
              <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">
                <div>
                  <h2 className="text-2xl font-bold text-primary">
                    Manajemen Jadwal Kuliah
                  </h2>
                  <p className="text-sm text-muted-foreground mt-1">
                    Kelola dan pantau jadwal perkuliahan semester aktif
                  </p>
                </div>
                <div className="flex items-center gap-2">
                  <button className="flex items-center gap-2 px-4 py-2 border border-primary text-primary font-semibold text-sm rounded-lg hover:bg-primary/5 transition-colors">
                    <Download className="w-4 h-4" /> Export Excel
                  </button>
                  <button
                    onClick={() => navigate("/schedule/management-schedule")}
                    className="flex items-center gap-2 px-4 py-2 bg-primary text-primary-foreground font-semibold text-sm rounded-lg hover:opacity-90 transition-opacity"
                  >
                    <Plus className="w-4 h-4" /> Tambah Jadwal
                  </button>
                </div>
              </div>
              <FilterSection
                tahunAkademik={filters.tahunAkademik}
                semesterTipe={filters.semesterTipe}
                hari={filters.hari}
                onFilterChange={handleFilterChange}
                onApply={fetchSchedules}
              />
              <ScheduleTable
                schedules={schedules}
                loading={loading}
                onDelete={handleDelete}
              />
            </div>
          )}
          {activeView === "monitoring" && <MonitoringKrs />}
        </section>
      </main>
      <Footer />
    </div>
  );
};

export default SchedulePage;
