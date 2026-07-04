import 'package:flutter/material.dart';
import 'mahasiswa/dashboard_screen.dart';
import 'mahasiswa/krs_screen.dart';
import 'mahasiswa/khs_screen.dart';
import 'payment/payment_screen.dart';
import 'mahasiswa/profile_screen.dart';
import 'dosen/dashboard_screen.dart';
import 'dosen/jadwal_screen.dart';
import 'dosen/absensi_screen.dart';
import 'dosen/pengumuman_screen.dart';
import 'dosen/profile_screen.dart';

class _ShellTab {
  final String label;
  final IconData icon;
  final IconData activeIcon;
  final Widget page;

  const _ShellTab({
    required this.label,
    required this.icon,
    required this.activeIcon,
    required this.page,
  });
}

class MainShellScreen extends StatefulWidget {
  const MainShellScreen({super.key});

  static void switchTab(BuildContext context, int index) {
    final state = context.findAncestorStateOfType<_MainShellScreenState>();
    state?.switchTab(index);
  }

  @override
  State<MainShellScreen> createState() => _MainShellScreenState();
}

class _MainShellScreenState extends State<MainShellScreen> {
  int _currentIndex = 0;

  void switchTab(int index) {
    setState(() => _currentIndex = index);
  }

  List<_ShellTab> _getTabs(BuildContext context) {
    final String role = ModalRoute.of(context)?.settings.arguments as String? ?? 'MAHASISWA';

    if (role == 'DOSEN') {
      return [
        const _ShellTab(
          label: 'Dashboard',
          icon: Icons.dashboard_outlined,
          activeIcon: Icons.dashboard,
          page: SiakadLecturerDashboard(),
        ),
        const _ShellTab(
          label: 'Schedule',
          icon: Icons.calendar_month_outlined,
          activeIcon: Icons.calendar_month,
          page: SiakadWeeklySchedule(),
        ),
        const _ShellTab(
          label: 'Attendance',
          icon: Icons.how_to_reg_outlined,
          activeIcon: Icons.how_to_reg,
          page: SiakadAttendanceSessionPage(),
        ),
        const _ShellTab(
          label: 'News',
          icon: Icons.campaign_outlined,
          activeIcon: Icons.campaign,
          page: SiakadAnnouncementsPage(),
        ),
        const _ShellTab(
          label: 'Profile',
          icon: Icons.person_outline,
          activeIcon: Icons.person,
          page: SiakadLecturerProfile(),
        ),
      ];
    }

    // Default to MAHASISWA
    return [
      const _ShellTab(
        label: 'Dashboard',
        icon: Icons.dashboard_outlined,
        activeIcon: Icons.dashboard,
        page: SiakadDashboardPage(),
      ),
      const _ShellTab(
        label: 'KRS',
        icon: Icons.assignment_outlined,
        activeIcon: Icons.assignment,
        page: SiakadKrsPage(),
      ),
      const _ShellTab(
        label: 'KHS',
        icon: Icons.school_outlined,
        activeIcon: Icons.school,
        page: KhsAcademicResultsScreen(),
      ),
      const _ShellTab(
        label: 'Financial',
        icon: Icons.payments_outlined,
        activeIcon: Icons.payments,
        page: SiakadFinancialPage(),
      ),
      const _ShellTab(
        label: 'Profile',
        icon: Icons.person_outline,
        activeIcon: Icons.person,
        page: SiakadProfilePage(),
      ),
    ];
  }

  @override
  Widget build(BuildContext context) {
    final colorScheme = Theme.of(context).colorScheme;
    final tabs = _getTabs(context);

    // Safeguard index in case tab size changes dynamically
    final index = _currentIndex < tabs.length ? _currentIndex : 0;

    return Scaffold(
      body: IndexedStack(
        index: index,
        children: tabs.map((tab) => tab.page).toList(),
      ),
      bottomNavigationBar: Container(
        decoration: BoxDecoration(
          border: Border(
            top: BorderSide(color: colorScheme.outlineVariant, width: 1),
          ),
        ),
        child: NavigationBar(
          selectedIndex: index,
          onDestinationSelected: (idx) => setState(() => _currentIndex = idx),
          backgroundColor: colorScheme.surface,
          indicatorColor: colorScheme.primaryContainer.withValues(alpha: 0.3),
          labelBehavior: NavigationDestinationLabelBehavior.alwaysShow,
          animationDuration: const Duration(milliseconds: 300),
          destinations: tabs
              .map(
                (tab) => NavigationDestination(
                  icon: Icon(tab.icon),
                  selectedIcon: Icon(
                    tab.activeIcon,
                    color: colorScheme.primary,
                  ),
                  label: tab.label,
                ),
              )
              .toList(),
        ),
      ),
    );
  }
}
