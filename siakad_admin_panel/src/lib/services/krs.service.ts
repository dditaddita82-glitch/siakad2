import { api } from '../api';

export interface KrsMonitoringData {
  summary: {
    totalAktif: number;
    sudahIsi: number;
    belumIsi: number;
    pending: number;
    disetujui: number;
    completionRate: number;
  };
  daftarMahasiswa: {
    nim: string;
    namaLengkap: string;
    email: string;
    angkatan: number;
    statusKrs: 'BELUM_ISI' | 'PENDING' | 'DISETUJUI' | 'DITOLAK';
    jumlahKrs: number;
  }[];
}

export const krsService = {
  getMonitoring: (): Promise<KrsMonitoringData> =>
    api.get('/admin/krs/monitoring').then((r) => r.data.data),
  getRekap: () => api.get('/admin/krs/rekap').then((r) => r.data.data),
};
