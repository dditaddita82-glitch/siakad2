import 'package:flutter/material.dart';

class SiakadLecturerDashboard extends StatelessWidget {
  const SiakadLecturerDashboard({super.key});

  @override
  Widget build(packageContext) {
    final double screenWidth = MediaQuery.of(packageContext).size.width;
    final bool isDesktop = screenWidth >= 768;

    return Scaffold(
      backgroundColor: Theme.of(packageContext).colorScheme.surface,
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Center(
          child: Container(
            constraints: const BoxConstraints(maxWidth: 1200),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const _WelcomeSection(),
                const SizedBox(height: 32.0), // stack-lg
                _buildResponsiveGrid(packageContext, isDesktop),
              ],
            ),
          ),
        ),
      ),
    );
  }



  Widget _buildResponsiveGrid(BuildContext context, bool isDesktop) {
    if (isDesktop) {
      return const Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _QuickStatsRow(),
          SizedBox(height: 24.0),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                flex: 8,
                child: Column(
                  children: [
                    _TodayScheduleSummary(),
                    SizedBox(height: 24.0),
                    _EfficiencySection(),
                  ],
                ),
              ),
              SizedBox(width: 24.0),
              Expanded(
                flex: 4,
                child: _LatestNewsSection(),
              ),
            ],
          ),
        ],
      );
    } else {
      return const Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          _QuickStatsRow(),
          SizedBox(height: 24.0),
          _TodayScheduleSummary(),
          SizedBox(height: 24.0),
          _EfficiencySection(),
          SizedBox(height: 24.0),
          _LatestNewsSection(),
        ],
      );
    }
  }
}



// ==========================================
// COMPONENT: WELCOME SECTION
// ==========================================
class _WelcomeSection extends StatelessWidget {
  const _WelcomeSection();

  @override
  Widget build(BuildContext context) {
    final double width = MediaQuery.of(context).size.width;
    final bool isDesktop = width >= 768;

    final welcomeContent = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Good morning, Prof. Aris',
          style: TextStyle(
            color: Theme.of(context).colorScheme.primary,
            fontSize: 36.0, // display-lg
            fontWeight: FontWeight.bold,
            letterSpacing: -0.02,
          ),
        ),
        Padding(
          padding: const EdgeInsets.only(top: 8.0),
          child: Text(
            'Here is an overview of your academic activities for today.',
            style: TextStyle(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
              fontSize: 16.0, // body-lg
            ),
          ),
        ),
      ],
    );

    if (isDesktop) {
      return Row(
        mainAxisAlignment: MainAxisAlignment.spaceBetween,
        crossAxisAlignment: CrossAxisAlignment.end,
        children: [
          Expanded(child: welcomeContent),
          Row(
            children: [
              Icon(Icons.calendar_today, size: 18.0, color: Theme.of(context).colorScheme.onSurfaceVariant),
              const SizedBox(width: 8.0),
              Text(
                'MONDAY, OCT 23, 2023',
                style: TextStyle(
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                  fontSize: 12.0, // label-lg
                  fontWeight: FontWeight.bold,
                  letterSpacing: 0.05,
                ),
              ),
            ],
          ),
        ],
      );
    }

    return welcomeContent;
  }
}

// ==========================================
// COMPONENT: QUICK STATS ROW
// ==========================================
class _QuickStatsRow extends StatelessWidget {
  const _QuickStatsRow();

