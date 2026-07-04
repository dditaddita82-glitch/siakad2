import 'package:flutter/material.dart';

class SiakadAttendanceSessionPage extends StatelessWidget {
  const SiakadAttendanceSessionPage({super.key});

  @override
  Widget build(BuildContext context) {
    final double screenWidth = MediaQuery.of(context).size.width;
    final bool isDesktop = screenWidth >= 1024; // Mengikuti breakpoint lg:

    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.surface,

      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0), // p-container-padding
        child: Center(
          child: Container(
            constraints: const BoxConstraints(maxWidth: 1280), // max-w-7xl
            child: isDesktop
                ? const Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        flex: 4, // lg:col-span-4
                        child: _LeftMetaColumn(),
                      ),
                      SizedBox(width: 32.0), // gap-stack-lg
                      Expanded(
                        flex: 5, // lg:col-span-5
                        child: _MiddleQRColumn(),
                      ),
                      SizedBox(width: 32.0),
                      Expanded(
                        flex: 3, // lg:col-span-3
                        child: _RightFeedColumn(),
                      ),
                    ],
                  )
                : const Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      _LeftMetaColumn(),
                      SizedBox(height: 32.0),
                      _MiddleQRColumn(),
                      SizedBox(height: 32.0),
                      _RightFeedColumn(),
                    ],
                  ),
          ),
        ),
      ),
    );
  }
}

