import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';
import '../../services/api_client.dart';

class SiakadPaymentMethodPage extends StatefulWidget {
  const SiakadPaymentMethodPage({super.key});

  @override
  State<SiakadPaymentMethodPage> createState() => _SiakadPaymentMethodPageState();
}

class _SiakadPaymentMethodPageState extends State<SiakadPaymentMethodPage> {
  String? _selectedMethod;
  bool _isLoading = false;

  void _processPayment(Map<String, dynamic> tagihan) async {
    setState(() => _isLoading = true);

    try {
      final response = await ApiClient().post('/mahasiswa/tagihan/${tagihan['id']}/request-va', null);
      final body = jsonDecode(response.body);

      if (response.statusCode == 200 || response.statusCode == 201) {
        final data = body['data'];
        if (!mounted) return;
        setState(() => _isLoading = false);

        Navigator.pushNamed(
          context,
          '/payment-detail',
          arguments: {
            'tagihan': tagihan,
            'vaNumber': data['vaNumber'] ?? '880108210801001',
            'bank': _selectedMethod == 'bca_va' ? 'BCA Virtual Account' :
                    _selectedMethod == 'bni_va' ? 'BNI Virtual Account' : 'Mandiri Virtual Account',
            'nominal': data['nominal'] ?? tagihan['nominal'],
          },
        );
      } else {
        if (!mounted) return;
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(
            content: Text(body['message'] ?? 'Gagal membuat Virtual Account'),
            backgroundColor: Colors.red,
          ),
        );
      }
    } catch (e) {
      if (!mounted) return;
      setState(() => _isLoading = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          content: Text('Terjadi kesalahan koneksi: $e'),
          backgroundColor: Colors.red,
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final tagihan = ModalRoute.of(context)?.settings.arguments as Map<String, dynamic>?;

    if (tagihan == null) {
      return Scaffold(
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              const Text('Data tagihan tidak ditemukan.'),
              const SizedBox(height: 16),
              ElevatedButton(
                onPressed: () => Navigator.pop(context),
                child: const Text('Kembali'),
              ),
            ],
          ),
        ),
      );
    }

    final nominal = tagihan['nominal'] ?? 0;
    final jenis = tagihan['jenisTagihan'] ?? 'UKT';
    final semester = tagihan['semesterTipe'] ?? 'GANJIL';
    final tahun = tagihan['tahunAkademik'] ?? '2025/2026';

    return Scaffold(
      backgroundColor: colorScheme.surface,
      appBar: PreferredSize(
        preferredSize: const Size.fromHeight(56.0),
        child: _PaymentAppBar(colorScheme: colorScheme),
      ),
      body: SafeArea(
        child: Stack(
          children: [
            SingleChildScrollView(
              padding: const EdgeInsets.only(left: 16.0, right: 16.0, top: 16.0, bottom: 140.0),
              child: Center(
                child: Container(
                  constraints: const BoxConstraints(maxWidth: 1280),
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      // Billing Summary
                      Container(
                        padding: const EdgeInsets.all(16.0),
                        decoration: BoxDecoration(
                          color: Colors.white,
                          borderRadius: BorderRadius.circular(12.0),
                          border: Border.all(color: colorScheme.outlineVariant),
                        ),
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Column(
                                  crossAxisAlignment: CrossAxisAlignment.start,
                                  children: [
                                    Text(
                                      'Kategori Tagihan',
                                      style: GoogleFonts.plusJakartaSans(
                                        fontSize: 12,
                                        color: colorScheme.onSurfaceVariant,
                                      ),
                                    ),
                                    const SizedBox(height: 4),
                                    Text(
                                      '$jenis Semester $semester TA $tahun',
                                      style: GoogleFonts.plusJakartaSans(
                                        fontSize: 16,
                                        fontWeight: FontWeight.bold,
                                      ),
                                    ),
                                  ],
                                ),
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
                                  decoration: BoxDecoration(
                                    color: colorScheme.secondaryContainer,
                                    borderRadius: BorderRadius.circular(8.0),
                                  ),
                                  child: Text(
                                    'Akademik',
                                    style: GoogleFonts.plusJakartaSans(
                                      fontSize: 11,
                                      fontWeight: FontWeight.w600,
                                      color: colorScheme.primary,
                                    ),
                                  ),
                                ),
                              ],
                            ),
                            const Divider(height: 32),
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Text(
                                  'Total Pembayaran',
                                  style: GoogleFonts.plusJakartaSans(
                                    fontSize: 14,
                                    color: colorScheme.onSurfaceVariant,
                                  ),
                                ),
                                Text(
                                  'Rp ${nominal.toString().replaceAllMapped(RegExp(r'(\d{1,3})(?=(\d{3})+(?!\d))'), (Match m) => '${m[1]}.')}',
                                  style: GoogleFonts.plusJakartaSans(
                                    fontSize: 18,
                                    fontWeight: FontWeight.bold,
                                    color: colorScheme.primary,
                                  ),
                                ),
                              ],
                            ),
                          ],
                        ),
                      ),
                      const SizedBox(height: 24.0),

                      // Virtual Account Group
                      _buildGroupTitle('Virtual Account (VA)', colorScheme),
                      const SizedBox(height: 16.0),
                      _buildPaymentCard(
                        id: 'bca_va',
                        logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuA8ug5202KKINXXn7qriiwvuDBFAWodVso-FWYdf8WVGk-EDOD2V8_p-wp1uvGWcbwywrgqHfN9c1204cnX1KWsMRBgqfKUr2sby84L36Hk4FNWQ4bMz8oU3RI8iqHxPMlPXyIeBHWtPjyQ4PHiCFtObztp6bEMcdSThYInlgKKxw7HXM9dhZIVqIGMCXarip-DgF-axFksPaK35uuNfaimSKWx42KCChcdTPEQ0nanXGFy0fc9nyU_iP8zPfA5gvSbRRFo7EvG7rA',
                        title: 'BCA Virtual Account',
                        colorScheme: colorScheme,
                      ),
                      const SizedBox(height: 8.0),
                      _buildPaymentCard(
                        id: 'bni_va',
                        logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuABd962CLQjJmR_GWNYY2dklhxvGcPhTb36FDqAR2r_dcunkhWhPOywi42TT6V8EmuJbZl6MvYmWp2NqTaReLcUbnz7ud-VUi6912sSgKFjTmFn-PovkMJewmt-XfehlyLrNXPH3pCz2rHHIP0kjFZAaVrjUrul5n6RyIsrWPq7HTs1okmYyJiEmf2v-ah-kE0eAmU32rOba_tSKGV9T5Yvss_Tn4TK9XOIuctS_uBr1cXiD6qzc2ghkcYRb5yr88wCj7ASykn2Csg',
                        title: 'BNI Virtual Account',
                        colorScheme: colorScheme,
                      ),
                      const SizedBox(height: 8.0),
                      _buildPaymentCard(
                        id: 'mandiri_va',
                        logoUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuBXPaRRHSj_tbWvfAQ1vV2COq37QNx3Zb0tSEzS_YLcvIV9R5ejBKVOfgKnPIVH-OQ7PvrdxBqZaOfT6ZPlOKpXbjsPrXhSp3klFp_SzoAlWMQTduRJBN2h7x2meOjHQxNqI0NPyCbd3diBUqCGOcCDQIzZK703jFQReY1fWz4aJYfVEpGLkN66C4E7AVvvc-0AN62Hsag7vZhfTFBZt176CRt9avKL-opaI8TsvyEgfoSGi8CD9EpA5QrBWhdp5oA2vl7KUkObLac',
                        title: 'Mandiri Virtual Account',
                        colorScheme: colorScheme,
                      ),
                    ],
                  ),
                ),
              ),
            ),
            if (_isLoading)
              Container(
                color: Colors.black26,
                child: const Center(child: CircularProgressIndicator()),
              ),
            Positioned(
              bottom: 0,
              left: 0,
              right: 0,
              child: _StickyFooter(
                colorScheme: colorScheme,
                onPressed: _selectedMethod != null && !_isLoading
                    ? () => _processPayment(tagihan)
                    : null,
              ),
            ),
          ],
        ),
      ),
    );
  }

  Widget _buildGroupTitle(String title, ColorScheme colorScheme) {
    return Text(
      title.toUpperCase(),
      style: GoogleFonts.plusJakartaSans(
        fontSize: 12,
        fontWeight: FontWeight.w600,
        color: colorScheme.onSurfaceVariant,
        letterSpacing: 0.5,
      ),
    );
  }

  Widget _buildPaymentCard({
    required String id,
    required String logoUrl,
    required String title,
    required ColorScheme colorScheme,
  }) {
    final isSelected = _selectedMethod == id;

    return InkWell(
      onTap: () {
        setState(() {
          _selectedMethod = id;
        });
      },
      borderRadius: BorderRadius.circular(12.0),
      child: AnimatedContainer(
        duration: const Duration(milliseconds: 200),
        padding: const EdgeInsets.all(16.0),
        decoration: BoxDecoration(
          color: isSelected ? const Color(0xFFF5F3F3) : colorScheme.surface,
          borderRadius: BorderRadius.circular(12.0),
          border: Border.all(
            color: isSelected ? colorScheme.primary : colorScheme.outlineVariant,
            width: isSelected ? 2.0 : 1.0,
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              children: [
                Container(
                  width: 48,
                  height: 32,
                  padding: const EdgeInsets.all(4.0),
                  decoration: BoxDecoration(
                    color: Colors.white,
                    borderRadius: BorderRadius.circular(4.0),
                    border: Border.all(color: colorScheme.outlineVariant),
                  ),
                  child: Image.network(
                    logoUrl,
                    fit: BoxFit.contain,
                    errorBuilder: (context, error, stackTrace) =>
                        const Icon(Icons.credit_card, size: 16),
                  ),
                ),
                const SizedBox(width: 16.0),
                Text(
                  title,
                  style: GoogleFonts.plusJakartaSans(
                    fontSize: 14,
                    fontWeight: FontWeight.w600,
                  ),
                ),
              ],
            ),
            Container(
              width: 20,
              height: 20,
              decoration: BoxDecoration(
                shape: BoxShape.circle,
                border: Border.all(
                  color: isSelected ? colorScheme.primary : colorScheme.outline,
                  width: 2.0,
                ),
              ),
              child: isSelected
                  ? Center(
                      child: Container(
                        width: 10,
                        height: 10,
                        decoration: BoxDecoration(
                          color: colorScheme.primary,
                          shape: BoxShape.circle,
                        ),
                      ),
                    )
                  : null,
            ),
          ],
        ),
      ),
    );
  }
}

