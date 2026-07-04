import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:image_picker/image_picker.dart';
import '../../services/api_client.dart';

class SiakadProfilePage extends StatefulWidget {
  const SiakadProfilePage({super.key});

  @override
  State<SiakadProfilePage> createState() => _SiakadProfilePageState();
}

class _SiakadProfilePageState extends State<SiakadProfilePage> {
  Map<String, dynamic>? _profileData;
  bool _isLoading = true;

  @override
  void initState() {
    super.initState();
    _loadProfile();
  }

  Future<void> _loadProfile() async {
    if (!mounted) return;
    setState(() {
      _isLoading = true;
    });

    try {
      final res = await ApiClient().get('/auth/me');
      if (res.statusCode == 200 || res.statusCode == 201) {
        final Map<String, dynamic> resBody = jsonDecode(res.body);
        if (mounted) {
          setState(() {
            _profileData = resBody['data'];
            _isLoading = false;
          });
        }
      } else {
        if (mounted) {
          setState(() {
            _isLoading = false;
          });
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Gagal memuat profil'), backgroundColor: Colors.red),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() {
          _isLoading = false;
        });
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Koneksi bermasalah: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  Future<void> _handleUploadPhoto() async {
    final picker = ImagePicker();
    try {
      final image = await picker.pickImage(source: ImageSource.gallery);
      if (image == null) return;

      setState(() => _isLoading = true);
      final bytes = await image.readAsBytes();
      final response = await ApiClient().uploadFile(
        '/users/profile-picture',
        bytes,
        image.name,
      );

      if (response.statusCode == 200 || response.statusCode == 201) {
        if (mounted) {
          ScaffoldMessenger.of(context).showSnackBar(
            const SnackBar(content: Text('Foto profil berhasil diperbarui'), backgroundColor: Colors.green),
          );
        }
        _loadProfile();
      } else {
        final resBody = jsonDecode(response.body);
        if (mounted) {
          setState(() => _isLoading = false);
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(resBody['message'] ?? 'Gagal mengunggah foto'), backgroundColor: Colors.red),
          );
        }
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

  void _showEditProfileBottomSheet() {
    final emailController = TextEditingController(text: _profileData?['email']);
    final teleponController = TextEditingController(text: _profileData?['mahasiswa']?['telepon']);
    final tempatLahirController = TextEditingController(text: _profileData?['mahasiswa']?['tempatLahir']);
    final tanggalLahirController = TextEditingController(text: _profileData?['mahasiswa']?['tanggalLahir'] != null 
        ? _profileData!['mahasiswa']['tanggalLahir'].toString().substring(0, 10) 
        : "");
    String selectedGender = _profileData?['mahasiswa']?['jenisKelamin'] ?? 'Laki-laki';
    if (selectedGender != 'Laki-laki' && selectedGender != 'Perempuan') {
      selectedGender = 'Laki-laki';
    }
    final agamaController = TextEditingController(text: _profileData?['mahasiswa']?['agama']);

    showModalBottomSheet(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.white,
      shape: const RoundedRectangleBorder(
        borderRadius: BorderRadius.vertical(top: Radius.circular(20)),
      ),
      builder: (context) {
        return StatefulBuilder(
          builder: (context, setModalState) {
            return Padding(
              padding: EdgeInsets.only(
                bottom: MediaQuery.of(context).viewInsets.bottom,
                left: 20,
                right: 20,
                top: 20,
              ),
              child: SingleChildScrollView(
                child: Column(
                  mainAxisSize: MainAxisSize.min,
                  crossAxisAlignment: CrossAxisAlignment.stretch,
                  children: [
                    Center(
                      child: Container(
                        width: 50,
                        height: 5,
                        decoration: BoxDecoration(
                          color: Colors.grey[300],
                          borderRadius: BorderRadius.circular(10),
                        ),
                      ),
                    ),
                    const SizedBox(height: 20),
                    Text(
                      'Edit Profil',
                      style: TextStyle(
                        fontSize: 20,
                        fontWeight: FontWeight.bold,
                        color: Theme.of(context).colorScheme.primary,
                      ),
                    ),
                    const SizedBox(height: 20),
                    TextField(
                      controller: emailController,
                      decoration: const InputDecoration(
                        labelText: 'Email',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: teleponController,
                      decoration: const InputDecoration(
                        labelText: 'Nomor Telepon',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: tempatLahirController,
                      decoration: const InputDecoration(
                        labelText: 'Tempat Lahir',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 16),
                    InkWell(
                      onTap: () async {
                        final pickedDate = await showDatePicker(
                          context: context,
                          initialDate: DateTime.now().subtract(const Duration(days: 365 * 20)),
                          firstDate: DateTime(1970),
                          lastDate: DateTime.now(),
                        );
                        if (pickedDate != null) {
                          setModalState(() {
                            tanggalLahirController.text = pickedDate.toIso8601String().substring(0, 10);
                          });
                        }
                      },
                      child: IgnorePointer(
                        child: TextField(
                          controller: tanggalLahirController,
                          decoration: const InputDecoration(
                            labelText: 'Tanggal Lahir',
                            border: OutlineInputBorder(),
                            suffixIcon: Icon(Icons.calendar_today),
                          ),
                        ),
                      ),
                    ),
                    const SizedBox(height: 16),
                    DropdownButtonFormField<String>(
                      value: selectedGender,
                      decoration: const InputDecoration(
                        labelText: 'Jenis Kelamin',
                        border: OutlineInputBorder(),
                      ),
                      items: const [
                        DropdownMenuItem(value: 'Laki-laki', child: Text('Laki-laki')),
                        DropdownMenuItem(value: 'Perempuan', child: Text('Perempuan')),
                      ],
                      onChanged: (val) {
                        if (val != null) {
                          setModalState(() {
                            selectedGender = val;
                          });
                        }
                      },
                    ),
                    const SizedBox(height: 16),
                    TextField(
                      controller: agamaController,
                      decoration: const InputDecoration(
                        labelText: 'Agama',
                        border: OutlineInputBorder(),
                      ),
                    ),
                    const SizedBox(height: 24),
                    ElevatedButton(
                      onPressed: () async {
                        Navigator.pop(context);
                        setState(() => _isLoading = true);
                        try {
                          final body = {
                            'email': emailController.text.trim(),
                            'telepon': teleponController.text.trim(),
                            'tempatLahir': tempatLahirController.text.trim(),
                            'tanggalLahir': tanggalLahirController.text.isNotEmpty 
                                ? '${tanggalLahirController.text}T00:00:00.000Z' 
                                : null,
                            'jenisKelamin': selectedGender,
                            'agama': agamaController.text.trim(),
                          };
                          final res = await ApiClient().put('/users/profile', body);
                          if (res.statusCode == 200 || res.statusCode == 201) {
                            if (mounted) {
                              ScaffoldMessenger.of(context).showSnackBar(
                                const SnackBar(content: Text('Profil berhasil diperbarui'), backgroundColor: Colors.green),
                              );
                            }
                            _loadProfile();
                          } else {
                            final resBody = jsonDecode(res.body);
                            if (mounted) {
                              setState(() => _isLoading = false);
                              ScaffoldMessenger.of(context).showSnackBar(
                                SnackBar(content: Text(resBody['message'] ?? 'Gagal memperbarui profil'), backgroundColor: Colors.red),
                              );
                            }
                          }
                        } catch (e) {
                          if (mounted) {
                            setState(() => _isLoading = false);
                            ScaffoldMessenger.of(context).showSnackBar(
                              SnackBar(content: Text('Terjadi kesalahan: $e'), backgroundColor: Colors.red),
                            );
                          }
                        }
                      },
                      style: ElevatedButton.styleFrom(
                        backgroundColor: Theme.of(context).colorScheme.primary,
                        foregroundColor: Colors.white,
                        padding: const EdgeInsets.symmetric(vertical: 16),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8)),
                      ),
                      child: const Text('Simpan Perubahan'),
                    ),
                    const SizedBox(height: 20),
                  ],
                ),
              ),
            );
          },
        );
      },
    );
  }

  void _handleGantiPassword() async {
    final email = _profileData?['email'];
    if (email == null || email.toString().isEmpty) {
      ScaffoldMessenger.of(context).showSnackBar(
        const SnackBar(content: Text('Email profil tidak valid'), backgroundColor: Colors.red),
      );
      return;
    }

    setState(() => _isLoading = true);
    try {
      final res = await ApiClient().post('/auth/forgot-password', {'email': email});
      if (res.statusCode == 200 || res.statusCode == 201) {
        if (mounted) {
          setState(() => _isLoading = false);
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text('Kode OTP dikirim ke $email'), backgroundColor: Colors.green),
          );
          Navigator.pushNamed(context, '/otp', arguments: email);
        }
      } else {
        final body = jsonDecode(res.body);
        if (mounted) {
          setState(() => _isLoading = false);
          ScaffoldMessenger.of(context).showSnackBar(
            SnackBar(content: Text(body['message'] ?? 'Gagal meminta OTP'), backgroundColor: Colors.red),
          );
        }
      }
    } catch (e) {
      if (mounted) {
        setState(() => _isLoading = false);
        ScaffoldMessenger.of(context).showSnackBar(
          SnackBar(content: Text('Kesalahan koneksi: $e'), backgroundColor: Colors.red),
        );
      }
    }
  }

  void _handleLogout() async {
    final confirm = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        title: const Text('Logout'),
        content: const Text('Apakah Anda yakin ingin keluar dari aplikasi?'),
        actions: [
          TextButton(onPressed: () => Navigator.pop(context, false), child: const Text('Batal')),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            style: TextButton.styleFrom(foregroundColor: Colors.red),
            child: const Text('Keluar'),
          ),
        ],
      ),
    );

