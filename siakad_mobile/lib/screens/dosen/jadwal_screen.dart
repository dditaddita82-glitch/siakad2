import 'package:flutter/material.dart';

class SiakadWeeklySchedule extends StatelessWidget {
  const SiakadWeeklySchedule({super.key});

  @override
  Widget build(BuildContext context) {
    final double screenWidth = MediaQuery.of(context).size.width;

    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.surface,
      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0),
        child: Center(
          child: Container(
            constraints: const BoxConstraints(maxWidth: 1200),
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                const _ScheduleHeaderAndFilters(),
                const SizedBox(height: 32.0), // stack-lg
                _buildWeeklyScheduleList(context, screenWidth),
              ],
            ),
          ),
        ),
      ),
    );
  }



  Widget _buildWeeklyScheduleList(BuildContext context, double screenWidth) {
    // Data dummy jadwal menggunakan struktur Record Types (Dart 3+)
    final List<({String day, String classCount, List<({String code, String time, String title, String room, String students})> classes})> weeklyData = [
      (
        day: 'Monday',
        classCount: '2 Classes',
        classes: [
          (code: 'CS-102', time: '08:00 - 10:30', title: 'Object Oriented Programming', room: 'Lab A-201', students: '42 Students'),
          (code: 'CS-305', time: '13:00 - 15:30', title: 'Database Systems', room: 'Room 402', students: '38 Students'),
        ]
      ),
      (
        day: 'Tuesday',
        classCount: '3 Classes',
        classes: [
          (code: 'SE-201', time: '09:00 - 11:30', title: 'Software Engineering Ethics', room: 'Auditorium 1', students: ''),
          (code: 'CS-402', time: '13:00 - 15:30', title: 'Artificial Intelligence', room: 'Lab C-10', students: ''),
          (code: 'CS-202', time: '16:00 - 18:00', title: 'Data Structures', room: 'Room 205', students: ''),
        ]
      ),
      (
        day: 'Wednesday',
        classCount: '1 Class',
        classes: [
          (code: 'CS-444', time: '10:00 - 12:30', title: 'Human Computer Interaction', room: 'UX Lab', students: ''),
        ]
      ),
    ];

    return ListView.separated(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: weeklyData.length,
      separatorBuilder: (_, __) => const SizedBox(height: 32.0), // space-y-stack-lg
      itemBuilder: (context, index) {
        final dayGroup = weeklyData[index];
        return _DayScheduleGroup(
          dayName: dayGroup.day,
          classCount: dayGroup.classCount,
          classes: dayGroup.classes,
          screenWidth: screenWidth,
        );
      },
    );
  }
}

// ==========================================
// COMPONENT: HEADER & FILTERS SECTION
// ==========================================
class _ScheduleHeaderAndFilters extends StatelessWidget {
  const _ScheduleHeaderAndFilters();

  @override
  Widget build(BuildContext context) {
    final double width = MediaQuery.of(context).size.width;
    final bool isDesktop = width >= 768;

    final headerTextContent = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'Weekly Class Schedule',
          style: TextStyle(
            color: Theme.of(context).colorScheme.onSurface,
            fontSize: 28.0, // headline-lg
            fontWeight: FontWeight.bold,
            letterSpacing: -0.01,
          ),
        ),
        Padding(
          padding: const EdgeInsets.only(top: 8.0),
          child: Text(
            'Manage your academic teaching hours for the current term.',
            style: TextStyle(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
              fontSize: 14.0, // body-md
            ),
          ),
        ),
      ],
    );

    final filterControlsContent = Wrap(
      spacing: 8.0, // gap-stack-sm
      runSpacing: 8.0,
      children: [
        // Search Input Bar
        SizedBox(
          width: isDesktop ? 256.0 : double.infinity,
          height: 40.0,
          child: TextField(
            decoration: InputDecoration(
              hintText: 'Search courses...',
              hintStyle: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontSize: 14.0),
              prefixIcon: Icon(Icons.search, color: Theme.of(context).colorScheme.onSurfaceVariant, size: 20.0),
              filled: true,
              fillColor: Theme.of(context).colorScheme.surfaceContainerLowest,
              contentPadding: const EdgeInsets.symmetric(vertical: 8.0),
              border: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12.0),
                borderSide: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
              ),
              enabledBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12.0),
                borderSide: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
              ),
              focusedBorder: OutlineInputBorder(
                borderRadius: BorderRadius.circular(12.0),
                borderSide: BorderSide(color: Theme.of(context).colorScheme.primary, width: 2.0),
              ),
            ),
          ),
        ),
        // Dropdown Semester Filter
        Container(
          width: isDesktop ? null : double.infinity,
          height: 40.0,
          padding: const EdgeInsets.symmetric(horizontal: 16.0),
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surfaceContainerLowest,
            borderRadius: BorderRadius.circular(12.0),
            border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
          ),
          child: DropdownButtonHideUnderline(
            child: DropdownButton<String>(
              value: 'Odd Semester 2023/2024',
              icon: Icon(Icons.arrow_drop_down, color: Theme.of(context).colorScheme.onSurfaceVariant),
              style: TextStyle(color: Theme.of(context).colorScheme.onSurface, fontSize: 14.0, fontWeight: FontWeight.w500),
              onChanged: (String? newValue) {},
              items: <String>[
                'Odd Semester 2023/2024',
                'Even Semester 2023/2024',
                'Short Course 2024'
              ].map<DropdownMenuItem<String>>((String value) {
                return DropdownMenuItem<String>(
                  value: value,
                  child: Text(value),
                );
              }).toList(),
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
          Expanded(child: headerTextContent),
          filterControlsContent,
        ],
      );
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        headerTextContent,
        const SizedBox(height: 16.0), // gap-stack-md
        filterControlsContent,
      ],
    );
  }
}

