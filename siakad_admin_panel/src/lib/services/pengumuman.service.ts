import { api } from '../api';

export type TargetAudien = 'SEMUA' | 'DOSEN' | 'MAHASISWA';

export interface Pengumuman {
  id: number;
  judul: string;
  konten: string;
  fileLampiran?: string;
  targetAudien: TargetAudien;
  targetAngkatan?: number;
  createdAt: string;
  author: { namaLengkap: string; role: string };
}

export const pengumumanService = {
  getAll: (): Promise<Pengumuman[]> =>
    api.get('/admin/pengumuman').then((r) => r.data.data),
  create: (formData: FormData): Promise<Pengumuman> =>
    api
      .post('/admin/pengumuman', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      })
      .then((r) => r.data.data),
  remove: (id: number): Promise<void> =>
    api.delete(`/admin/pengumuman/${id}`).then(() => undefined),
};
