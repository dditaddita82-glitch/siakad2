import { api } from "../api";

export interface UpdateUserPayload {
  username?: string;
  email?: string;
  namaLengkap?: string;
  role?: "MAHASISWA" | "DOSEN" | "ADMIN" | "KEUANGAN";
  password?: string;
  angkatan?: number;
  dosenWaliId?: string;
  spesialisasi?: string;
}

export const usersService = {
  getAll: () => api.get("/users").then((r) => r.data.data),
  update: (id: number | string, data: UpdateUserPayload) =>
    api.put(`/users/${id}`, data).then((r) => r.data.data),
};