  @override
  Widget build(BuildContext context) {
    final double width = MediaQuery.of(context).size.width;

    int crossAxisCount = 1;
    if (width >= 1024) {
      crossAxisCount = 4;
    } else if (width >= 600) {
      crossAxisCount = 2;
    }

    final statsData = [
      (label: 'ACTIVE CLASSES', value: '4', icon: Icons.menu_book, color: Theme.of(context).colorScheme.primary, bg: Theme.of(context).colorScheme.primaryFixed),
      (label: 'PENDING GRADES', value: '12', icon: Icons.pending_actions, color: Theme.of(context).colorScheme.secondary, bg: Theme.of(context).colorScheme.secondaryFixed),
      (label: 'TOTAL STUDENTS', value: '142', icon: Icons.groups, color: Theme.of(context).colorScheme.tertiary, bg: Theme.of(context).colorScheme.tertiaryFixed),
      (label: 'LOW ATTENDANCE', value: '3', icon: Icons.report_problem, color: Theme.of(context).colorScheme.error, bg: Theme.of(context).colorScheme.errorContainer),
    ];

    return GridView.builder(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: statsData.length,
      gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
        crossAxisCount: crossAxisCount,
        crossAxisSpacing: 16.0,
        mainAxisSpacing: 16.0,
        mainAxisExtent: 92.0,
      ),
      itemBuilder: (context, index) {
        final data = statsData[index];
        return Container(
          padding: const EdgeInsets.all(20.0),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surfaceContainerLowest,
            borderRadius: BorderRadius.circular(12.0),
            border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
          ),
          child: Row(
            children: [
              Container(
                width: 48.0,
                height: 48.0,
                decoration: BoxDecoration(
                  color: data.bg,
                  shape: BoxShape.circle,
                ),
                child: Icon(data.icon, color: data.color),
              ),
              const SizedBox(width: 16.0),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Text(
                      data.label,
                      style: TextStyle(
                        color: Theme.of(context).colorScheme.onSurfaceVariant,
                        fontSize: 12.0,
                        fontWeight: FontWeight.bold,
                        letterSpacing: 0.05,
                      ),
                    ),
                    Text(
                      data.value,
                      style: TextStyle(
                        color: Theme.of(context).colorScheme.primary,
                        fontSize: 22.0,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
        );
      },
    );
  }
}

// ==========================================
// COMPONENT: TODAY'S SCHEDULE SUMMARY
// ==========================================
class _TodayScheduleSummary extends StatelessWidget {
  const _TodayScheduleSummary();

  @override
  Widget build(BuildContext context) {
    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerLowest,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
        boxShadow: [
          BoxShadow(
            color: Colors.black.withOpacity(0.05),
            blurRadius: 4,
            offset: const Offset(0, 2),
          ),
        ],
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0),
            decoration: BoxDecoration(
              border: Border(bottom: BorderSide(color: Theme.of(context).colorScheme.outlineVariant)),
            ),
            child: Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Row(
                  children: [
                    Icon(Icons.event_note, color: Theme.of(context).colorScheme.primary),
                    const SizedBox(width: 8.0),
                    Text(
                      "Today's Schedule Summary",
                      style: TextStyle(
                        color: Theme.of(context).colorScheme.primary,
                        fontSize: 18.0,
                        fontWeight: FontWeight.bold,
                      ),
                    ),
                  ],
                ),
                TextButton(
                  onPressed: () {},
                  child: Text(
                    'View Full Calendar',
                    style: TextStyle(
                      color: Theme.of(context).colorScheme.primary,
                      fontSize: 12.0,
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(24.0),
            child: Column(
              children: [
                _buildScheduleItem(
                  context,
                  time: '08:00 - 10:30',
                  title: 'Advanced Database Systems (CS-402)',
                  location: 'Room 402 • 32 Students',
                  accentColor: Theme.of(context).colorScheme.primary,
                  actionLabel: 'Record Attendance',
                ),
                const SizedBox(height: 16.0),
                _buildScheduleItem(
                  context,
                  time: '13:00 - 15:30',
                  title: 'Machine Learning Foundations (AI-101)',
                  location: 'Virtual Lab 02 • 45 Students',
                  accentColor: Theme.of(context).colorScheme.secondary,
                  actionLabel: 'Prepare Meeting',
                ),
              ],
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildScheduleItem(
    BuildContext context, {
    required String time,
    required String title,
    required String location,
    required Color accentColor,
    required String actionLabel,
  }) {
    final double width = MediaQuery.of(context).size.width;
    final bool isDesktop = width >= 768;

    final contentInfo = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          time,
          style: TextStyle(
            color: accentColor,
            fontSize: 12.0,
            fontWeight: FontWeight.bold,
          ),
        ),
        Text(
          title,
          style: TextStyle(
            color: Theme.of(context).colorScheme.onSurface,
            fontSize: 16.0,
            fontWeight: FontWeight.bold,
          ),
        ),
        Padding(
          padding: const EdgeInsets.only(top: 4.0),
          child: Row(
            children: [
              Icon(Icons.location_on, size: 16.0, color: Theme.of(context).colorScheme.onSurfaceVariant),
              const SizedBox(width: 4.0),
              Text(
                location,
                style: TextStyle(
                  color: Theme.of(context).colorScheme.onSurfaceVariant,
                  fontSize: 14.0,
                ),
              ),
            ],
          ),
        ),
      ],
    );

    final actions = Wrap(
      spacing: 8.0,
      runSpacing: 8.0,
      children: [
        ElevatedButton(
          onPressed: () {},
          style: ElevatedButton.styleFrom(
            backgroundColor: accentColor,
            foregroundColor: Colors.white,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(4.0)),
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 12.0),
          ),
          child: Text(actionLabel, style: const TextStyle(fontSize: 12.0, fontWeight: FontWeight.bold)),
        ),
        OutlinedButton(
          onPressed: () {},
          style: OutlinedButton.styleFrom(
            foregroundColor: Theme.of(context).colorScheme.onSurface,
            side: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(4.0)),
            padding: const EdgeInsets.symmetric(horizontal: 16.0, vertical: 12.0),
          ),
          child: const Text('Details', style: TextStyle(fontSize: 12.0, fontWeight: FontWeight.bold)),
        ),
      ],
    );

    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        borderRadius: BorderRadius.circular(4.0),
      ),
      clipBehavior: Clip.antiAlias,
      child: IntrinsicHeight(
        child: Row(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Container(width: 4.0, color: accentColor),
            Expanded(
              child: Padding(
                padding: const EdgeInsets.all(16.0),
                child: isDesktop
                    ? Row(
                        mainAxisAlignment: MainAxisAlignment.spaceBetween,
                        children: [
                          Expanded(child: contentInfo),
                          actions,
                        ],
                      )
                    : Column(
                        crossAxisAlignment: CrossAxisAlignment.start,
                        children: [
                          contentInfo,
                          const SizedBox(height: 16.0),
                          actions,
                        ],
                      ),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ==========================================
// COMPONENT: EFFICIENCY BANNER
// ==========================================
class _EfficiencySection extends StatelessWidget {
  const _EfficiencySection();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(24.0),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.primaryContainer,
        borderRadius: BorderRadius.circular(12.0),
      ),
      child: Row(
        children: [
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(
                  'Grading Period Ending Soon',
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.onPrimaryContainer,
                    fontSize: 22.0,
                    fontWeight: FontWeight.bold,
                  ),
                ),
                Padding(
                  padding: const EdgeInsets.only(top: 8.0),
                  child: Text(
                    'You have 12 pending student grade entries for "Cloud Computing Fundamentals" that need to be finalized by Friday.',
                    style: TextStyle(
                      color: Theme.of(context).colorScheme.onPrimaryContainer.withValues(alpha: 0.9),
                      fontSize: 14.0,
                    ),
                  ),
                ),
                const SizedBox(height: 16.0),
                ElevatedButton(
                  onPressed: () {},
                  style: ElevatedButton.styleFrom(
                    backgroundColor: Colors.white,
                    foregroundColor: Theme.of(context).colorScheme.primary,
                    shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(4.0)),
                    padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 12.0),
                  ),
                  child: const Text('Open Gradebook', style: TextStyle(fontWeight: FontWeight.bold, fontSize: 16.0)),
                ),
              ],
            ),
          ),
          MediaQuery.of(context).size.width >= 768
              ? Opacity(
                  opacity: 0.2,
                  child: Icon(
                    Icons.speed,
                    size: 128.0,
                    color: Theme.of(context).colorScheme.onPrimaryContainer,
                  ),
                )
              : const SizedBox.shrink(),
        ],
      ),
    );
  }
}