    if (confirm != true) return;

    setState(() => _isLoading = true);
    try {
      await ApiClient().post('/auth/logout', null);
    } catch (_) {}

    await ApiClient().clearToken();
    if (mounted) {
      setState(() => _isLoading = false);
      Navigator.pushNamedAndRemoveUntil(context, '/login', (route) => false);
    }
  }

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final isDesktop = MediaQuery.of(context).size.width >= 768;

    if (_isLoading && _profileData == null) {
      return Scaffold(
        backgroundColor: colorScheme.surface,
        body: const Center(child: CircularProgressIndicator()),
      );
    }

    return Scaffold(
      backgroundColor: colorScheme.surface,
      appBar: PreferredSize(
        preferredSize: const Size.fromHeight(64.0),
        child: _ProfileAppBar(
          colorScheme: colorScheme,
          photoUrl: _profileData?['fotoProfil'],
        ),
      ),
      body: Stack(
        children: [
          SafeArea(
            child: SingleChildScrollView(
              padding: EdgeInsets.symmetric(
                horizontal: isDesktop ? 40.0 : 16.0,
                vertical: 24.0,
              ),
              child: Center(
                child: Container(
                  constraints: const BoxConstraints(maxWidth: 1280),
                  child: Column(
                    children: [
                      _ProfileHeaderSection(
                        colorScheme: colorScheme,
                        isDesktop: isDesktop,
                        userData: _profileData,
                        onEditProfile: _showEditProfileBottomSheet,
                        onUploadPhoto: _handleUploadPhoto,
                      ),
                      const SizedBox(height: 24.0),
                      _BentoGridSections(
                        colorScheme: colorScheme,
                        isDesktop: isDesktop,
                        userData: _profileData,
                        onGantiPassword: _handleGantiPassword,
                        onLogout: _handleLogout,
                      ),
                      const SizedBox(height: 32.0),
                      const _SystemFooter(),
                      if (!isDesktop)
                        const SizedBox(height: 80.0),
                    ],
                  ),
                ),
              ),
            ),
          ),
          if (_isLoading)
            Container(
              color: Colors.black.withOpacity(0.3),
              child: const Center(child: CircularProgressIndicator()),
            ),
        ],
      ),
    );
  }
}