// ==========================================
// COMPONENT: LEFT COLUMN (META & STATUS)
// ==========================================
class _LeftMetaColumn extends StatelessWidget {
  const _LeftMetaColumn();

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Class Info Card
        Container(
          padding: const EdgeInsets.all(24.0),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surfaceContainerLowest,
            borderRadius: BorderRadius.circular(12.0),
            border: Border.all(
              color: Theme.of(context).colorScheme.outlineVariant,
            ),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(
                  horizontal: 12.0,
                  vertical: 4.0,
                ),
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.primaryContainer,
                  borderRadius: BorderRadius.circular(24.0),
                ),
                child: Text(
                  'Active Session',
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.onPrimaryContainer,
                    fontSize: 12.0, // label-lg
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              Padding(
                padding: const EdgeInsets.only(top: 8.0),
                child: Text(
                  'Advanced Database',
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.primary,
                    fontSize: 36.0, // display-lg
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              const Padding(
                padding: EdgeInsets.symmetric(vertical: 16.0),
                child: Divider(),
              ),
              _buildMetaRow(
                context,
                icon: Icons.room,
                label: 'Lab 3 - Computer Science Center',
              ),
              const SizedBox(height: 16.0),
              _buildMetaRow(
                context,
                icon: Icons.schedule,
                label: '08:00 AM - 10:30 AM',
              ),
              const SizedBox(height: 16.0),
              _buildMetaRow(
                context,
                icon: Icons.groups,
                label: 'Capacity: 45 Students',
              ),
            ],
          ),
        ),
        const SizedBox(height: 32.0), // stack-lg
        // Timer & Controls Card
        Container(
          padding: const EdgeInsets.all(24.0),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surfaceContainerLowest,
            borderRadius: BorderRadius.circular(12.0),
            border: Border.all(
              color: Theme.of(context).colorScheme.outlineVariant,
            ),
          ),
          child: Column(
            children: [
              Text(
                'SESSION EXPIRES IN',
                style: TextStyle(
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                  fontSize: 12.0,
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(height: 4.0),
              Text(
                '14:59',
                style: TextStyle(
                  fontSize: 48.0,
                  fontWeight: FontWeight.w900,
                  color: Theme.of(context).colorScheme.primary,
                ),
              ),
              const SizedBox(height: 16.0),
              Container(
                width: double.infinity,
                height: 8.0,
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.surfaceContainerLow,
                  borderRadius: BorderRadius.circular(4.0),
                ),
                child: FractionallySizedBox(
                  alignment: Alignment.centerLeft,
                  widthFactor: 1.0,
                  child: Container(
                    decoration: BoxDecoration(
                      color: Theme.of(context).colorScheme.primary,
                      borderRadius: BorderRadius.circular(4.0),
                    ),
                  ),
                ),
              ),
              const SizedBox(height: 32.0),
              ElevatedButton.icon(
                onPressed: () => _showSuccessModal(context),
                icon: const Icon(Icons.close),
                label: const Text('Close Session'),
                style: ElevatedButton.styleFrom(
                  backgroundColor: Theme.of(context).colorScheme.primary,
                  foregroundColor: Colors.white,
                  minimumSize: const Size.fromHeight(56.0),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12.0),
                  ),
                  textStyle: const TextStyle(
                    fontSize: 18.0,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ),
              const SizedBox(height: 16.0),
              TextButton(
                onPressed: () {},
                style: TextButton.styleFrom(
                  backgroundColor: Theme.of(
                    context,
                  ).colorScheme.surfaceContainerHigh,
                  foregroundColor: Theme.of(context).colorScheme.onSurface,
                  minimumSize: const Size.fromHeight(48.0),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12.0),
                  ),
                  textStyle: const TextStyle(
                    fontSize: 16.0,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                child: const Text('Extend +5 Minutes'),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildMetaRow(
    BuildContext context, {
    required IconData icon,
    required String label,
  }) {
    return Row(
      children: [
        Icon(icon, color: Theme.of(context).colorScheme.onSurfaceVariant),
        const SizedBox(width: 16.0),
        Expanded(
          child: Text(
            label,
            style: TextStyle(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
              fontSize: 16.0, // title-md
            ),
          ),
        ),
      ],
    );
  }

  void _showSuccessModal(BuildContext context) {
    showDialog(
      context: context,
      barrierDismissible: false,
      builder: (context) => const _SuccessModal(),
    );
  }
}

// ==========================================
// COMPONENT: MIDDLE COLUMN (QR CODE GENERATOR)
// ==========================================
class _MiddleQRColumn extends StatelessWidget {
  const _MiddleQRColumn();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(24.0),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerLowest,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
      ),
      child: Column(
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            'Attendance QR Code',
            style: TextStyle(
              color: Theme.of(context).colorScheme.primary,
              fontSize: 22.0, // headline-md
              fontWeight: FontWeight.bold,
            ),
          ),
          Padding(
            padding: const EdgeInsets.only(top: 8.0, bottom: 32.0),
            child: Text(
              'Ask students to scan this code with their SIAKAD mobile app to mark their attendance.',
              textAlign: TextAlign.center,
              style: TextStyle(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
                fontSize: 14.0,
              ),
            ),
          ),
          // QR Box Container
          Container(
            padding: const EdgeInsets.all(24.0),
            decoration: BoxDecoration(
              color: Colors.white,
              borderRadius: BorderRadius.circular(16.0),
              border: Border.all(
                color: Theme.of(context).colorScheme.outlineVariant,
                width: 4.0,
              ),
              boxShadow: [
                BoxShadow(
                  color: Theme.of(
                    context,
                  ).colorScheme.primary.withOpacity(0.15),
                  blurRadius: 20.0,
                ),
              ],
            ),
            child: Image.network(
              'https://lh3.googleusercontent.com/aida-public/AB6AXuA7iBclezXLRvaPGRVVNbS6FkMEwty9vrx5vc9Rrw8MjwOfl4I39sitQxr0_-7BB78gDLo7GI3zX4-JmsUSScsOguK2ghc05-eGgt0gKU9qRhHGkTz-ILOPL42O4j_aOXiWd1QzrryLg8PNsm8NYlwTjSseiCWJMrnOn__e79M7obMO2kkq2AiZnS3vBr38VMSSztcBKZCO6MGFnEi8orh4nD7nQAit3f4DuQejY645HV0Ji_eau0iCPuS0XOoLQVLmIUjQGqvrgqw',
              width: 280.0,
              height: 280.0,
              fit: BoxFit.contain,
            ),
          ),
          const SizedBox(height: 32.0),
          Container(
            padding: const EdgeInsets.symmetric(
              horizontal: 16.0,
              vertical: 8.0,
            ),
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.surfaceContainer,
              borderRadius: BorderRadius.circular(24.0),
            ),
            child: Row(
              mainAxisSize: MainAxisSize.min,
              children: [
                Container(
                  width: 8.0,
                  height: 8.0,
                  decoration: const BoxDecoration(
                    color: Colors.green,
                    shape: BoxShape.circle,
                  ),
                ),
                const SizedBox(width: 8.0),
                Text(
                  'BROADCASTING SESSION ID: AD-DB-2024',
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.onSurface,
                    fontSize: 12.0,
                    fontWeight: FontWeight.bold,
                  ),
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
// COMPONENT: RIGHT COLUMN (LIVE COUNT & RECENT FEED)
// ==========================================
class _RightFeedColumn extends StatelessWidget {
  const _RightFeedColumn();

  @override
  Widget build(BuildContext context) {
    // Record list untuk rendering manifes scan terbaru
    final List<({String name, String nim, String time, String imgId})>
    recentScans = [
      (name: 'Farhan Maulana', nim: '2109010042', time: 'Now', imgId: '4'),
      (name: 'Aisyah Putri', nim: '2109010015', time: '2m ago', imgId: '5'),
      (name: 'Budi Hartono', nim: '2109010008', time: '5m ago', imgId: '6'),
      (name: 'Siti Aminah', nim: '2109010112', time: '7m ago', imgId: '7'),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Live counter Banner
        Container(
          padding: const EdgeInsets.all(24.0),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.primary,
            borderRadius: BorderRadius.circular(12.0),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'ATTENDANCE RECORDED',
                style: TextStyle(
                  color: Colors.white.withOpacity(0.8),
                  fontSize: 12.0,
                  fontWeight: FontWeight.bold,
                  letterSpacing: 0.05,
                ),
              ),
              const SizedBox(height: 4.0),
              Row(
                crossAxisAlignment: CrossAxisAlignment.baseline,
                textBaseline: TextBaseline.alphabetic,
                children: [
                  const Text(
                    '32',
                    style: TextStyle(
                      fontSize: 64.0,
                      fontWeight: FontWeight.w900,
                      color: Colors.white,
                      height: 1.0,
                    ),
                  ),
                  Text(
                    ' / 45',
                    style: TextStyle(
                      fontSize: 20.0,
                      color: Colors.white.withOpacity(0.6),
                    ),
                  ),
                ],
              ),
              const SizedBox(height: 8.0),
              Text(
                '71% Students present',
                style: TextStyle(
                  color: Theme.of(context).colorScheme.primaryFixed,
                  fontSize: 14.0,
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 32.0),
        // Feed Card Container
        Container(
          height: 400.0,
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surfaceContainerLowest,
            borderRadius: BorderRadius.circular(12.0),
            border: Border.all(
              color: Theme.of(context).colorScheme.outlineVariant,
            ),
          ),
          clipBehavior: Clip.antiAlias,
          child: Column(
            children: [
              Container(
                padding: const EdgeInsets.all(24.0),
                color: Theme.of(context).colorScheme.surfaceContainerLow,
                child: const Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      'Recent Scans',
                      style: TextStyle(
                        fontSize: 18.0,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                    Text(
                      'LIVE',
                      style: TextStyle(
                        fontSize: 11.0,
                        color: Colors.purple,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
              Expanded(
                child: ListView.separated(
                  padding: const EdgeInsets.all(16.0),
                  itemCount: recentScans.length,
                  separatorBuilder: (_, __) =>
                      const SizedBox(height: 4.0), // data-density-gap
                  itemBuilder: (context, idx) {
                    final item = recentScans[idx];
                    return Container(
                      padding: const EdgeInsets.all(8.0),
                      decoration: const BoxDecoration(
                        border: Border(
                          left: BorderSide(color: Colors.green, width: 4.0),
                        ),
                      ),
                      child: Row(
                        children: [
                          Container(
                            width: 32.0,
                            height: 32.0,
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              color: Theme.of(
                                context,
                              ).colorScheme.surfaceContainerHigh,
                            ),
                            clipBehavior: Clip.antiAlias,
                            child: Image.network(
                              'http://googleusercontent.com/profile/picture/${item.imgId}',
                              fit: BoxFit.cover,
                            ),
                          ),
                          const SizedBox(width: 16.0),
                          Expanded(
                            child: Column(
                              crossAxisAlignment: CrossAxisAlignment.start,
                              children: [
                                Text(
                                  item.name,
                                  style: const TextStyle(
                                    fontSize: 14.0,
                                    fontWeight: FontWeight.bold,
                                  ),
                                ),
                                Text(
                                  'NIM: ${item.nim}',
                                  style: TextStyle(
                                    fontSize: 11.0,
                                    color: Theme.of(
                                      context,
                                    ).colorScheme.onSurfaceVariant,
                                  ),
                                ),
                              ],
                            ),
                          ),
                          Text(
                            item.time,
                            style: TextStyle(
                              fontSize: 11.0,
                              color: Theme.of(
                                context,
                              ).colorScheme.onSurfaceVariant,
                            ),
                          ),
                        ],
                      ),
                    );
                  },
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }
}

// ==========================================
// COMPONENT: SUCCESS DIALOG OVERLAY MODAL
// ==========================================
class _SuccessModal extends StatelessWidget {
  const _SuccessModal();

  @override
  Widget build(BuildContext context) {
    return Dialog(
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(22.0)),
      child: Padding(
        padding: const EdgeInsets.all(24.0),
        child: Container(
          constraints: const BoxConstraints(maxWidth: 360.0),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              Container(
                width: 80.0,
                height: 80.0,
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.primary,
                  shape: BoxShape.circle,
                ),
                child: const Icon(
                  Icons.check_circle,
                  size: 48.0,
                  color: Colors.white,
                ),
              ),
              const SizedBox(height: 16.0),
              Text(
                'Session Completed',
                style: TextStyle(
                  color: Theme.of(context).colorScheme.primary,
                  fontSize: 22.0,
                  fontWeight: FontWeight.bold,
                ),
              ),
              Padding(
                padding: const EdgeInsets.only(top: 8.0, bottom: 24.0),
                child: Text(
                  'Attendance data for Advanced Database has been synced to the academic server.',
                  textAlign: TextAlign.center,
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.onSurfaceVariant,
                    fontSize: 14.0,
                  ),
                ),
              ),
              Row(
                children: [
                  Expanded(
                    child: _buildGridBlock(
                      context,
                      count: '36',
                      text: 'Present',
                    ),
                  ),
                  const SizedBox(width: 16.0),
                  Expanded(
                    child: _buildGridBlock(context, count: '9', text: 'Absent'),
                  ),
                ],
              ),
              const SizedBox(height: 24.0),
              ElevatedButton(
                onPressed: () {
                  Navigator.pop(context); // Tutup Dialog
                  Navigator.maybePop(context); // Kembali ke Dashboard
                },
                style: ElevatedButton.styleFrom(
                  backgroundColor: Theme.of(context).colorScheme.primary,
                  foregroundColor: Colors.white,
                  minimumSize: const Size.fromHeight(48.0),
                  shape: RoundedRectangleBorder(
                    borderRadius: BorderRadius.circular(12.0),
                  ),
                ),
                child: const Text(
                  'Return to Dashboard',
                  style: TextStyle(fontSize: 16.0, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  Widget _buildGridBlock(
    BuildContext context, {
    required String count,
    required String text,
  }) {
    return Container(
      padding: const EdgeInsets.symmetric(
        vertical: 16.0,
      ), // py dikonversi ke vertical padding
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerLow,
        borderRadius: BorderRadius.circular(12.0),
      ),
      child: Column(
        children: [
          Text(
            count,
            style: const TextStyle(fontSize: 24.0, fontWeight: FontWeight.w900),
          ),
          Text(
            text,
            style: TextStyle(
              fontSize: 11.0,
              color: Theme.of(context).colorScheme.onSurfaceVariant,
            ),
          ),
        ],
      ),
    );
  }
}
