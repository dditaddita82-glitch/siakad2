import { api } from '../api';

export interface JadwalKuliah {
  id: number;
  kodeMk: string;
  nidnDosen: string;
  tahunAkademik: string;
  semesterTipe: 'GANJIL' | 'GENAP';
  hari: string;
  jamMulai: string;
  jamSelesai: string;
  ruangan: string;
  kuota: number;
  terisi: number;
  mataKuliah?: { kodeMk: string; namaMk: string; sks: number };
  dosen?: { nidn: string; user: { namaLengkap: string } };
  _count?: { krs: number };
}

export interface DosenItem {
  nidn: string;
  spesialisasi?: string;
  user: { namaLengkap: string; email: string };
}

export const jadwalService = {
  getAll: (params?: { tahunAkademik?: string; semesterTipe?: string }): Promise<JadwalKuliah[]> =>
    api.get('/admin/jadwal', { params }).then((r) => r.data.data),
  getOne: (id: number): Promise<JadwalKuliah> =>
    api.get(`/admin/jadwal/${id}`).then((r) => r.data.data),
  create: (data: Omit<JadwalKuliah, 'id' | 'terisi' | 'mataKuliah' | 'dosen' | '_count'>): Promise<JadwalKuliah> =>
    api.post('/admin/jadwal', data).then((r) => r.data.data),
  update: (id: number, data: Partial<JadwalKuliah>): Promise<JadwalKuliah> =>
    api.put(`/admin/jadwal/${id}`, data).then((r) => r.data.data),
  remove: (id: number): Promise<void> =>
    api.delete(`/admin/jadwal/${id}`).then(() => undefined),
  checkConflict: (data: {
    hari: string;
    jamMulai: string;
    jamSelesai: string;
    ruangan: string;
    nidnDosen: string;
    excludeId?: number;
  }): Promise<{ ada_konflik: boolean; detail: string[] }> =>
    api.post('/admin/jadwal/check-conflict', data).then((r) => r.data.data),
  getDosen: (): Promise<DosenItem[]> =>
    api.get('/users/dosen').then((r) => r.data.data),
};
