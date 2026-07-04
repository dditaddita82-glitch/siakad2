import 'dart:convert';
import 'package:flutter/material.dart';
import '../../services/api_client.dart';

class DetailKrsScreen extends StatefulWidget {
  const DetailKrsScreen({super.key});

  @override
  State<DetailKrsScreen> createState() => _DetailKrsScreenState();
}

class _DetailKrsScreenState extends State<DetailKrsScreen> {
  bool _isSubmitting = false;

  String _formatSchedule(String hari, String jamMulaiStr, String jamSelesaiStr) {
    try {
      final start = DateTime.parse(jamMulaiStr).toLocal();
      final end = DateTime.parse(jamSelesaiStr).toLocal();
      final startStr = '${start.hour.toString().padLeft(2, '0')}:${start.minute.toString().padLeft(2, '0')}';
      final endStr = '${end.hour.toString().padLeft(2, '0')}:${end.minute.toString().padLeft(2, '0')}';
      
      final hariLower = hari.toLowerCase();
      String hariIndo = hari;
      if (hariLower == 'senin') hariIndo = 'Senin';
      else if (hariLower == 'selasa') hariIndo = 'Selasa';
      else if (hariLower == 'rabu') hariIndo = 'Rabu';
      else if (hariLower == 'kamis') hariIndo = 'Kamis';
      else if (hariLower == 'jumat' || hariLower == 'jum\'at') hariIndo = 'Jumat';
      else if (hariLower == 'sabtu') hariIndo = 'Sabtu';
      else if (hariLower == 'minggu') hariIndo = 'Minggu';
      
      return '$hariIndo, $startStr - $endStr';
    } catch (_) {
      return '$hari, $jamMulaiStr - $jamSelesaiStr';
    }
  }