// ==========================================
// SUB-WIDGET: AppBar
// ==========================================
class _ProfileAppBar extends StatelessWidget {
  final ColorScheme colorScheme;
  final String? photoUrl;

  const _ProfileAppBar({required this.colorScheme, this.photoUrl});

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
              Container(
                width: 32,
                height: 32,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(color: colorScheme.outlineVariant),
                ),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(100),
                  child: photoUrl != null && photoUrl!.isNotEmpty
                      ? Image.network(
                          photoUrl!,
                          fit: BoxFit.cover,
                          errorBuilder: (context, error, stackTrace) =>
                              const Icon(Icons.person, size: 18),
                        )
                      : const Icon(Icons.person, size: 18),
                ),
              ),
              const SizedBox(width: 12.0),
              Text(
                'SIAKAD Mobile',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                  color: colorScheme.primary,
                ),
              ),
            ],
          ),
          IconButton(
            icon: const Icon(Icons.notifications_outlined),
            color: colorScheme.primary,
            onPressed: () {},
          ),
        ],
      ),
    );
  }
}

// ==========================================
// SUB-WIDGET: Profile Header Card
// ==========================================
class _ProfileHeaderSection extends StatelessWidget {
  final ColorScheme colorScheme;
  final bool isDesktop;
  final Map<String, dynamic>? userData;
  final VoidCallback onEditProfile;
  final VoidCallback onUploadPhoto;

