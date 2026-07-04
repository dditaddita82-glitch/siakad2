import { api } from '../api';

export interface MataKuliah {
  kodeMk: string;
  namaMk: string;
  sks: number;
  semesterPaket: number;
  fakultas?: string;
  _count?: { jadwalKuliah: number };
}

export const mataKuliahService = {
  getAll: (): Promise<MataKuliah[]> =>
    api.get('/admin/mata-kuliah').then((r) => r.data.data),
  getOne: (kodeMk: string): Promise<MataKuliah> =>
    api.get(`/admin/mata-kuliah/${kodeMk}`).then((r) => r.data.data),
  create: (data: Omit<MataKuliah, '_count'>): Promise<MataKuliah> =>
    api.post('/admin/mata-kuliah', data).then((r) => r.data.data),
  update: (kodeMk: string, data: Partial<MataKuliah>): Promise<MataKuliah> =>
    api.put(`/admin/mata-kuliah/${kodeMk}`, data).then((r) => r.data.data),
  remove: (kodeMk: string): Promise<void> =>
    api.delete(`/admin/mata-kuliah/${kodeMk}`).then(() => undefined),
};
