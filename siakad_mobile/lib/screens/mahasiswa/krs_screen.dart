import 'dart:convert';
import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import '../../services/api_client.dart';

class SiakadKrsPage extends StatefulWidget {
  const SiakadKrsPage({super.key});

  @override
  State<SiakadKrsPage> createState() => _SiakadKrsPageState();
}

class _SiakadKrsPageState extends State<SiakadKrsPage> {
  bool _isLoading = true;
  Map<String, dynamic>? _krsStatus;
  List<dynamic> _availableJadwal = [];
  
  // Set of schedule IDs selected in this session (draft)
  final Set<int> _newlySelectedIds = {};
  
  // Filter state
  String _selectedFilter = 'Semua Mata Kuliah';

  @override
  void initState() {
    super.initState();
    _fetchKrsData();
  }

  Future<void> _fetchKrsData() async {
    if (!mounted) return;
    setState(() => _isLoading = true);
    try {
      final statusRes = await ApiClient().get('/mahasiswa/krs/status');
      final tersediaRes = await ApiClient().get(
        '/mahasiswa/krs/matakuliah-tersedia?tahunAkademik=2025/2026&semesterTipe=GANJIL'
      );

      if (statusRes.statusCode == 200 && tersediaRes.statusCode == 200) {
        final statusBody = jsonDecode(statusRes.body);
        final tersediaBody = jsonDecode(tersediaRes.body);
        
        setState(() {
          _krsStatus = statusBody['data'];
          _availableJadwal = tersediaBody['data'] ?? [];
          _isLoading = false;
        });
      } else {
        throw Exception('Gagal memuat data KRS dari server');
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Terjadi kesalahan: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  bool _isJadwalTaken(int jadwalId) {
    if (_krsStatus == null) return false;
    final daftarKrs = _krsStatus!['daftarKrs'] as List? ?? [];
    final isSavedOnServer = daftarKrs.any((k) => k['jadwalId'] == jadwalId);
    return isSavedOnServer || _newlySelectedIds.contains(jadwalId);
  }

  bool _isSavedOnServer(int jadwalId) {
    if (_krsStatus == null) return false;
    final daftarKrs = _krsStatus!['daftarKrs'] as List? ?? [];
    return daftarKrs.any((k) => k['jadwalId'] == jadwalId);
  }

  int? _getKrsId(int jadwalId) {
    if (_krsStatus == null) return null;
    final daftarKrs = _krsStatus!['daftarKrs'] as List? ?? [];
    for (var k in daftarKrs) {
      if (k['jadwalId'] == jadwalId) {
        return k['id'] as int?;
      }
    }
    return null;
  }

  String? _getApprovalStatus(int jadwalId) {
    if (_krsStatus == null) return null;
    final daftarKrs = _krsStatus!['daftarKrs'] as List? ?? [];
    for (var k in daftarKrs) {
      if (k['jadwalId'] == jadwalId) {
        return k['statusApproval'] as String?;
      }
    }
    return null;
  }

  String? _checkConflict(int currentJadwalId, String currentHari, String currentMulaiStr, String currentSelesaiStr) {
    try {
      final currentStart = DateTime.parse(currentMulaiStr);
      final currentEnd = DateTime.parse(currentSelesaiStr);
      
      // 1. Check against server selected
      final serverSchedules = _krsStatus?['daftarKrs'] as List? ?? [];
      for (var k in serverSchedules) {
        final j = k['jadwal'];
        if (j == null || j['id'] == currentJadwalId) continue;
        
        if (j['hari'].toString().toUpperCase() == currentHari.toUpperCase()) {
          final start = DateTime.parse(j['jamMulai']);
          final end = DateTime.parse(j['jamSelesai']);
          
          if (currentStart.isBefore(end) && currentEnd.isAfter(start)) {
            return 'Bentrok dengan ${j['mataKuliah']?['namaMk'] ?? 'Mata Kuliah Lain'}';
          }
        }
      }
      
      // 2. Check against draft selected
      for (var j in _availableJadwal) {
        if (j['id'] == currentJadwalId || !_newlySelectedIds.contains(j['id'])) continue;
        
        if (j['hari'].toString().toUpperCase() == currentHari.toUpperCase()) {
          final start = DateTime.parse(j['jamMulai']);
          final end = DateTime.parse(j['jamSelesai']);
          
          if (currentStart.isBefore(end) && currentEnd.isAfter(start)) {
            return 'Bentrok dengan ${j['mataKuliah']?['namaMk'] ?? 'Mata Kuliah Lain'}';
          }
        }
      }
    } catch (_) {}
    return null;
  }

  void _toggleJadwalSelection(int id, int sks) {
    final maxSks = _krsStatus?['batasSks'] as int? ?? 24;
    final currentSksAmbil = _krsStatus?['sksAmbil'] as int? ?? 0;
    
    int draftSks = 0;
    for (var j in _availableJadwal) {
      if (_newlySelectedIds.contains(j['id'])) {
        draftSks += (j['mataKuliah']?['sks'] as int? ?? 0);
      }
    }
    
    if (_newlySelectedIds.contains(id)) {
      setState(() {
        _newlySelectedIds.remove(id);
      });
    } else {
      if (currentSksAmbil + draftSks + sks > maxSks) {
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text('Batas maksimal SKS Anda adalah $maxSks SKS!'),
            backgroundColor: Colors.orange,
            behavior: SnackBarBehavior.floating,
          ),
        );
        return;
      }
      setState(() {
        _newlySelectedIds.add(id);
      });
    }
  }

  Future<void> _batalKrs(int krsId) async {
    if (!mounted) return;
    setState(() => _isLoading = true);
    try {
      final res = await ApiClient().delete('/mahasiswa/krs/batal/$krsId');
      if (res.statusCode == 200 || res.statusCode == 204) {
        ScaffoldMessenger.of(context).showSnackBar(
          const SnackBar(content: Text('KRS berhasil dibatalkan'), backgroundColor: Colors.green, behavior: SnackBarBehavior.floating),
        );
        _fetchKrsData();
      } else {
        final body = jsonDecode(res.body);
        throw Exception(body['message'] ?? 'Gagal membatalkan KRS');
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Error: $e'), backgroundColor: Colors.red, behavior: SnackBarBehavior.floating),
        );
      }
    }
  }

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

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);
    final colors = theme.colorScheme;

    int draftSks = 0;
    for (var j in _availableJadwal) {
      if (_newlySelectedIds.contains(j['id'])) {
        draftSks += (j['mataKuliah']?['sks'] as int? ?? 0);
      }
    }
    
    final int sksAmbil = _krsStatus?['sksAmbil'] as int? ?? 0;
    final int maxSks = _krsStatus?['batasSks'] as int? ?? 24;
    final int totalSksSelected = sksAmbil + draftSks;
    final int sisaSks = maxSks - totalSksSelected;
    final String statusPengisian = _krsStatus?['statusPengisian'] ?? 'BELUM_ISI';

    return Scaffold(
      backgroundColor: colors.surface,
      appBar: AppBar(
        backgroundColor: colors.surface,
        elevation: 0,
        scrolledUnderElevation: 0,
        shape: Border(
          bottom: BorderSide(color: colors.outlineVariant, width: 1),
        ),
        leading: const Padding(
          padding: EdgeInsets.all(12.0),
          child: CircleAvatar(
            backgroundImage: NetworkImage(
              'https://lh3.googleusercontent.com/aida-public/AB6AXuB16S88D73K-FrV8MnblRBtnhog0UpfZCJEuunhZf1n780H0OroQr8-XV9YxaLMVllmbx5a9jUNyWxrJire9pelg6yb3Fw5m-PInw56Ouh7n2ffd6AZFNhfilrZHHLfYwAvXOZpX9DGq1WFMW9qPo-hxNkC547wGExfhE_F_AGvDmPVbSpNT9djE-q4nGBeRwRR7DFg1QIPN_wZmywuhZj58BA3U6uP-6Jbl1HcrEay_pUdX0Z5CY80HtVYjc7xTBd3A2fb_gLVrQA',
            ),
          ),
        ),
        title: Text(
          'SIAKAD Mobile',
          style: theme.textTheme.titleMedium?.copyWith(
            color: colors.primary,
            fontWeight: FontWeight.bold,
          ),
        ),
        actions: [
          IconButton(
            icon: const Icon(Icons.refresh),
            color: colors.primary,
            onPressed: _fetchKrsData,
          ),
        ],
      ),
      body: _isLoading
          ? const Center(child: CircularProgressIndicator())
          : Stack(
              children: [
                SafeArea(
                  child: SingleChildScrollView(
                    padding: const EdgeInsets.only(
                      left: 16.0,
                      right: 16.0,
                      top: 24.0,
                      bottom: 160.0,
                    ),
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        // HEADER & PROGRESS SKS
                        Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Text(
                              'Pengisian KRS',
                              style: theme.textTheme.headlineSmall?.copyWith(
                                fontWeight: FontWeight.bold,
                                color: colors.onSurface,
                              ),
                            ),
                            const SizedBox(height: 4),
                            Text(
                              'Semester Ganjil 2025/2026',
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: colors.onSurfaceVariant,
                              ),
                            ),
                            const SizedBox(height: 16),
                            Container(
                              padding: const EdgeInsets.all(16),
                              decoration: BoxDecoration(
                                color: colors.surfaceContainerLowest,
                                border: Border.all(color: colors.outlineVariant),
                                borderRadius: BorderRadius.circular(8),
                              ),
                              child: Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Row(
                                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                                    crossAxisAlignment: CrossAxisAlignment.end,
                                    children: [
                                      Column(
                                        crossAxisAlignment: CrossAxisAlignment.start,
                                        children: [
                                          Text(
                                            'SISA KUOTA SKS',
                                            style: theme.textTheme.labelSmall?.copyWith(
                                              color: colors.onSurfaceVariant,
                                              letterSpacing: 1.2,
                                            ),
                                          ),
                                          const SizedBox(height: 4),
                                          Row(
                                            crossAxisAlignment: CrossAxisAlignment.baseline,
                                            textBaseline: TextBaseline.alphabetic,
                                            children: [
                                              Text(
                                                '$sisaSks',
                                                style: theme.textTheme.headlineMedium?.copyWith(
                                                  color: colors.primary,
                                                  fontWeight: FontWeight.bold,
                                                ),
                                              ),
                                              Text(
                                                ' / $maxSks',
                                                style: theme.textTheme.bodySmall?.copyWith(
                                                  color: colors.onSurfaceVariant,
                                                ),
                                              ),
                                            ],
                                          ),
                                        ],
                                      ),
                                      Text(
                                        '$totalSksSelected Diambil',
                                        style: theme.textTheme.labelMedium?.copyWith(
                                          color: colors.primary,
                                          fontWeight: FontWeight.bold,
                                        ),
                                      ),
                                    ],
                                  ),
                                  Padding(
                                    padding: const EdgeInsets.only(top: 8),
                                    child: LinearProgressIndicator(
                                      value: maxSks > 0 ? (totalSksSelected / maxSks) : 0,
                                      minHeight: 8,
                                      borderRadius: const BorderRadius.all(Radius.circular(4)),
                                    ),
                                  ),
                                  if (statusPengisian == 'MENUNGGU_PERSETUJUAN') ...[
                                    const SizedBox(height: 12),
                                    Container(
                                      padding: const EdgeInsets.all(8),
                                      decoration: BoxDecoration(
                                        color: Colors.amber.withValues(alpha: 0.15),
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                      child: Row(
                                        children: [
                                          const Icon(Icons.hourglass_empty, color: Colors.orange, size: 16),
                                          const SizedBox(width: 8),
                                          Expanded(
                                            child: Text(
                                              'KRS Menunggu Persetujuan Dosen Wali',
                                              style: theme.textTheme.bodySmall?.copyWith(
                                                color: Colors.orange.shade800,
                                                fontWeight: FontWeight.bold,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ] else if (statusPengisian == 'DISETUJUI') ...[
                                    const SizedBox(height: 12),
                                    Container(
                                      padding: const EdgeInsets.all(8),
                                      decoration: BoxDecoration(
                                        color: Colors.green.withValues(alpha: 0.15),
                                        borderRadius: BorderRadius.circular(6),
                                      ),
                                      child: Row(
                                        children: [
                                          const Icon(Icons.check_circle, color: Colors.green, size: 16),
                                          const SizedBox(width: 8),
                                          Expanded(
                                            child: Text(
                                              'KRS Anda Telah Disetujui Dosen Wali',
                                              style: theme.textTheme.bodySmall?.copyWith(
                                                color: Colors.green.shade800,
                                                fontWeight: FontWeight.bold,
                                              ),
                                            ),
                                          ),
                                        ],
                                      ),
                                    ),
                                  ],
                                ],
                              ),
                            ),
                          ],
                        ),
                        const SizedBox(height: 16),

                        // FILTER MATA KULIAH
                        SingleChildScrollView(
                          scrollDirection: Axis.horizontal,
                          physics: const BouncingScrollPhysics(),
                          child: Row(
                            children: [
                              'Semua Mata Kuliah',
                              'Wajib',
                              'Pilihan'
                            ].map((filter) {
                              final isSelected = _selectedFilter == filter;
                              return Padding(
                                padding: const EdgeInsets.only(right: 8.0),
                                child: ChoiceChip(
                                  label: Text(filter),
                                  selected: isSelected,
                                  onSelected: (bool selected) {
                                    if (selected) {
                                      setState(() {
                                        _selectedFilter = filter;
                                      });
                                    }
                                  },
                                  selectedColor: colors.primary,
                                  backgroundColor: colors.surfaceContainer,
                                  labelStyle: TextStyle(
                                    color: isSelected ? colors.onPrimary : colors.onSurface,
                                    fontSize: 12,
                                    fontWeight: FontWeight.w600,
                                  ),
                                  shape: RoundedRectangleBorder(
                                    borderRadius: BorderRadius.circular(20),
                                  ),
                                  side: isSelected
                                      ? BorderSide.none
                                      : BorderSide(color: colors.outlineVariant),
                                  showCheckmark: false,
                                ),
                              );
                            }).toList(),
                          ),
                        ),
                        const SizedBox(height: 16),

                        // LIST MATA KULIAH
                        _buildCourseList(),
                      ],
                    ),
                  ),
                ),

                // Fixed Action Area (Review & Ajukan KRS)
                if (statusPengisian == 'BELUM_ISI' || statusPengisian == 'MENUNGGU_PERSETUJUAN')
                  Positioned(
                    bottom: 24,
                    left: 16,
                    right: 16,
                    child: ElevatedButton.icon(
                      style: ElevatedButton.styleFrom(
                        backgroundColor: colors.primary,
                        foregroundColor: colors.onPrimary,
                        padding: const EdgeInsets.symmetric(vertical: 14),
                        shape: RoundedRectangleBorder(
                          borderRadius: BorderRadius.circular(12),
                        ),
                        elevation: 4,
                      ),
                      onPressed: () async {
                        if (_newlySelectedIds.isEmpty) {
                          ScaffoldMessenger.of(context).showSnackBar(
                            const SnackBar(
                              content: Text('Pilih minimal 1 mata kuliah terlebih dahulu!'),
                              backgroundColor: Colors.orange,
                              behavior: SnackBarBehavior.floating,
                            ),
                          );
                          return;
                        }
                        
                        final result = await Navigator.pushNamed(
                          context,
                          '/detail-krs',
                          arguments: {
                            'selectedSchedules': _availableJadwal
                                .where((j) => _newlySelectedIds.contains(j['id']))
                                .toList(),
                          },
                        );

                        if (result == true) {
                          setState(() {
                            _newlySelectedIds.clear();
                          });
                          _fetchKrsData();
                        }
                      },
                      icon: const Text(
                        'Review & Ajukan KRS',
                        style: TextStyle(fontWeight: FontWeight.w600, fontSize: 14),
                      ),
                      label: const Icon(Icons.arrow_forward, size: 20),
                    ),
                  ),
              ],
            ),
    );
  }

  Widget _buildCourseList() {
    final theme = Theme.of(context);
    final colors = theme.colorScheme;

    final filteredJadwals = _availableJadwal.where((j) {
      final mk = j['mataKuliah'];
      if (mk == null) return false;
      final semester = mk['semesterPaket'] as int? ?? 0;
      final type = (semester == 0 || semester % 2 == 0) ? 'Pilihan' : 'Wajib';

      if (_selectedFilter == 'Wajib') return type == 'Wajib';
      if (_selectedFilter == 'Pilihan') return type == 'Pilihan';
      return true;
    }).toList();

    if (filteredJadwals.isEmpty) {
      return const Center(
        child: Padding(
          padding: EdgeInsets.symmetric(vertical: 40.0),
          child: Text('Tidak ada mata kuliah yang cocok.'),
        ),
      );
    }

    return ListView.separated(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: filteredJadwals.length,
      separatorBuilder: (context, index) => const SizedBox(height: 12),
      itemBuilder: (context, index) {
        final j = filteredJadwals[index];
        final mk = j['mataKuliah'] ?? {};
        final id = j['id'] as int;
        final sks = mk['sks'] as int? ?? 0;
        final semester = mk['semesterPaket'] as int? ?? 0;
        final type = (semester == 0 || semester % 2 == 0) ? 'Pilihan' : 'Wajib';
        
        final scheduleStr = _formatSchedule(
          j['hari'] ?? '',
          j['jamMulai'] ?? '',
          j['jamSelesai'] ?? '',
        );

        // Determine status
        final isTaken = _isJadwalTaken(id);
        final isSaved = _isSavedOnServer(id);
        final approvalStatus = _getApprovalStatus(id);
        
        // Check conflicts
        String? conflictWarning;
        if (!isTaken) {
          conflictWarning = _checkConflict(id, j['hari'] ?? '', j['jamMulai'] ?? '', j['jamSelesai'] ?? '');
        }

        final status = isTaken
            ? 'taken'
            : (conflictWarning != null ? 'conflict' : 'available');

        final cardDecoration = switch (status) {
          'conflict' => BoxDecoration(
              color: colors.errorContainer,
              border: Border.all(color: colors.error.withValues(alpha: 0.2)),
              borderRadius: BorderRadius.circular(8),
            ),
          'taken' => BoxDecoration(
              color: colors.surfaceContainerLow,
              border: Border.all(color: colors.primary.withValues(alpha: 0.2)),
              borderRadius: BorderRadius.circular(8),
            ),
          _ => BoxDecoration(
              color: colors.surfaceContainerLowest,
              border: Border.all(color: colors.outlineVariant),
              borderRadius: BorderRadius.circular(8),
            ),
        };

        return Stack(
          children: [
            Container(
              padding: const EdgeInsets.all(16),
              decoration: cardDecoration,
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            // Tag Jenis/Status Matakuliah
                            _buildTypeBadge(type, status),
                            const SizedBox(height: 6),
                            Text(
                              mk['namaMk'] ?? 'Mata Kuliah',
                              style: theme.textTheme.titleMedium?.copyWith(
                                fontWeight: FontWeight.bold,
                                color: status == 'conflict'
                                    ? colors.onErrorContainer
                                    : colors.onSurface,
                              ),
                            ),
                            Text(
                              '${mk['kodeMk'] ?? ''} • $sks SKS • Smt $semester',
                              style: theme.textTheme.bodySmall?.copyWith(
                                color: status == 'conflict'
                                    ? colors.onErrorContainer.withValues(alpha: 0.8)
                                    : colors.onSurfaceVariant,
                              ),
                            ),
                          ],
                        ),
                      ),
                      // Status Icon
                      if (status == 'conflict')
                        Icon(Icons.warning_amber_rounded, color: colors.error)
                      else if (status == 'taken')
                        Icon(
                          approvalStatus == 'DISETUJUI'
                              ? Icons.verified
                              : Icons.check_circle, 
                          color: colors.primary,
                        ),
                    ],
                  ),
                  const SizedBox(height: 12),
                  // Waktu & Tempat Kuliah
                  Row(
                    children: [
                      Icon(
                        Icons.calendar_today,
                        size: 16,
                        color: status == 'conflict'
                            ? colors.onErrorContainer.withValues(alpha: 0.8)
                            : colors.onSurfaceVariant,
                      ),
                      const SizedBox(width: 6),
                      Expanded(
                        child: Text(
                          '$scheduleStr • R. ${j['ruangan'] ?? ''}',
                          style: theme.textTheme.bodySmall?.copyWith(
                            color: status == 'conflict'
                                ? colors.onErrorContainer.withValues(alpha: 0.8)
                                : colors.onSurfaceVariant,
                          ),
                        ),
                      ),
                    ],
                  ),
                  const Padding(
                    padding: EdgeInsets.only(top: 8),
                    child: Divider(height: 1, thickness: 0.5),
                  ),
                  const SizedBox(height: 12),
                  // Bottom Actions
                  Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      Expanded(
                        child: Text(
                          status == 'conflict'
                              ? (conflictWarning ?? '')
                              : 'Kuota: ${j['terisi'] ?? 0}/${j['kuota'] ?? 0}',
                          style: theme.textTheme.labelSmall?.copyWith(
                            color: status == 'conflict'
                                ? colors.onErrorContainer
                                : colors.onSurfaceVariant,
                          ),
                        ),
                      ),
                      Row(
                        children: [
                          _buildActionButton(id, status, isSaved, approvalStatus, sks),
                        ],
                      ),
                    ],
                  ),
                ],
              ),
            ),
            if (status == 'taken')
              Positioned(
                top: 0,
                bottom: 0,
                right: 0,
                child: Container(
                  width: 6,
                  decoration: BoxDecoration(
                    color: colors.primary,
                    borderRadius: const BorderRadius.only(
                      topRight: Radius.circular(8),
                      bottomRight: Radius.circular(8),
                    ),
                  ),
                ),
              ),
          ],
        );
      },
    );
  }

  Widget _buildTypeBadge(String type, String status) {
    final colors = Theme.of(context).colorScheme;

    final (bgColor, textColor) = switch (status) {
      'conflict' => (colors.error, colors.onError),
      'taken' => (colors.surfaceContainerHigh, colors.onSurfaceVariant),
      _ => (colors.primaryContainer.withValues(alpha: 0.3), colors.primary),
    };

    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 2),
      decoration: BoxDecoration(
        color: bgColor,
        borderRadius: BorderRadius.circular(4),
      ),
      child: Text(
        type,
        style: TextStyle(
          color: textColor,
          fontSize: 10,
          fontWeight: FontWeight.w600,
        ),
      ),
    );
  }

  Widget _buildActionButton(int id, String status, bool isSaved, String? approvalStatus, int sks) {
    final colors = Theme.of(context).colorScheme;

    return switch (status) {
      'conflict' => TextButton(
          style: TextButton.styleFrom(
            backgroundColor: colors.surfaceContainerLowest,
            disabledForegroundColor: colors.outline,
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
          ),
          onPressed: null,
          child: const Text(
            'Ambil',
            style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
          ),
        ),
      'taken' => isSaved
          ? (approvalStatus == 'PENDING'
              ? OutlinedButton(
                  style: OutlinedButton.styleFrom(
                    side: BorderSide(color: colors.error),
                    foregroundColor: colors.error,
                    padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(20),
                    ),
                  ),
                  onPressed: () {
                    final krsId = _getKrsId(id);
                    if (krsId != null) {
                      _batalKrs(krsId);
                    }
                  },
                  child: const Text(
                    'Batal',
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
                  ),
                )
              : OutlinedButton(
                  style: OutlinedButton.styleFrom(
                    side: BorderSide(color: colors.outline),
                    foregroundColor: colors.outline,
                    padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(20),
                    ),
                  ),
                  onPressed: null, // Disabled if approved
                  child: const Text(
                    'Disetujui',
                    style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
                  ),
                ))
          : OutlinedButton(
              style: OutlinedButton.styleFrom(
                side: BorderSide(color: colors.outline),
                foregroundColor: colors.onSurface,
                padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
                shape: RoundedRectangleBorder(
                  borderRadius: BorderRadius.circular(20),
                ),
              ),
              onPressed: () => _toggleJadwalSelection(id, sks),
              child: const Text(
                'Batal',
                style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
              ),
            ),
      _ => ElevatedButton(
          style: ElevatedButton.styleFrom(
            backgroundColor: colors.primary,
            foregroundColor: colors.onPrimary,
            padding: const EdgeInsets.symmetric(horizontal: 24, vertical: 8),
            shape: RoundedRectangleBorder(
              borderRadius: BorderRadius.circular(20),
            ),
            elevation: 0,
          ),
          onPressed: () => _toggleJadwalSelection(id, sks),
          child: const Text(
            'Ambil',
            style: TextStyle(fontSize: 12, fontWeight: FontWeight.bold),
          ),
        ),
    };
  }
}
