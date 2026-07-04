import { api } from '../api';

export interface SkalaNilai {
  id: number;
  nilaiHuruf: string;
  bobotIndeks: number | string;
  nilaiMinimal: number | string;
  nilaiMaksimal: number | string;
  keterangan?: string | null;
}

export const skalaNilaiService = {
  getAll: (): Promise<SkalaNilai[]> =>
    api.get('/admin/skala-nilai').then((r) => r.data.data),
  create: (data: Omit<SkalaNilai, 'id'>): Promise<SkalaNilai> =>
    api.post('/admin/skala-nilai', data).then((r) => r.data.data),
  update: (id: number, data: Partial<Omit<SkalaNilai, 'id'>>): Promise<SkalaNilai> =>
    api.put(`/admin/skala-nilai/${id}`, data).then((r) => r.data.data),
  remove: (id: number): Promise<void> =>
    api.delete(`/admin/skala-nilai/${id}`).then(() => undefined),
};