  const _ProfileHeaderSection({
    required this.colorScheme,
    required this.isDesktop,
    required this.userData,
    required this.onEditProfile,
    required this.onUploadPhoto,
  });

  @override
  Widget build(BuildContext context) {
    final photoUrl = userData?['fotoProfil'];
    final nama = userData?['namaLengkap'] ?? 'Ahmad Fauzi';
    final nim = userData?['mahasiswa']?['nim'] ?? '20210801001';
    final prodi = userData?['mahasiswa']?['prodi'] ?? 'Teknik Informatika';

    return Container(
      padding: const EdgeInsets.all(24.0),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: colorScheme.outlineVariant),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      child: Flex(
        direction: isDesktop ? Axis.horizontal : Axis.vertical,
        crossAxisAlignment: isDesktop ? CrossAxisAlignment.start : CrossAxisAlignment.center,
        children: [
          Stack(
            children: [
              Container(
                width: isDesktop ? 160 : 128,
                height: isDesktop ? 160 : 128,
                decoration: BoxDecoration(
                  shape: BoxShape.circle,
                  border: Border.all(
                    color: colorScheme.primaryContainer.withOpacity(0.2),
                    width: 4,
                  ),
                ),
                padding: const EdgeInsets.all(4.0),
                child: ClipRRect(
                  borderRadius: BorderRadius.circular(100),
                  child: photoUrl != null && photoUrl.toString().isNotEmpty
                      ? Image.network(
                          photoUrl.toString(),
                          fit: BoxFit.cover,
                          errorBuilder: (context, error, stackTrace) =>
                              const Icon(Icons.account_circle, size: 80),
                        )
                      : const Icon(Icons.account_circle, size: 80),
                ),
              ),
              Positioned(
                bottom: 8,
                right: 8,
                child: Container(
                  width: 36,
                  height: 36,
                  decoration: BoxDecoration(
                    color: colorScheme.primary,
                    shape: BoxShape.circle,
                    boxShadow: [
                      BoxShadow(
                        color: Colors.black.withOpacity(0.2),
                        blurRadius: 4,
                        offset: const Offset(0, 2),
                      ),
                    ],
                  ),
                  child: IconButton(
                    icon: const Icon(Icons.photo_camera, size: 16),
                    color: colorScheme.onPrimary,
                    onPressed: onUploadPhoto,
                  ),
                ),
              ),
            ],
          ),
          SizedBox(width: isDesktop ? 32.0 : 0, height: isDesktop ? 0 : 24.0),
          Expanded(
            flex: isDesktop ? 1 : 0,
            child: Column(
              crossAxisAlignment: isDesktop ? CrossAxisAlignment.start : CrossAxisAlignment.center,
              children: [
                Text(
                  nama,
                  style: TextStyle(
                    fontSize: 24,
                    fontWeight: FontWeight.bold,
                    color: colorScheme.onSurface,
                  ),
                ),
                Text(
                  'NIM: $nim',
                  style: TextStyle(fontSize: 16, color: colorScheme.secondary),
                ),
                Padding(
                  padding: const EdgeInsets.only(top: 8.0),
                  child: Container(
                    padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 4.0),
                    decoration: BoxDecoration(
                      color: colorScheme.primaryContainer.withOpacity(0.1),
                      borderRadius: BorderRadius.circular(100),
                    ),
                    child: Row(
                      mainAxisSize: MainAxisSize.min,
                      children: [
                        Icon(Icons.school, size: 14, color: colorScheme.primary),
                        const SizedBox(width: 8.0),
                        Text(
                          prodi,
                          style: TextStyle(
                            fontSize: 12,
                            fontWeight: FontWeight.bold,
                            color: colorScheme.primary,
                          ),
                        ),
                      ],
                    ),
                  ),
                ),
                const SizedBox(height: 24.0),
                Row(
                  mainAxisAlignment: isDesktop ? MainAxisAlignment.start : MainAxisAlignment.center,
                  children: [
                    ElevatedButton.icon(
                      onPressed: onEditProfile,
                      icon: const Icon(Icons.edit, size: 14),
                      label: const Text('Edit Profil'),
                      style: ElevatedButton.styleFrom(
                        backgroundColor: colorScheme.primary,
                        foregroundColor: colorScheme.onPrimary,
                        padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 12.0),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8.0)),
                      ),
                    ),
                    const SizedBox(width: 12.0),
                    OutlinedButton(
                      onPressed: () {},
                      style: OutlinedButton.styleFrom(
                        side: BorderSide(color: colorScheme.primary),
                        foregroundColor: colorScheme.primary,
                        padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 12.0),
                        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8.0)),
                      ),
                      child: const Text('Bagikan QR'),
                    ),
                  ],
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// ==========================================
// SUB-WIDGET: Bento Grid Layout Engine
// ==========================================
class _BentoGridSections extends StatelessWidget {
  final ColorScheme colorScheme;
  final bool isDesktop;
  final Map<String, dynamic>? userData;
  final VoidCallback onGantiPassword;
  final VoidCallback onLogout;

