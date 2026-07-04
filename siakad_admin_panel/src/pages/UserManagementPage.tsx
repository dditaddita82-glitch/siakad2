import React, { useState, useEffect, useMemo } from "react";
import { X, Check, AlertCircle } from "lucide-react";
import { DashboardHeader } from "@/components/user/DashboardHeader";
import { BentoFilterGrid } from "@/components/user/BentoFilterGrid";
import { UserTable, type UserItem } from "@/components/user/UserTable";
import { ManagementInsights } from "@/components/user/ManagementInsights";
import { Footer } from "@/components/user/Footer";
import { usersService, type UpdateUserPayload } from "@/lib/services/users.service";

interface BackendUser {
  id: number;
  namaLengkap?: string;
  email: string;
  username: string;
  role: "MAHASISWA" | "DOSEN" | "ADMIN" | "KEUANGAN";
  mahasiswa?: {
    angkatan: number;
    dosenWaliId?: string | null;
  } | null;
  dosen?: {
    spesialisasi?: string | null;
  } | null;
}

export const UserManagementPage: React.FC = () => {
  const [rawUsers, setRawUsers] = useState<BackendUser[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [roleFilter, setRoleFilter] = useState("All Roles");
  const [deptFilter, setDeptFilter] = useState("All Departments");
  const [loading, setLoading] = useState(true);

  // Edit Modal States
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [selectedUser, setSelectedUser] = useState<BackendUser | null>(null);
  const [submitting, setSubmitting] = useState(false);
  const [toast, setToast] = useState<{ type: "success" | "error"; message: string } | null>(null);

  // Edit Form Fields
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formUsername, setFormUsername] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formRole, setFormRole] = useState<"MAHASISWA" | "DOSEN" | "ADMIN" | "KEUANGAN">("MAHASISWA");
  const [formAngkatan, setFormAngkatan] = useState("");
  const [formDosenWali, setFormDosenWali] = useState("");
  const [formSpesialisasi, setFormSpesialisasi] = useState("");

  const showToast = (type: "success" | "error", message: string) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  const fetchUsers = async () => {
    try {
      setLoading(true);
      const data = await usersService.getAll();
      setRawUsers(data || []);
    } catch (error) {
      console.error("Error fetching users:", error);
      showToast("error", "Gagal memuat data pengguna");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  // Compute mapped UserItem list for UserTable
  const mappedUsers = useMemo<UserItem[]>(() => {
    return rawUsers.map((u) => {
      const initials = u.namaLengkap
        ? u.namaLengkap
            .split(" ")
            .map((n) => n[0])
            .join("")
            .substring(0, 2)
            .toUpperCase()
        : "??";

      return {
        id: u.id.toString(),
        name: u.namaLengkap || "No Name",
        email: u.email,
        idNumber: u.username,
        role: u.role,
        department: u.mahasiswa
          ? "MAHASISWA"
          : u.dosen
            ? "DOSEN"
            : u.role === "KEUANGAN"
              ? "KEUANGAN"
              : "ADMIN",
        initials,
      };
    });
  }, [rawUsers]);

  // Filter Logic
  const filteredUsers = useMemo(() => {
    return mappedUsers.filter((user) => {
      const matchesSearch =
        user.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.idNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        user.email.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesRole = roleFilter === "All Roles" || user.role === roleFilter;
      const matchesDept =
        deptFilter === "All Departments" || user.department === deptFilter;

      return matchesSearch && matchesRole && matchesDept;
    });
  }, [mappedUsers, searchQuery, roleFilter, deptFilter]);

  // Open Edit Modal
  const handleEditClick = (userItem: UserItem) => {
    const rawUser = rawUsers.find((u) => u.id.toString() === userItem.id);
    if (!rawUser) return;

    setSelectedUser(rawUser);
    setFormName(rawUser.namaLengkap || "");
    setFormEmail(rawUser.email);
    setFormUsername(rawUser.username);
    setFormPassword("");
    setFormRole(rawUser.role);
    setFormAngkatan(rawUser.mahasiswa?.angkatan?.toString() || "");
    setFormDosenWali(rawUser.mahasiswa?.dosenWaliId || "");
    setFormSpesialisasi(rawUser.dosen?.spesialisasi || "");

    setIsEditOpen(true);
  };

  // Submit Edit Form
  const handleEditSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedUser) return;
    if (!formName || !formEmail || !formUsername) {
      showToast("error", "Harap isi Nama Lengkap, Email, dan Username");
      return;
    }

    setSubmitting(true);
    try {
      const payload: UpdateUserPayload = {
        namaLengkap: formName,
        email: formEmail,
        username: formUsername,
        role: formRole,
        ...(formPassword ? { password: formPassword } : {}),
      };

      if (formRole === "MAHASISWA") {
        payload.angkatan = formAngkatan ? Number(formAngkatan) : undefined;
        payload.dosenWaliId = formDosenWali || undefined;
      } else if (formRole === "DOSEN") {
        payload.spesialisasi = formSpesialisasi || undefined;
      }

      await usersService.update(selectedUser.id, payload);
      showToast("success", "Pengguna berhasil diperbarui");
      setIsEditOpen(false);
      fetchUsers();
    } catch (err: any) {
      console.error(err);
      showToast(
        "error",
        err?.response?.data?.message || "Gagal memperbarui data pengguna"
      );
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="bg-surface text-on-surface min-h-screen flex flex-col font-sans relative">
      {/* Toast Notification */}
      {toast && (
        <div className="fixed top-4 right-4 z-[100] space-y-2 animate-in fade-in slide-in-from-top-4 duration-300">
          <div
            className={`flex items-center gap-2 px-4 py-3 rounded-lg shadow-lg text-sm font-medium ${
              toast.type === "success"
                ? "bg-emerald-600 text-white"
                : "bg-destructive text-destructive-foreground"
            }`}
          >
            {toast.type === "success" ? <Check size={16} /> : <AlertCircle size={16} />}
            {toast.message}
          </div>
        </div>
      )}

      {/* Main Core Container */}
      <main className="max-w-7xl mx-auto px-6 md:px-10 py-8 bg-background grow w-full">
        <DashboardHeader />

        <BentoFilterGrid
          searchQuery={searchQuery}
          setSearchQuery={setSearchQuery}
          roleFilter={roleFilter}
          setRoleFilter={setRoleFilter}
          deptFilter={deptFilter}
          setDeptFilter={setDeptFilter}
        />

        {loading ? (
          <div className="py-12 text-center text-on-surface-variant font-medium">
            Loading users...
          </div>
        ) : (
          <UserTable users={filteredUsers} onEditUser={handleEditClick} />
        )}

        <ManagementInsights />
      </main>

      {/* Global Page Footer */}
      <Footer />

      {/* Custom Edit User Modal / Dialog */}
      {isEditOpen && selectedUser && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-xs p-4 animate-in fade-in duration-200">
          <div className="bg-card border border-border w-full max-w-lg rounded-xl shadow-xl flex flex-col overflow-hidden text-foreground animate-in zoom-in-95 duration-200">
            {/* Modal Header */}
            <div className="flex items-center justify-between px-6 py-4 border-b border-border bg-muted/40">
              <h2 className="text-lg font-semibold">Edit Informasi Pengguna</h2>
              <button
                onClick={() => setIsEditOpen(false)}
                className="p-1 hover:bg-accent rounded-lg transition-colors text-muted-foreground hover:text-foreground cursor-pointer"
              >
                <X size={18} />
              </button>
            </div>

            {/* Modal Body / Form */}
            <form onSubmit={handleEditSubmit} className="flex flex-col flex-grow">
              <div className="p-6 space-y-4 max-h-[65vh] overflow-y-auto">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Nama Lengkap */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Nama Lengkap *
                    </label>
                    <input
                      type="text"
                      value={formName}
                      onChange={(e) => setFormName(e.target.value)}
                      placeholder="Ahmad Budi"
                      className="w-full px-3 py-2 text-sm border border-border bg-background rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                      required
                    />
                  </div>

                  {/* Email */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Email *
                    </label>
                    <input
                      type="email"
                      value={formEmail}
                      onChange={(e) => setFormEmail(e.target.value)}
                      placeholder="ahmad@university.ac.id"
                      className="w-full px-3 py-2 text-sm border border-border bg-background rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                      required
                    />
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Username (NIM / NIDN) */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Username (NIM / NIDN) *
                    </label>
                    <input
                      type="text"
                      value={formUsername}
                      onChange={(e) => setFormUsername(e.target.value)}
                      placeholder="20240011"
                      className="w-full px-3 py-2 text-sm border border-border bg-background rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                      required
                    />
                  </div>

                  {/* Password Baru (Opsional) */}
                  <div className="flex flex-col gap-1">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Password Baru (Kosongkan jika tak diubah)
                    </label>
                    <input
                      type="password"
                      value={formPassword}
                      onChange={(e) => setFormPassword(e.target.value)}
                      placeholder="••••••••"
                      className="w-full px-3 py-2 text-sm border border-border bg-background rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    />
                  </div>
                </div>

                {/* Role Select */}
                <div className="flex flex-col gap-1">
                  <label className="text-xs font-semibold text-muted-foreground">
                    Role Sistem
                  </label>
                  <select
                    value={formRole}
                    onChange={(e) => setFormRole(e.target.value as any)}
                    className="w-full px-3 py-2 text-sm border border-border bg-background rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none cursor-pointer"
                  >
                    <option value="MAHASISWA">MAHASISWA</option>
                    <option value="DOSEN">DOSEN</option>
                    <option value="ADMIN">ADMIN</option>
                    <option value="KEUANGAN">KEUANGAN</option>
                  </select>
                </div>

                {/* Conditional Fields: MAHASISWA */}
                {formRole === "MAHASISWA" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-2 border-t border-border">
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-muted-foreground">
                        Tahun Angkatan *
                      </label>
                      <input
                        type="number"
                        min="2000"
                        max="2100"
                        value={formAngkatan}
                        onChange={(e) => setFormAngkatan(e.target.value)}
                        placeholder="2024"
                        className="w-full px-3 py-2 text-sm border border-border bg-background rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                        required={formRole === "MAHASISWA"}
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="text-xs font-semibold text-muted-foreground">
                        NIDN Dosen Wali
                      </label>
                      <input
                        type="text"
                        value={formDosenWali}
                        onChange={(e) => setFormDosenWali(e.target.value)}
                        placeholder="NIDN Dosen Wali"
                        className="w-full px-3 py-2 text-sm border border-border bg-background rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                      />
                    </div>
                  </div>
                )}

                {/* Conditional Fields: DOSEN */}
                {formRole === "DOSEN" && (
                  <div className="flex flex-col gap-1 pt-2 border-t border-border">
                    <label className="text-xs font-semibold text-muted-foreground">
                      Spesialisasi / Keahlian
                    </label>
                    <input
                      type="text"
                      value={formSpesialisasi}
                      onChange={(e) => setFormSpesialisasi(e.target.value)}
                      placeholder="Contoh: Pemrograman Web, AI"
                      className="w-full px-3 py-2 text-sm border border-border bg-background rounded-lg focus:border-primary focus:ring-1 focus:ring-primary outline-none"
                    />
                  </div>
                )}
              </div>

              {/* Modal Footer */}
              <div className="flex items-center justify-end gap-2 px-6 py-4 border-t border-border bg-muted/40">
                <button
                  type="button"
                  onClick={() => setIsEditOpen(false)}
                  className="px-4 py-2 border border-border text-sm font-medium rounded-lg hover:bg-accent transition-colors cursor-pointer"
                >
                  Batal
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="px-5 py-2 bg-primary text-primary-foreground text-sm font-medium rounded-lg hover:opacity-90 transition-opacity disabled:opacity-50 cursor-pointer"
                >
                  {submitting ? "Menyimpan..." : "Simpan Perubahan"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default UserManagementPage;
