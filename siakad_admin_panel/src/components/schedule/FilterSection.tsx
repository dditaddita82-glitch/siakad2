import React from "react";

interface FilterSectionProps {
  tahunAkademik: string;
  semesterTipe: string;
  hari: string;
  onFilterChange: (key: string, value: string) => void;
  onApply: () => void;
}

export const FilterSection: React.FC<FilterSectionProps> = ({
  tahunAkademik,
  semesterTipe,
  hari,
  onFilterChange,
  onApply,
}) => {
  return (
    <div className="bg-card border border-border rounded-xl p-4 shadow-sm">
      <div className="flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-[200px]">
          <label className="block text-xs font-semibold text-muted-foreground mb-1 ml-1">
            Tahun Akademik
          </label>
          <input
            className="w-full border border-border rounded-lg px-4 py-2 bg-background text-sm focus:border-primary focus:ring-0 outline-none"
            placeholder="Contoh: 2025/2026"
            value={tahunAkademik}
            onChange={(e) => onFilterChange("tahunAkademik", e.target.value)}
          />
        </div>
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs font-semibold text-muted-foreground mb-1 ml-1">
            Semester
          </label>
          <select
            className="w-full border border-border rounded-lg px-4 py-2 bg-background text-sm focus:border-primary focus:ring-0 outline-none"
            value={semesterTipe}
            onChange={(e) => onFilterChange("semesterTipe", e.target.value)}
          >
            <option value="">Semua</option>
            <option value="GANJIL">Ganjil</option>
            <option value="GENAP">Genap</option>
          </select>
        </div>
        <div className="flex-1 min-w-[160px]">
          <label className="block text-xs font-semibold text-muted-foreground mb-1 ml-1">
            Hari
          </label>
          <select
            className="w-full border border-border rounded-lg px-4 py-2 bg-background text-sm focus:border-primary focus:ring-0 outline-none"
            value={hari}
            onChange={(e) => onFilterChange("hari", e.target.value)}
          >
            <option value="">Semua Hari</option>
            {["Senin", "Selasa", "Rabu", "Kamis", "Jumat"].map((h) => (
              <option key={h} value={h}>
                {h}
              </option>
            ))}
          </select>
        </div>
        <div className="flex items-end">
          <button
            onClick={onApply}
            className="px-4 py-2 bg-primary text-primary-foreground text-sm font-semibold rounded-lg hover:opacity-90 transition-colors"
          >
            Terapkan Filter
          </button>
        </div>
      </div>
    </div>
  );
};