// ==========================================
// COMPONENT: DAY SCHEDULE GROUP
// ==========================================
class _DayScheduleGroup extends StatelessWidget {
  final String dayName;
  final String classCount;
  final List<({String code, String time, String title, String room, String students})> classes;
  final double screenWidth;

  const _DayScheduleGroup({
    required this.dayName,
    required this.classCount,
    required this.classes,
    required this.screenWidth,
  });

  @override
  Widget build(BuildContext context) {
    int crossAxisCount = 1;
    if (screenWidth >= 1024) {
      crossAxisCount = dayName == 'Tuesday' ? 3 : 2; // Mengikuti pola lg:grid-cols-3 & md:grid-cols-2
    } else if (screenWidth >= 768) {
      crossAxisCount = 2;
    }

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // Day Header Bar
        Container(
          padding: const EdgeInsets.symmetric(vertical: 8.0), // pb-2
          decoration: BoxDecoration(
            border: Border(bottom: BorderSide(color: Theme.of(context).colorScheme.outlineVariant)),
          ),
          child: Row(
            children: [
              Icon(Icons.calendar_today, color: Theme.of(context).colorScheme.primary),
              const SizedBox(width: 8.0), // gap-stack-sm
              Text(
                dayName,
                style: TextStyle(
                  color: Theme.of(context).colorScheme.primary,
                  fontSize: 18.0, // title-lg
                  fontWeight: FontWeight.bold,
                  letterSpacing: 0.05,
                ),
              ),
              const SizedBox(width: 8.0),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 8.0, vertical: 2.0),
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.primaryFixed,
                  borderRadius: BorderRadius.circular(12.0),
                ),
                child: Text(
                  classCount,
                  style: TextStyle(
                    color: Theme.of(context).colorScheme.onPrimaryFixed,
                    fontSize: 11.0, // label-md
                    fontWeight: FontWeight.w500,
                  ),
                ),
              ),
            ],
          ),
        ),
        const SizedBox(height: 16.0), // space-y-stack-md
        // Responsive Grid for Cards
        GridView.builder(
          shrinkWrap: true,
          physics: const NeverScrollableScrollPhysics(),
          itemCount: classes.length,
          gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
            crossAxisCount: crossAxisCount,
            crossAxisSpacing: 16.0,
            mainAxisSpacing: 16.0,
            mainAxisExtent: 130.0,
          ),
          itemBuilder: (context, idx) {
            final course = classes[idx];
            return InkWell(
              onTap: () {},
              borderRadius: BorderRadius.circular(12.0),
              child: Container(
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.surfaceContainerLowest,
                  borderRadius: BorderRadius.circular(12.0),
                  border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
                ),
                clipBehavior: Clip.antiAlias,
                child: Row(
                  children: [
                    Container(width: 4.0, color: Theme.of(context).colorScheme.primary),
                    Expanded(
                      child: Padding(
                        padding: const EdgeInsets.all(16.0), // p-stack-md
                        child: Column(
                          crossAxisAlignment: CrossAxisAlignment.start,
                          mainAxisAlignment: MainAxisAlignment.center,
                          children: [
                            Row(
                              mainAxisAlignment: MainAxisAlignment.spaceBetween,
                              children: [
                                Container(
                                  padding: const EdgeInsets.symmetric(horizontal: 8.0, vertical: 4.0),
                                  decoration: BoxDecoration(
                                    color: Theme.of(context).colorScheme.secondaryFixed,
                                    borderRadius: BorderRadius.circular(8.0),
                                  ),
                                  child: Text(
                                    course.code,
                                    style: TextStyle(
                                      color: Theme.of(context).colorScheme.onSecondaryFixed,
                                      fontSize: 12.0, // label-lg
                                      fontWeight: FontWeight.bold,
                                    ),
                                  ),
                                ),
                                Row(
                                  children: [
                                    Icon(Icons.schedule, size: 16.0, color: Theme.of(context).colorScheme.onSurfaceVariant),
                                    const SizedBox(width: 4.0),
                                    Text(
                                      course.time,
                                      style: TextStyle(
                                        color: Theme.of(context).colorScheme.onSurfaceVariant,
                                        fontSize: 11.0, // label-md
                                      ),
                                    ),
                                  ],
                                ),
                              ],
                            ),
                            const SizedBox(height: 8.0),
                            Text(
                              course.title,
                              maxLines: 1,
                              overflow: TextOverflow.ellipsis,
                              style: TextStyle(
                                color: Theme.of(context).colorScheme.onSurface,
                                fontSize: 16.0, // title-md
                                fontWeight: FontWeight.bold,
                              ),
                            ),
                            const SizedBox(height: 12.0),
                            Row(
                              children: [
                                Icon(Icons.location_on, size: 18.0, color: Theme.of(context).colorScheme.onSurfaceVariant),
                                const SizedBox(width: 4.0),
                                Text(
                                  course.room,
                                  style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontSize: 14.0),
                                ),
                                if (course.students.isNotEmpty) ...[
                                  const SizedBox(width: 16.0),
                                  Icon(Icons.groups, size: 18.0, color: Theme.of(context).colorScheme.onSurfaceVariant),
                                  const SizedBox(width: 4.0),
                                  Text(
                                    course.students,
                                    style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontSize: 14.0),
                                  ),
                                ],
                              ],
                            ),
                          ],
                        ),
                      ),
                    ),
                  ],
                ),
              ),
            );
          },
        ),
      ],
    );
  }
}


