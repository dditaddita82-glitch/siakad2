import React from "react";
import { Filter } from "lucide-react";

interface FilterParameterProps {
  semester: "Ganjil" | "Genap";
  setSemester: (sem: "Ganjil" | "Genap") => void;
  selectedFakultas: string;
  setSelectedFakultas: (fakultas: string) => void;
  fakultasOptions: string[];
  selectedProdi: string;
  setSelectedProdi: (prodi: string) => void;
  prodiOptions: string[];
  tahunAkademik: string;
  setTahunAkademik: (tahun: string) => void;
}

export const FilterParameter: React.FC<FilterParameterProps> = ({
  semester,
  setSemester,
  selectedFakultas,
  setSelectedFakultas,
  fakultasOptions,
  selectedProdi,
  setSelectedProdi,
  prodiOptions,
  tahunAkademik,
  setTahunAkademik,
}) => {
  return (
    <section className="bg-surface-container-lowest border border-outline-variant p-6 rounded-xl flex flex-col gap-4">
      <div className="flex items-center gap-2 mb-2">
        <Filter className="w-5 h-5 text-primary" />
        <h2 className="text-headline-sm font-headline-sm text-on-surface">
          Parameter Konfigurasi
        </h2>
      </div>
      <div className="space-y-4">
        {/* Tahun Akademik - Input Text ditulis agar lebih fleksibel */}
        <div className="flex flex-col gap-1">
          <label className="text-label-lg font-label-lg text-on-surface-variant">
            Tahun Akademik
          </label>
          <input
            type="text"
            value={tahunAkademik}
            onChange={(e) => setTahunAkademik(e.target.value)}
            placeholder="Contoh: 2025/2026"
            className="w-full h-12 px-4 border border-outline-variant rounded-lg focus:border-primary focus:ring-1 focus:ring-primary bg-surface transition-all outline-none text-body-md"
          />
        </div>

        {/* Semester */}
        <div className="flex flex-col gap-1">
          <label className="text-label-lg font-label-lg text-on-surface-variant">
            Semester
          </label>
          <div className="flex p-1 bg-surface-container-low rounded-lg border border-outline-variant">
            <button
              onClick={() => setSemester("Ganjil")}
              className={`flex-1 py-2 text-label-lg font-label-lg rounded-md transition-all cursor-pointer ${
                semester === "Ganjil"
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:bg-tertiary-fixed"
              }`}
            >
              Ganjil
            </button>
            <button
              onClick={() => setSemester("Genap")}
              className={`flex-1 py-2 text-label-lg font-label-lg rounded-md transition-all cursor-pointer ${
                semester === "Genap"
                  ? "bg-primary text-on-primary shadow-sm"
                  : "text-on-surface-variant hover:bg-tertiary-fixed"
              }`}
            >
              Genap
            </button>
          </div>
        </div>

        {/* Fakultas Dropdown - Menggunakan Data UAPinfo.json */}
        <div className="flex flex-col gap-1">
          <label className="text-label-lg font-label-lg text-on-surface-variant">
            Fakultas
          </label>
          <select
            value={selectedFakultas}
            onChange={(e) => setSelectedFakultas(e.target.value)}
            className="w-full h-12 px-4 border border-outline-variant rounded-lg focus:border-primary focus:ring-1 focus:ring-primary bg-surface transition-all outline-none"
          >
            {fakultasOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>

        {/* Program Studi Dropdown - Menggunakan Data UAPinfo.json secara dinamis */}
        <div className="flex flex-col gap-1">
          <label className="text-label-lg font-label-lg text-on-surface-variant">
            Program Studi
          </label>
          <select
            value={selectedProdi}
            onChange={(e) => setSelectedProdi(e.target.value)}
            className="w-full h-12 px-4 border border-outline-variant rounded-lg focus:border-primary focus:ring-1 focus:ring-primary bg-surface transition-all outline-none"
          >
            {prodiOptions.map((option) => (
              <option key={option} value={option}>
                {option}
              </option>
            ))}
          </select>
        </div>
      </div>
    </section>
  );
};
