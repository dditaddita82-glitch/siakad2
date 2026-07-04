import React from "react";
import { Search, ChevronLeft, ChevronRight } from "lucide-react";
import type { MataKuliah } from "@/lib/services/mataKuliah.service";

interface CourseSelectionProps {
  filteredCourses: MataKuliah[];
  selectedIds: string[];
  setSelectedIds: React.Dispatch<React.SetStateAction<string[]>>;
  searchTerm: string;
  setSearchTerm: (val: string) => void;
  semester: "Ganjil" | "Genap";
}

export const CourseSelection: React.FC<CourseSelectionProps> = ({
  filteredCourses,
  selectedIds,
  setSelectedIds,
  searchTerm,
  setSearchTerm,
  semester,
}) => {
  const allFilteredCodes = filteredCourses.map((c) => c.kodeMk);
  const isAllSelected =
    allFilteredCodes.length > 0 &&
    allFilteredCodes.every((code) => selectedIds.includes(code));

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      setSelectedIds((prev) => {
        const next = [...prev];
        allFilteredCodes.forEach((code) => {
          if (!next.includes(code)) {
            next.push(code);
          }
        });
        return next;
      });
    } else {
      setSelectedIds((prev) =>
        prev.filter((code) => !allFilteredCodes.includes(code))
      );
    }
  };

  const handleToggleSelect = (code: string) => {
    setSelectedIds((prev) =>
      prev.includes(code) ? prev.filter((item) => item !== code) : [...prev, code]
    );
  };

  return (
    <div className="mt-8 space-y-4">
      <div className="flex flex-col md:flex-row md:justify-between md:items-end gap-4">
        <div className="flex flex-col gap-1">
          <label className="text-label-lg font-label-lg text-on-surface-variant">
            Pilih Matakuliah Tersedia
          </label>
          <p className="text-label-sm font-label-sm text-on-surface-variant">
            Pilih matakuliah yang akan dibuka untuk program studi ini di semester{" "}
            {semester.toLowerCase()}.
          </p>
        </div>
        <div className="relative">
          <input
            className="h-10 pl-10 pr-4 text-body-sm border border-outline-variant rounded-full focus:ring-1 focus:ring-primary focus:border-primary bg-surface w-full md:w-64 transition-all outline-none"
            placeholder="Cari matakuliah..."
            type="text"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
          <Search className="absolute left-3 top-2.5 text-on-surface-variant w-5 h-5" />
        </div>
      </div>

      <div className="border border-outline-variant rounded-lg overflow-hidden bg-surface">
        <div className="h-64 overflow-y-auto custom-scrollbar">
          <table className="w-full text-left border-collapse">
            <thead className="sticky top-0 bg-surface-container-low border-b border-outline-variant z-10">
              <tr className="text-label-md font-label-md text-on-surface-variant">
                <th className="px-4 py-3 w-10">
                  <input
                    type="checkbox"
                    checked={isAllSelected}
                    onChange={handleSelectAll}
                    className="rounded border-outline text-primary focus:ring-primary accent-primary cursor-pointer"
                  />
                </th>
                <th className="px-4 py-3">Kode &amp; Nama Matakuliah</th>
                <th className="px-4 py-3 text-right">SKS</th>
                <th className="px-4 py-3 text-center">Semester Paket</th>
                <th className="px-4 py-3">Fakultas</th>
              </tr>
            </thead>
            <tbody className="text-body-sm font-body-sm divide-y divide-outline-variant">
              {filteredCourses.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-4 py-10 text-center text-on-surface-variant">
                    Tidak ada mata kuliah yang cocok dengan kriteria filter saat ini.
                  </td>
                </tr>
              ) : (
                filteredCourses.map((course) => (
                  <tr
                    key={course.kodeMk}
                    className="hover:bg-tertiary-fixed transition-colors"
                  >
                    <td className="px-4 py-3">
                      <input
                        type="checkbox"
                        checked={selectedIds.includes(course.kodeMk)}
                        onChange={() => handleToggleSelect(course.kodeMk)}
                        className="rounded border-outline text-primary focus:ring-primary accent-primary cursor-pointer"
                      />
                    </td>
                    <td className="px-4 py-3">
                      <div className="font-bold text-on-surface">
                        {course.kodeMk} - {course.namaMk}
                      </div>
                    </td>
                    <td className="px-4 py-3 text-right">{course.sks} SKS</td>
                    <td className="px-4 py-3 text-center font-medium text-primary">
                      Semester {course.semesterPaket}
                    </td>
                    <td className="px-4 py-3 text-on-surface-variant">
                      {course.fakultas || "Umum / Universitas"}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="bg-surface-container-low px-4 py-3 flex justify-between items-center border-t border-outline-variant">
          <span className="text-label-sm font-label-sm text-on-surface-variant">
            Menampilkan {filteredCourses.length} mata kuliah
          </span>
          <div className="flex gap-2">
            <button className="p-1 hover:bg-tertiary-fixed rounded cursor-pointer">
              <ChevronLeft className="w-4 h-4" />
            </button>
            <button className="p-1 hover:bg-tertiary-fixed rounded cursor-pointer">
              <ChevronRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};
