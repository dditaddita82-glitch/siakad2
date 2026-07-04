import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:mobile_scanner/mobile_scanner.dart';
import '../../services/api_client.dart';

class SiakadPresensiPage extends StatefulWidget {
  const SiakadPresensiPage({super.key});

  @override
  State<SiakadPresensiPage> createState() => _SiakadPresensiPageState();
}

class _SiakadPresensiPageState extends State<SiakadPresensiPage> {
  final MobileScannerController _scannerController = MobileScannerController(
    detectionSpeed: DetectionSpeed.noDuplicates,
  );
  bool _isProcessingScan = false;
  bool _isLoadingHistory = true;
  List<dynamic> _historyList = [];

  @override
  void initState() {
    super.initState();
    _fetchHistory();
  }

  @override
  void dispose() {
    _scannerController.dispose();
    super.dispose();
  }

  Future<void> _fetchHistory() async {
    if (!mounted) return;
    setState(() {
      _isLoadingHistory = true;
    });

    try {
      final response = await ApiClient().get('/mahasiswa/absensi/rekap');
      if (response.statusCode == 200 || response.statusCode == 201) {
        final body = jsonDecode(response.body);
        if (!mounted) return;
        setState(() {
          _historyList = body['data'] as List? ?? [];
          _isLoadingHistory = false;
        });
      } else {
        if (!mounted) return;
        setState(() {
          _isLoadingHistory = false;
        });
      }
    } catch (_) {
      if (!mounted) return;
      setState(() {
        _isLoadingHistory = false;
      });
    }
  }

  Future<void> _onQrScanned(String token) async {
    if (_isProcessingScan) return;
    setState(() {
      _isProcessingScan = true;
    });

    // Hentikan pemindaian sementara agar tidak memicu scan ganda
    await _scannerController.stop();

    try {
      final response = await ApiClient().post('/mahasiswa/absensi/scan', {'qrToken': token});
      final body = jsonDecode(response.body);

      if (response.statusCode == 200 || response.statusCode == 201) {
        _showSuccessDialog('Presensi Berhasil', 'Anda berhasil melakukan presensi kehadiran untuk sesi ini.');
        _fetchHistory(); // Refresh rekap absensi
      } else {
        _showErrorDialog('Presensi Gagal', body['message'] ?? 'Kode QR tidak valid atau sesi sudah kedaluwarsa.');
      }
    } catch (e) {
      _showErrorDialog('Kesalahan', 'Terjadi kesalahan koneksi saat mengirim presensi: $e');
    } finally {
      if (mounted) {
        setState(() {
          _isProcessingScan = false;
        });
      }
    }
  }