  Future<void> _submitKrs(List<dynamic> schedules) async {
    setState(() => _isSubmitting = true);
    try {
      final ids = schedules.map((j) => j['id'] as int).toList();
      final res = await ApiClient().post('/mahasiswa/krs/pilih', {'jadwalIds': ids});
      
      if (res.statusCode == 200 || res.statusCode == 201) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(
              content: const Text('KRS berhasil diajukan! ✓'),
              backgroundColor: Theme.of(context).colorScheme.primary,
              behavior: SnackBarBehavior.floating,
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
            ),
          );
          Navigator.pop(context, true); // Return true to indicate success
        }
      } else {
        final body = jsonDecode(res.body);
        throw Exception(body['message'] ?? 'Gagal mengajukan KRS');
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isSubmitting = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  @override
  Widget build(BuildContext context) {
    final cs = Theme.of(context).colorScheme;
    final args = ModalRoute.of(context)?.settings.arguments as Map<String, dynamic>?;
    final selectedSchedules = args?['selectedSchedules'] as List<dynamic>? ?? [];
    
    final totalSks = selectedSchedules.fold(0, (sum, j) => sum + (j['mataKuliah']?['sks'] as int? ?? 0));

    return Scaffold(
      backgroundColor: cs.surface,
      appBar: AppBar(
        title: const Text('Review KRS'),
        backgroundColor: cs.surface,
        elevation: 0,
        scrolledUnderElevation: 1,
        shape: Border(bottom: BorderSide(color: cs.outlineVariant, width: 1)),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: _isSubmitting 
          ? const Center(child: CircularProgressIndicator())
          : Column(
              children: [
                // Summary Header
                Container(
                  width: double.infinity,
                  margin: const EdgeInsets.all(16),
                  padding: const EdgeInsets.all(16),
                  decoration: BoxDecoration(
                    gradient: LinearGradient(
                      colors: [cs.primary, cs.primaryContainer],
                      begin: Alignment.topLeft,
                      end: Alignment.bottomRight,
                    ),
                    borderRadius: BorderRadius.circular(12),
                  ),
                  child: Row(
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Semester Ganjil 2025/2026',
                              style: TextStyle(
                                color: Colors.white.withValues(alpha: 0.8),
                                fontSize: 12,
                                fontWeight: FontWeight.w500,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              '${selectedSchedules.length} Mata Kuliah',
                              style: const TextStyle(
                                color: Colors.white,
                                fontSize: 20,
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                          ],
                        ),
                      ),
                      Column(
                        crossAxisAlignment: CrossAxisAlignment.end,
                        children: [
                          Text(
                            'Total SKS',
                            style: TextStyle(
                              color: Colors.white.withValues(alpha: 0.8),
                              fontSize: 12,
                            ),
                          ),
                          Text(
                            '$totalSks SKS',
                            style: const TextStyle(
                              color: Colors.white,
                              fontSize: 24,
                              fontWeight: FontWeight.bold,
                            ),
                          ),
                        ],
                      ),
                    ],
                  ),
                ),

                // Course List
                Expanded(
                  child: selectedSchedules.isEmpty
                      ? const Center(child: Text('Belum ada mata kuliah yang dipilih'))
                      : ListView.separated(
                          padding: const EdgeInsets.symmetric(horizontal: 16),
                          itemCount: selectedSchedules.length,
                          separatorBuilder: (context, index) => const SizedBox(height: 8),
                          itemBuilder: (context, index) {
                            final j = selectedSchedules[index];
                            final mk = j['mataKuliah'] ?? {};
                            final scheduleStr = _formatSchedule(
                              j['hari'] ?? '',
                              j['jamMulai'] ?? '',
                              j['jamSelesai'] ?? '',
                            );
                            
                            return Container(
                              padding: const EdgeInsets.all(14),
                              decoration: BoxDecoration(
                                color: cs.surfaceContainerLowest,
                                border: Border.all(color: cs.outlineVariant),
                                borderRadius: BorderRadius.circular(10),
                              ),
                              child: Row(
                                children: [
                                  Container(
                                    width: 40,
                                    height: 40,
                                    decoration: BoxDecoration(
                                      color: cs.primaryContainer.withValues(alpha: 0.3),
                                      borderRadius: BorderRadius.circular(8),
                                    ),
                                    child: Center(
                                      child: Text(
                                        '${mk['sks'] ?? 0}',
                                        style: TextStyle(
                                          fontWeight: FontWeight.bold,
                                          color: cs.primary,
                                          fontSize: 16,
                                        ),
                                      ),
                                    ),
                                  ),
                                  const SizedBox(width: 12),
                                  Expanded(
                                    child: Column(
                                      crossAxisAlignment: CrossAxisAlignment.start,
                                      children: [
                                        Text(
                                          mk['namaMk'] ?? 'Mata Kuliah',
                                          style: TextStyle(
                                            fontWeight: FontWeight.w600,
                                            color: cs.onSurface,
                                            fontSize: 13,
                                          ),
                                        ),
                                        const SizedBox(height: 2),
                                        Text(
                                          '${mk['kodeMk'] ?? ''} • $scheduleStr',
                                          style: TextStyle(
                                            fontSize: 11,
                                            color: cs.onSurfaceVariant,
                                          ),
                                        ),
                                      ],
                                    ),
                                  ),
                                  Icon(Icons.check_circle, color: cs.primary, size: 20),
                                ],
                              ),
                            );
                          },
                        ),
                ),

                // Bottom Submit Button
                Container(
                  padding: const EdgeInsets.fromLTRB(16, 12, 16, 24),
                  decoration: BoxDecoration(
                    color: cs.surface,
                    border: Border(top: BorderSide(color: cs.outlineVariant)),
                  ),
                  child: Column(
                    children: [
                      SizedBox(
                        width: double.infinity,
                        height: 50,
                        child: ElevatedButton.icon(
                          onPressed: selectedSchedules.isEmpty 
                              ? null 
                              : () => _showConfirmDialog(context, selectedSchedules),
                          style: ElevatedButton.styleFrom(
                            backgroundColor: cs.primary,
                            foregroundColor: Colors.white,
                            elevation: 0,
                            shape: RoundedRectangleBorder(
                              borderRadius: BorderRadius.circular(12),
                            ),
                          ),
                          icon: const Icon(Icons.send_rounded, size: 18),
                          label: const Text(
                            'Ajukan KRS',
                            style: TextStyle(fontSize: 15, fontWeight: FontWeight.bold),
                          ),
                        ),
                      ),
                    ],
                  ),
                ),
              ],
            ),
    );
  }

  void _showConfirmDialog(BuildContext context, List<dynamic> schedules) {
    final cs = Theme.of(context).colorScheme;
    showDialog(
      context: context,
      builder: (_) => AlertDialog(
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
        title: const Text('Ajukan KRS?'),
        content: const Text(
          'KRS Anda akan dikirimkan ke Dosen Pembimbing Akademik untuk disetujui. Pastikan semua mata kuliah sudah benar.',
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context),
            child: Text('Batal', style: TextStyle(color: cs.onSurfaceVariant)),
          ),
          ElevatedButton(
            onPressed: () {
              Navigator.pop(context); // Pop dialog
              _submitKrs(schedules);
            },
            style: ElevatedButton.styleFrom(
              backgroundColor: cs.primary,
              foregroundColor: Colors.white,
              elevation: 0,
            ),
            child: const Text('Ya, Ajukan'),
          ),
        ],
      ),
    );
  }
}
