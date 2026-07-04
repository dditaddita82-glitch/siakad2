import React, { useState, useEffect } from "react";
import { Save, Loader2, CheckCircle2, ChevronDown, AlertCircle } from "lucide-react";
import uapData from "../../../../UAPinfo.json";

interface DosenItem {
  nidn: string;
  spesialisasi: string | null;
  user: {
    id: number;
    namaLengkap: string;
    email: string;
  };
}

interface UserDataFormProps {
  role: string;
  setRole: (role: string) => void;
  photoFile: File | null;
}

const API_BASE = "http://localhost:3000/api/v1";

const inputClass =
  "h-11 px-4 border border-outline-variant rounded-lg text-sm bg-surface focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all w-full placeholder:text-on-surface-variant/50";
const selectClass =
  "w-full h-11 px-4 bg-surface border border-outline-variant rounded-lg text-sm appearance-none focus:outline-none focus:border-primary focus:ring-1 focus:ring-primary transition-all";

export const UserDataForm: React.FC<UserDataFormProps> = ({ role, setRole, photoFile }) => {
  const [status, setStatus] = useState<"idle" | "saving" | "success" | "error">("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [dosenList, setDosenList] = useState<DosenItem[]>([]);

  const [formData, setFormData] = useState({
    // ── Umum ───────────────────────────────
    fullName: "",
    email: "",
    idNumber: "",
    password: "",
    // ── Akademik ───────────────────────────
    faculty: "",
    studyProgram: "",
    // ── MAHASISWA ──────────────────────────
    angkatan: String(new Date().getFullYear()),
    dosenWaliId: "",
    // ── DOSEN ──────────────────────────────
    spesialisasi: "",
  });

  // Fetch daftar dosen untuk dropdown dosen wali
  useEffect(() => {
    fetch(`${API_BASE}/users/dosen`)
      .then((r) => r.json())
      .then((res) => setDosenList(res.data ?? []))
      .catch(() => console.warn("Gagal memuat daftar dosen"));
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLSelectElement | HTMLTextAreaElement>
  ) => {
    const { name, value } = e.target;
    setFormData((prev) => {
      if (name === "faculty") return { ...prev, faculty: value, studyProgram: "" };
      return { ...prev, [name]: value };
    });
  };

  const resetForm = () => {
    setFormData({
      fullName: "", email: "", idNumber: "", password: "",
      faculty: "", studyProgram: "",
      angkatan: String(new Date().getFullYear()),
      dosenWaliId: "", spesialisasi: "",
    });
    setRole("");
    setErrorMsg("");
  };

  const handleFormSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!role) {
      alert("Mohon pilih System Role terlebih dahulu.");
      return;
    }
    setStatus("saving");
    setErrorMsg("");

    try {
      // 1. Buat user terlebih dahulu
      const payload: Record<string, unknown> = {
        username: formData.idNumber.trim(),
        password: formData.password,
        role,
        namaLengkap: formData.fullName.trim(),
        email: formData.email.trim(),
      };

      if (role === "MAHASISWA") {
        payload.angkatan = Number(formData.angkatan);
        if (formData.dosenWaliId) payload.dosenWaliId = formData.dosenWaliId;
      }

      if (role === "DOSEN") {
        if (formData.spesialisasi) payload.spesialisasi = formData.spesialisasi.trim();
      }

      const createRes = await fetch(`${API_BASE}/users`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      const createBody = await createRes.json();

      if (!createRes.ok) {
        throw new Error(createBody.message ?? "Gagal membuat pengguna");
      }

      const newUserId: number = createBody.data?.id;

      // 2. Upload foto profil jika ada (membutuhkan token admin – skip jika belum ada)
      if (photoFile && newUserId) {
        const adminToken = localStorage.getItem("adminToken");
        if (adminToken) {
          const formDataPhoto = new FormData();
          formDataPhoto.append("file", photoFile);
          await fetch(`${API_BASE}/users/profile-picture`, {
            method: "POST",
            headers: { Authorization: `Bearer ${adminToken}` },
            body: formDataPhoto,
          });
        }
      }

      setStatus("success");
      setTimeout(() => {
        setStatus("idle");
        resetForm();
      }, 2500);
    } catch (err: unknown) {
      const msg = err instanceof Error ? err.message : "Terjadi kesalahan tidak terduga";
      setErrorMsg(msg);
      setStatus("error");
    }
  };

  const selectedFacultyData = uapData.faculties.find((f) => f.name === formData.faculty);
  const availablePrograms = selectedFacultyData?.programs ?? [];

  const isMahasiswa = role === "MAHASISWA";
  const isDosen = role === "DOSEN";

  return (
    <form onSubmit={handleFormSubmit} className="lg:col-span-8 flex flex-col gap-6 text-left">

      {/* ── Error Banner ───────────────────────────────────────────────── */}
      {status === "error" && (
        <div className="flex items-start gap-3 px-5 py-4 bg-error/10 border border-error/30 rounded-xl">
          <AlertCircle className="w-5 h-5 text-error shrink-0 mt-0.5" />
          <div>
            <p className="text-sm font-semibold text-error">Gagal menyimpan pengguna</p>
            <p className="text-xs text-on-surface-variant mt-0.5">{errorMsg}</p>
          </div>
        </div>
      )}

      {/* ── Personal Information ────────────────────────────────────────── */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-xs">
        <div className="px-8 py-4 bg-surface-container border-b border-outline-variant">
          <h2 className="text-sm font-semibold text-primary">Personal Information</h2>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Nama Lengkap */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-on-surface-variant">
              Full Name <span className="text-error">*</span>
            </label>
            <input
              className={inputClass}
              type="text"
              name="fullName"
              placeholder="Masukkan nama lengkap beserta gelar"
              value={formData.fullName}
              onChange={handleChange}
              required
            />
          </div>

          {/* Email */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-on-surface-variant">
              Email Address <span className="text-error">*</span>
            </label>
            <input
              className={inputClass}
              type="email"
              name="email"
              placeholder="contoh@university.ac.id"
              value={formData.email}
              onChange={handleChange}
              required
            />
          </div>

          {/* NIM / NIDN / Username */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-on-surface-variant">
              {isMahasiswa ? "NIM (Nomor Induk Mahasiswa)" : isDosen ? "NIDN (Nomor Induk Dosen)" : "Username"}{" "}
              <span className="text-error">*</span>
            </label>
            <input
              className={inputClass}
              type="text"
              name="idNumber"
              placeholder={isMahasiswa ? "cth. 202401001" : isDosen ? "cth. 0123456789" : "cth. admin01"}
              value={formData.idNumber}
              onChange={handleChange}
              required
            />
            <p className="text-xs text-on-surface-variant">
              {isMahasiswa
                ? "Akan digunakan sebagai username dan NIM mahasiswa."
                : isDosen
                ? "Akan digunakan sebagai username dan NIDN dosen."
                : "Username unik untuk login ke sistem."}
            </p>
          </div>

          {/* Password */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-on-surface-variant">
              Initial Password <span className="text-error">*</span>
            </label>
            <input
              className={inputClass}
              type="password"
              name="password"
              placeholder="Minimal 8 karakter"
              value={formData.password}
              onChange={handleChange}
              required
              minLength={8}
            />
            <p className="text-xs text-on-surface-variant">
              Pengguna disarankan mengganti password setelah login pertama.
            </p>
          </div>
        </div>
      </div>

      {/* ── Academic Placement (Faculty & Study Program) ─────────────────── */}
      <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-xs">
        <div className="px-8 py-4 bg-surface-container border-b border-outline-variant">
          <h2 className="text-sm font-semibold text-primary">Academic Placement</h2>
        </div>
        <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">

          {/* Fakultas */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-on-surface-variant">Faculty</label>
            <div className="relative">
              <select
                className={selectClass}
                name="faculty"
                value={formData.faculty}
                onChange={handleChange}
              >
                <option value="">Pilih Fakultas</option>
                {uapData.faculties.map((f, idx) => (
                  <option key={idx} value={f.name}>{f.name}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-3.5 pointer-events-none text-on-surface-variant" />
            </div>
          </div>

          {/* Program Studi */}
          <div className="flex flex-col gap-1.5">
            <label className="text-sm font-semibold text-on-surface-variant">Study Program (Prodi)</label>
            <div className="relative">
              <select
                className={selectClass}
                name="studyProgram"
                value={formData.studyProgram}
                onChange={handleChange}
                disabled={!formData.faculty}
              >
                <option value="">Pilih Program Studi</option>
                {availablePrograms.map((prog, idx) => (
                  <option key={idx} value={prog}>{prog}</option>
                ))}
              </select>
              <ChevronDown className="w-4 h-4 absolute right-3 top-3.5 pointer-events-none text-on-surface-variant" />
            </div>
          </div>
        </div>
      </div>

      {/* ── Kolom Khusus MAHASISWA ─────────────────────────────────────── */}
      {isMahasiswa && (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-xs">
          <div className="px-8 py-4 bg-surface-container border-b border-outline-variant flex items-center gap-2">
            <span>🎓</span>
            <h2 className="text-sm font-semibold text-primary">Student Details</h2>
          </div>
          <div className="p-8 grid grid-cols-1 md:grid-cols-2 gap-6">

            {/* Angkatan */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-on-surface-variant">
                Tahun Angkatan <span className="text-error">*</span>
              </label>
              <input
                className={inputClass}
                type="number"
                name="angkatan"
                placeholder="cth. 2024"
                min={2000}
                max={2100}
                value={formData.angkatan}
                onChange={handleChange}
                required={isMahasiswa}
              />
            </div>

            {/* Dosen Wali */}
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-on-surface-variant">
                Dosen Wali (Opsional)
              </label>
              <div className="relative">
                <select
                  className={selectClass}
                  name="dosenWaliId"
                  value={formData.dosenWaliId}
                  onChange={handleChange}
                >
                  <option value="">-- Pilih Dosen Wali --</option>
                  {dosenList.map((d) => (
                    <option key={d.nidn} value={d.nidn}>
                      {d.user.namaLengkap} ({d.nidn})
                    </option>
                  ))}
                </select>
                <ChevronDown className="w-4 h-4 absolute right-3 top-3.5 pointer-events-none text-on-surface-variant" />
              </div>
              {dosenList.length === 0 && (
                <p className="text-xs text-on-surface-variant">
                  Belum ada dosen terdaftar di sistem.
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* ── Kolom Khusus DOSEN ────────────────────────────────────────── */}
      {isDosen && (
        <div className="bg-surface-container-lowest border border-outline-variant rounded-xl overflow-hidden shadow-xs">
          <div className="px-8 py-4 bg-surface-container border-b border-outline-variant flex items-center gap-2">
            <span>👨‍🏫</span>
            <h2 className="text-sm font-semibold text-primary">Lecturer Details</h2>
          </div>
          <div className="p-8">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm font-semibold text-on-surface-variant">
                Bidang Spesialisasi / Keahlian
              </label>
              <input
                className={inputClass}
                type="text"
                name="spesialisasi"
                placeholder="cth. Kecerdasan Buatan dan Pemelajaran Mesin"
                value={formData.spesialisasi}
                onChange={handleChange}
              />
              <p className="text-xs text-on-surface-variant">
                Opsional. Bidang keahlian utama dosen (akan ditampilkan di profil).
              </p>
            </div>
          </div>
        </div>
      )}

      {/* ── Form Bottom Actions ─────────────────────────────────────────── */}
      <div className="flex justify-end items-center gap-4 pt-2">
        <button
          className="px-8 h-11 border border-outline-variant text-on-surface-variant font-semibold text-sm rounded-lg hover:bg-surface-container hover:border-primary hover:text-primary transition-colors cursor-pointer disabled:opacity-50"
          type="button"
          disabled={status === "saving"}
          onClick={resetForm}
        >
          Reset
        </button>
        <button
          className={`px-8 h-11 font-semibold text-sm rounded-lg flex items-center gap-2 transition-all cursor-pointer ${
            status === "saving"
              ? "bg-primary/70 text-white cursor-not-allowed"
              : status === "success"
              ? "bg-green-600 text-white"
              : status === "error"
              ? "bg-error text-on-error hover:bg-error/90"
              : "bg-primary text-white hover:opacity-90"
          }`}
          type="submit"
          disabled={status === "saving"}
        >
          {status === "idle" && (
            <>
              <Save className="w-4 h-4" />
              <span>Save User</span>
            </>
          )}
          {status === "saving" && (
            <>
              <Loader2 className="w-4 h-4 animate-spin" />
              <span>Saving...</span>
            </>
          )}
          {status === "success" && (
            <>
              <CheckCircle2 className="w-4 h-4" />
              <span>User Created!</span>
            </>
          )}
          {status === "error" && (
            <>
              <AlertCircle className="w-4 h-4" />
              <span>Retry</span>
            </>
          )}
        </button>
      </div>
    </form>
  );
};