  void _showSuccessDialog(String title, String message) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        icon: const Icon(Icons.check_circle, color: Colors.green, size: 48),
        title: Text(title, style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.bold)),
        content: Text(message, style: GoogleFonts.plusJakartaSans()),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              _scannerController.start(); // Mulai kembali kamera
            },
            child: const Text('OK'),
          ),
        ],
      ),
    );
  }

  void _showErrorDialog(String title, String message) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => AlertDialog(
        icon: const Icon(Icons.error, color: Colors.red, size: 48),
        title: Text(title, style: GoogleFonts.plusJakartaSans(fontWeight: FontWeight.bold)),
        content: Text(message, style: GoogleFonts.plusJakartaSans()),
        actions: [
          TextButton(
            onPressed: () {
              Navigator.pop(context);
              _scannerController.start(); // Mulai kembali kamera
            },
            child: const Text('Tutup'),
          ),
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;

    return Scaffold(
      backgroundColor: colorScheme.surface,
      appBar: AppBar(
        backgroundColor: colorScheme.surface,
        elevation: 0,
        scrolledUnderElevation: 1,
        title: Text(
          'Presensi Kehadiran',
          style: GoogleFonts.plusJakartaSans(
            fontSize: 20,
            fontWeight: FontWeight.bold,
            color: colorScheme.primary,
          ),
        ),
        centerTitle: true,
        leading: IconButton(
          icon: const Icon(Icons.arrow_back),
          onPressed: () => Navigator.pop(context),
        ),
      ),
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 24.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              // Scanner Camera Feed
              Container(
                height: 288,
                width: double.infinity,
                decoration: BoxDecoration(
                  color: Colors.black,
                  borderRadius: BorderRadius.circular(24.0),
                  border: Border.all(color: colorScheme.outlineVariant),
                ),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(24.0),
                  child: Stack(
                    alignment: Alignment.center,
                    children: [
                      MobileScanner(
                        controller: _scannerController,
                        onDetect: (BarcodeCapture capture) {
                          final List<Barcode> barcodes = capture.barcodes;
                          if (barcodes.isNotEmpty) {
                            final String? code = barcodes.first.rawValue;
                            if (code != null && !_isProcessingScan) {
                              _onQrScanned(code);
                            }
                          }
                        },
                      ),
                      // Viewfinder Overlay
                      Container(
                        width: 192,
                        height: 192,
                        decoration: BoxDecoration(
                          border: Border.all(color: colorScheme.primary.withValues(alpha: 0.4), width: 2),
                          borderRadius: BorderRadius.circular(12.0),
                        ),
                        child: Stack(
                          children: [
                            Positioned(
                              top: 0, left: 0,
                              child: Container(width: 24, height: 24, decoration: BoxDecoration(border: Border(top: BorderSide(color: colorScheme.primary, width: 4), left: BorderSide(color: colorScheme.primary, width: 4)), borderRadius: const BorderRadius.only(topLeft: Radius.circular(8))))),
                            Positioned(
                              top: 0, right: 0,
                              child: Container(width: 24, height: 24, decoration: BoxDecoration(border: Border(top: BorderSide(color: colorScheme.primary, width: 4), right: BorderSide(color: colorScheme.primary, width: 4)), borderRadius: const BorderRadius.only(topRight: Radius.circular(8))))),
                            Positioned(
                              bottom: 0, left: 0,
                              child: Container(width: 24, height: 24, decoration: BoxDecoration(border: Border(bottom: BorderSide(color: colorScheme.primary, width: 4), left: BorderSide(color: colorScheme.primary, width: 4)), borderRadius: const BorderRadius.only(bottomLeft: Radius.circular(8))))),
                            Positioned(
                              bottom: 0, right: 0,
                              child: Container(width: 24, height: 24, decoration: BoxDecoration(border: Border(bottom: BorderSide(color: colorScheme.primary, width: 4), right: BorderSide(color: colorScheme.primary, width: 4)), borderRadius: const BorderRadius.only(bottomRight: Radius.circular(8))))),
                          ],
                        ),
                      ),
                      if (_isProcessingScan)
                        Container(
                          color: Colors.black54,
                          child: const Center(child: CircularProgressIndicator()),
                        ),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 24.0),

              // Attendance History Header
              Text(
                'RINGKASAN KEHADIRAN',
                style: GoogleFonts.plusJakartaSans(
                  fontSize: 14,
                  fontWeight: FontWeight.w600,
                  color: colorScheme.onSurfaceVariant,
                  letterSpacing: 0.5,
                ),
              ),
              const SizedBox(height: 12.0),

              // Attendance list
              if (_isLoadingHistory)
                const Center(child: CircularProgressIndicator())
              else if (_historyList.isEmpty)
                Container(
                  width: double.infinity,
                  padding: const EdgeInsets.all(24.0),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(16.0),
                    border: Border.all(color: colorScheme.outlineVariant),
                  ),
                  child: Center(
                    child: Text(
                      'Tidak ada riwayat kehadiran ditemukan.',
                      style: GoogleFonts.plusJakartaSans(color: colorScheme.onSurfaceVariant),
                    ),
                  ),
                )
              else
                ListView.separated(
                  shrinkWrap: true,
                  physics: const NeverScrollableScrollPhysics(),
                  itemCount: _historyList.length,
                  separatorBuilder: (context, index) => const SizedBox(height: 8.0),
                  itemBuilder: (context, index) {
                    final course = _historyList[index];
                    final String mataKuliah = course['mataKuliah'] ?? '';
                    final String kodeMk = course['kodeMk'] ?? '';
                    final int totalPertemuan = course['totalPertemuan'] ?? 0;
                    final int hadir = course['hadir'] ?? 0;
                    final double persentase = (course['persentaseKehadiran'] as num?)?.toDouble() ?? 0.0;

                    final isLow = persentase < 75.0;

                    return Container(
                      padding: const EdgeInsets.all(12.0),
                      decoration: BoxDecoration(
                        color: Colors.white,
                        borderRadius: BorderRadius.circular(12.0),
                        border: Border.all(color: colorScheme.outlineVariant),
                      ),
                      child: Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Row(
                            children: [
                              Container(
                                width: 40,
                                height: 40,
                                decoration: BoxDecoration(
                                  color: isLow ? colorScheme.errorContainer : colorScheme.surfaceContainer,
                                  borderRadius: BorderRadius.circular(8.0),
                                ),
                                alignment: Alignment.center,
                                child: Text(
                                  kodeMk.isNotEmpty ? kodeMk.substring(0, kodeMk.length > 3 ? 3 : kodeMk.length) : 'MK',
                                  style: TextStyle(
                                    fontSize: 12,
                                    fontWeight: FontWeight.bold,
                                    color: isLow ? colorScheme.error : colorScheme.primary,
                                  ),
                                ),
                              ),
                              const SizedBox(width: 16.0),
                              Column(
                                crossAxisAlignment: CrossAxisAlignment.start,
                                children: [
                                  Text(
                                    mataKuliah,
                                    style: GoogleFonts.plusJakartaSans(fontSize: 14, fontWeight: FontWeight.bold),
                                  ),
                                  const SizedBox(height: 2),
                                  Text(
                                    '$hadir/$totalPertemuan Pertemuan',
                                    style: GoogleFonts.plusJakartaSans(fontSize: 12, color: colorScheme.onSurfaceVariant),
                                  ),
                                ],
                              ),
                            ],
                          ),
                          Row(
                            children: [
                              Text(
                                '${persentase.round()}%',
                                style: GoogleFonts.plusJakartaSans(
                                  fontSize: 14,
                                  fontWeight: FontWeight.bold,
                                  color: isLow ? colorScheme.error : const Color(0xFF146c2e),
                                ),
                              ),
                              const SizedBox(width: 4.0),
                              Icon(
                                isLow ? Icons.warning : Icons.check_circle,
                                size: 16,
                                color: isLow ? colorScheme.error : const Color(0xFF146c2e),
                              ),
                            ],
                          ),
                        ],
                      ),
                    );
                  },
                ),
            ],
          ),
        ),
      ),
    );
  }
}