// ==========================================
// COMPONENT: LATEST NEWS SECTION
// ==========================================
class _LatestNewsSection extends StatelessWidget {
  const _LatestNewsSection();

  @override
  Widget build(BuildContext context) {
    final newsList = [
      (tag: 'Faculty', time: '2 hours ago', title: 'New Research Grant Submissions', desc: 'The university has opened the window for internal research grant applications for the 2024 academic cycle...', bgTag: Theme.of(context).colorScheme.primaryFixed, textTag: Theme.of(context).colorScheme.onPrimaryFixed),
      (tag: 'IT Support', time: 'Yesterday', title: 'Server Maintenance Sunday', desc: 'The LMS and Siakad portal will be temporarily unavailable this coming Sunday between 02:00 and 06:00...', bgTag: Theme.of(context).colorScheme.secondaryFixed, textTag: Theme.of(context).colorScheme.onSecondaryFixed),
      (tag: 'Dean', time: '3 days ago', title: 'Semester Finalized Reports', desc: 'Final academic performance reports for the previous semester have been published for each department...', bgTag: Theme.of(context).colorScheme.tertiaryFixed, textTag: Theme.of(context).colorScheme.onTertiaryFixed),
    ];

    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerLowest,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0),
            decoration: BoxDecoration(
              border: Border(bottom: BorderSide(color: Theme.of(context).colorScheme.outlineVariant)),
            ),
            child: Row(
              children: [
                Icon(Icons.campaign, color: Theme.of(context).colorScheme.primary),
                const SizedBox(width: 8.0),
                Text(
                  'Latest News',
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.primary,
                    fontSize: 18.0,
                    fontWeight: FontWeight.bold,
                  ),
                ),
              ],
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(24.0),
            child: ListView.separated(
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              itemCount: newsList.length,
              separatorBuilder: (_, __) => const SizedBox(height: 24.0),
              itemBuilder: (context, index) {
                final item = newsList[index];
                return InkWell(
                  onTap: () {},
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8.0, vertical: 2.0),
                            decoration: BoxDecoration(
                              color: item.bgTag,
                              borderRadius: BorderRadius.circular(2.0),
                            ),
                            child: Text(
                              item.tag,
                              style: TextStyle(color: item.textTag, fontSize: 11.0, fontWeight: FontWeight.bold),
                            ),
                          ),
                          const SizedBox(width: 8.0),
                          Text(
                            item.time,
                            style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontSize: 11.0),
                          ),
                        ],
                      ),
                      Padding(
                        padding: const EdgeInsets.only(top: 4.0),
                        child: Text(
                          item.title,
                          style: TextStyle(
                            color: Theme.of(context).colorScheme.onSurface,
                            fontSize: 16.0,
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      Padding(
                        padding: const EdgeInsets.only(top: 4.0),
                        child: Text(
                          item.desc,
                          maxLines: 2,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(
                            color: Theme.of(context).colorScheme.onSurfaceVariant,
                            fontSize: 14.0,
                          ),
                        ),
                      ),
                    ],
                  ),
                );
              },
            ),
          ),
          Padding(
            padding: const EdgeInsets.all(24.0),
            child: OutlinedButton(
              onPressed: () {},
              style: OutlinedButton.styleFrom(
                minimumSize: const Size.fromHeight(40),
                side: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(4.0)),
              ),
              child: Text(
                'See All Announcements',
                style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontWeight: FontWeight.bold),
              ),
            ),
          ),
        ],
      ),
    );
  }
}