  const _BentoGridSections({
    required this.colorScheme,
    required this.isDesktop,
    required this.userData,
    required this.onGantiPassword,
    required this.onLogout,
  });

  String _getMonthName(int month) {
    const months = [
      'Januari', 'Februari', 'Maret', 'April', 'Mei', 'Juni',
      'Juli', 'Agustus', 'September', 'Oktober', 'November', 'Desember'
    ];
    if (month >= 1 && month <= 12) return months[month - 1];
    return '';
  }

  Color getStatusBgColor(String status) {
    if (status == 'AKTIF') return const Color(0xFFD1FAE5);
    if (status == 'CUTI') return const Color(0xFFFEF3C7);
    return const Color(0xFFF3F4F6);
  }

  Color getStatusTextColor(String status) {
    if (status == 'AKTIF') return const Color(0xFF047857);
    if (status == 'CUTI') return const Color(0xFFD97706);
    return const Color(0xFF4B5563);
  }

  @override
  Widget build(BuildContext context) {
    if (isDesktop) {
      return Column(
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(flex: 4, child: _buildAcademicStatusCard()),
              const SizedBox(width: 16.0),
              Expanded(flex: 8, child: _buildPersonalDataCard()),
            ],
          ),
          const SizedBox(height: 16.0),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(flex: 6, child: _buildContactInfoCard()),
              const SizedBox(width: 16.0),
              Expanded(flex: 6, child: _buildAccountSettingsCard()),
            ],
          ),
        ],
      );
    } else {
      return Column(
        children: [
          _buildAcademicStatusCard(),
          const SizedBox(height: 16.0),
          _buildPersonalDataCard(),
          const SizedBox(height: 16.0),
          _buildContactInfoCard(),
          const SizedBox(height: 16.0),
          _buildAccountSettingsCard(),
        ],
      );
    }
  }

  Widget _buildAcademicStatusCard() {
    final angkatanVal = userData?['mahasiswa']?['angkatan'];
    final int angkatan = angkatanVal is num ? angkatanVal.toInt() : 2021;
    final status = userData?['mahasiswa']?['statusAkademik'] ?? 'AKTIF';
    
    final now = DateTime.now();
    int semester = (now.year - angkatan) * 2;
    if (now.month >= 8 || now.month <= 1) {
      semester += 1;
    }
    if (semester <= 0) semester = 1;

    return Container(
      height: isDesktop ? 220 : null,
      padding: const EdgeInsets.all(16.0),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: colorScheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        children: [
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            children: [
              Container(
                padding: const EdgeInsets.all(8.0),
                decoration: BoxDecoration(
                  color: colorScheme.primaryContainer.withOpacity(0.1),
                  borderRadius: BorderRadius.circular(8.0),
                ),
                child: Icon(Icons.analytics, color: colorScheme.primary),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 4.0),
                decoration: BoxDecoration(
                  color: getStatusBgColor(status),
                  borderRadius: BorderRadius.circular(100),
                ),
                child: Text(
                  status,
                  style: TextStyle(
                    fontSize: 11,
                    fontWeight: FontWeight.bold,
                    color: getStatusTextColor(status),
                  ),
                ),
              ),
            ],
          ),
          if (!isDesktop) const SizedBox(height: 24.0),
          Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'STATUS AKADEMIK',
                style: TextStyle(
                  fontSize: 12,
                  color: colorScheme.secondary,
                  letterSpacing: -0.5,
                ),
              ),
              const SizedBox(height: 4.0),
              Text(
                'Semester $semester',
                style: TextStyle(
                  fontSize: 20,
                  fontWeight: FontWeight.bold,
                  color: colorScheme.onSurface,
                ),
              ),
              Padding(
                padding: const EdgeInsets.only(top: 4.0),
                child: Text(
                  'Angkatan $angkatan',
                  style: const TextStyle(fontSize: 14, color: Colors.grey),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildPersonalDataCard() {
    final nama = userData?['namaLengkap'] ?? 'Ahmad Fauzi';
    final tempat = userData?['mahasiswa']?['tempatLahir'] ?? 'Jakarta';
    final tglStr = userData?['mahasiswa']?['tanggalLahir'];
    String tglFormatted = '';
    if (tglStr != null && tglStr.toString().isNotEmpty) {
      try {
        DateTime dt = DateTime.parse(tglStr.toString());
        tglFormatted = '${dt.day} ${_getMonthName(dt.month)} ${dt.year}';
      } catch (_) {
        tglFormatted = tglStr.toString();
      }
    }
    final ttl = tglFormatted.isNotEmpty ? '$tempat, $tglFormatted' : tempat;
    final jenisKelamin = userData?['mahasiswa']?['jenisKelamin'] ?? 'Laki-laki';
    final agama = userData?['mahasiswa']?['agama'] ?? 'Islam';

    return Container(
      height: isDesktop ? 220 : null,
      padding: const EdgeInsets.all(16.0),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: colorScheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildCardHeader(Icons.person_outline, 'Data Pribadi'),
          const SizedBox(height: 16.0),
          GridView.count(
            crossAxisCount: isDesktop ? 2 : 1,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            childAspectRatio: isDesktop ? 3.5 : 4.5,
            mainAxisSpacing: 12,
            crossAxisSpacing: 24,
            children: [
              _buildInfoItem('Nama Lengkap', nama),
              _buildInfoItem('Tempat/Tanggal Lahir', ttl),
              _buildInfoItem('Jenis Kelamin', jenisKelamin),
              _buildInfoItem('Agama', agama),
            ],
          ),
        ],
      ),
    );
  }

  Widget _buildContactInfoCard() {
    final email = userData?['email'] ?? 'ahmad.fauzi@student.univ.ac.id';
    final telepon = userData?['mahasiswa']?['telepon'] ?? '+62 812-3456-7890';

    return Container(
      padding: const EdgeInsets.all(16.0),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: colorScheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildCardHeader(Icons.contact_mail_outlined, 'Informasi Kontak'),
          const SizedBox(height: 16.0),
          _buildContactRow(
            Icons.alternate_email,
            'Email Kampus',
            email,
          ),
          const SizedBox(height: 16.0),
          _buildContactRow(
            Icons.phone_iphone,
            'Nomor Telepon',
            telepon,
          ),
        ],
      ),
    );
  }

  Widget _buildAccountSettingsCard() {
    return Container(
      padding: const EdgeInsets.all(16.0),
      decoration: BoxDecoration(
        color: Colors.white,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: colorScheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _buildCardHeader(Icons.settings_outlined, 'Pengaturan Akun'),
          const SizedBox(height: 8.0),
          _buildSettingTile(
            Icons.lock_outline,
            'Ganti Password',
            actionWidget: const Icon(Icons.chevron_right, color: Colors.grey),
            onTap: onGantiPassword,
          ),
          _buildSettingTile(
            Icons.translate,
            'Bahasa / Language',
            actionWidget: Row(
              children: [
                Text(
                  'ID (Bahasa)',
                  style: TextStyle(fontSize: 12, color: colorScheme.secondary),
                ),
                const Icon(Icons.chevron_right, color: Colors.grey),
              ],
            ),
            onTap: () {},
          ),
          _buildSettingTile(
            Icons.logout,
            'Logout',
            isError: true,
            actionWidget: Icon(Icons.chevron_right, color: colorScheme.error),
            onTap: onLogout,
          ),
        ],
      ),
    );
  }

  Widget _buildCardHeader(IconData icon, String title) {
    return Container(
      padding: const EdgeInsets.only(bottom: 8.0),
      decoration: BoxDecoration(
        border: Border(bottom: BorderSide(color: colorScheme.outlineVariant)),
      ),
      child: Row(
        children: [
          Icon(icon, color: colorScheme.primary, size: 20),
          const SizedBox(width: 8.0),
          Text(
            title,
            style: TextStyle(
              fontSize: 14,
              fontWeight: FontWeight.bold,
              color: colorScheme.onSurface,
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildInfoItem(String label, String value) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        Text(
          label,
          style: TextStyle(fontSize: 11, color: colorScheme.secondary),
        ),
        const SizedBox(height: 2.0),
        Text(
          value,
          style: TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w200,
            color: colorScheme.onSurface,
          ),
        ),
      ],
    );
  }

  Widget _buildContactRow(IconData icon, String label, String value) {
    return Row(
      children: [
        Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            color: colorScheme.secondaryContainer,
            shape: BoxShape.circle,
          ),
          child: Icon(icon, color: colorScheme.onSecondaryContainer, size: 20),
        ),
        const SizedBox(width: 16.0),
        Expanded(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                label,
                style: TextStyle(fontSize: 11, color: colorScheme.secondary),
              ),
              Text(
                value,
                style: TextStyle(fontSize: 16, color: colorScheme.onSurface),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildSettingTile(
    IconData icon,
    String label, {
    required Widget actionWidget,
    required VoidCallback onTap,
    bool isError = false,
  }) {
    return InkWell(
      onTap: onTap,
      child: Container(
        padding: const EdgeInsets.symmetric(vertical: 12.0),
        decoration: BoxDecoration(
          border: Border(
            bottom: BorderSide(
              color: colorScheme.outlineVariant.withOpacity(0.5),
            ),
          ),
        ),
        child: Row(
          mainAxisAlignment: MainAxisAlignment.spaceBetween,
          children: [
            Row(
              children: [
                Icon(
                  icon,
                  color: isError ? colorScheme.error : colorScheme.secondary,
                  size: 20,
                ),
                const SizedBox(width: 16.0),
                Text(
                  label,
                  style: TextStyle(
                    fontSize: 16,
                    fontWeight: isError ? FontWeight.w200 : FontWeight.normal,
                    color: isError ? colorScheme.error : colorScheme.onSurface,
                  ),
                ),
              ],
            ),
            actionWidget,
          ],
        ),
      ),
    );
  }
}

// ==========================================
// SUB-WIDGET: System Footer Info
// ==========================================
class _SystemFooter extends StatelessWidget {
  const _SystemFooter();

  @override
  Widget build(BuildContext context) {
    return const Column(
      children: [
        Text(
          'SIAKAD MOBILE V2.4.0',
          style: TextStyle(
            fontSize: 11,
            letterSpacing: 1.5,
            color: Colors.grey,
            fontWeight: FontWeight.w500,
          ),
        ),
        Padding(
          padding: EdgeInsets.only(top: 4.0),
          child: Text(
            '© 2023 University Digital Excellence',
            style: TextStyle(fontSize: 11, color: Colors.grey),
          ),
        ),
      ],
    );
  }
}