class _PaymentAppBar extends StatelessWidget {
  final ColorScheme colorScheme;
  const _PaymentAppBar({required this.colorScheme});

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: colorScheme.surface,
        border: Border(
          bottom: BorderSide(color: colorScheme.outlineVariant, width: 1.0),
        ),
      ),
      padding: const EdgeInsets.symmetric(horizontal: 16.0),
      child: Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            children: [
              IconButton(
                icon: const Icon(Icons.arrow_back),
                color: colorScheme.onSurface,
                onPressed: () => Navigator.pop(context),
              ),
              const SizedBox(width: 8.0),
              Text(
                'Pilih Metode Pembayaran',
                style: GoogleFonts.plusJakartaSans(
                  fontSize: 18,
                  fontWeight: FontWeight.bold,
                  color: colorScheme.primary,
                ),
              ),
            ],
          ),
          Icon(Icons.school, color: colorScheme.primary),
        ],
      ),
    );
  }
}

class _StickyFooter extends StatelessWidget {
  final ColorScheme colorScheme;
  final VoidCallback? onPressed;

  const _StickyFooter({required this.colorScheme, this.onPressed});

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(16.0),
      decoration: BoxDecoration(
        color: colorScheme.surface,
        border: Border(top: BorderSide(color: colorScheme.outlineVariant)),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withValues(alpha: 0.05),
            blurRadius: 12,
            offset: const Offset(0, -4),
          ),
        ],
      ),
      child: Center(
        child: Container(
          constraints: const BoxConstraints(maxWidth: 1280),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              SizedBox(
                width: double.infinity,
                child: ElevatedButton(
                  onPressed: onPressed,
                  style: ElevatedButton.styleFrom(
                    backgroundColor: colorScheme.primary,
                    foregroundColor: colorScheme.onPrimary,
                    disabledBackgroundColor: colorScheme.primary.withValues(alpha: 0.5),
                    disabledForegroundColor: colorScheme.onPrimary.withValues(alpha: 0.5),
                    padding: const EdgeInsets.symmetric(vertical: 16.0),
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(12.0),
                    ),
                    elevation: 0,
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.center,
                    children: [
                      Text(
                        'Lanjutkan Pembayaran',
                        style: GoogleFonts.plusJakartaSans(
                          fontSize: 14,
                          fontWeight: FontWeight.bold,
                        ),
                      ),
                      const SizedBox(width: 8.0),
                      const Icon(Icons.arrow_forward, size: 16),
                    ],
                  ),
                ),
              ),
              const SizedBox(height: 8),
              Text(
                'Transaksi aman & terenkripsi oleh SIAKAD Security Hub',
                style: GoogleFonts.plusJakartaSans(
                  fontSize: 11,
                  color: colorScheme.onSurfaceVariant,
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }
}
