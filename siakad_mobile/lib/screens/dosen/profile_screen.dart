import 'package:flutter/material.dart';

class SiakadLecturerProfile extends StatelessWidget {
  const SiakadLecturerProfile({super.key});

  @override
  Widget build(BuildContext context) {
    final double screenWidth = MediaQuery.of(context).size.width;
    final bool isDesktop = screenWidth >= 1024; // Mengikuti breakpoint lg:

    return Scaffold(
      backgroundColor: Theme.of(context).colorScheme.surface,

      body: SingleChildScrollView(
        padding: const EdgeInsets.all(24.0), // px-container-padding
        child: Center(
          child: Container(
            constraints: const BoxConstraints(maxWidth: 1280), // max-w-7xl
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                if (isDesktop)
                  const Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(
                        flex: 8, // col-span-8
                        child: _ProfileMainCard(),
                      ),
                      SizedBox(width: 16.0), // gap-16
                      Expanded(
                        flex: 4, // col-span-4
                        child: _QuickStatsSection(),
                      ),
                    ],
                  )
                else ...[
                  const _ProfileMainCard(),
                  const SizedBox(height: 16.0),
                  const _QuickStatsSection(),
                ],
                const SizedBox(height: 16.0),
                if (isDesktop || screenWidth >= 768) // Responsive layout md: ke atas
                  const Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Expanded(child: _ContactInformationCard()),
                      SizedBox(width: 16.0),
                      Expanded(child: _AcademicCredentialsCard()),
                    ],
                  )
                else ...[
                  const _ContactInformationCard(),
                  const SizedBox(height: 16.0),
                  const _AcademicCredentialsCard(),
                ],
                const SizedBox(height: 16.0),
                const _ExpertiseSection(),
              ],
            ),
          ),
        ),
      ),
    );
  }

}

// ==========================================
// COMPONENT: PROFILE MAIN CARD (8 COL)
// ==========================================
class _ProfileMainCard extends StatelessWidget {
  const _ProfileMainCard();

  @override
  Widget build(BuildContext context) {
    final double width = MediaQuery.of(context).size.width;
    final bool isMobile = width < 768; // md: breakpoint evaluation

    return Container(
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerLowest,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
      ),
      clipBehavior: Clip.antiAlias,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          // Banner area with gradient background simulation
          Container(
            height: 128.0, // h-32
            width: double.infinity,
            decoration: const BoxDecoration(
              gradient: LinearGradient(
                colors: [Color(0xFF310065), Color(0xFF4A148C)],
                begin: Alignment.topLeft,
                end: Alignment.bottomRight,
              ),
            ),
          ),
          Padding(
            padding: const EdgeInsets.only(left: 32.0, right: 32.0, bottom: 32.0),
            child: Transform.translate(
              offset: const Offset(0, -64.0), // -mt-16 offset adjustment
              child: isMobile
                  ? Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        _buildAvatar(),
                        const SizedBox(height: 16.0),
                        _buildProfileDetails(context),
                        const SizedBox(height: 16.0),
                        _buildEditButton(context),
                      ],
                    )
                  : Row(
                      crossAxisAlignment: CrossAxisAlignment.end,
                      children: [
                        _buildAvatar(),
                        const SizedBox(width: 24.0),
                        Expanded(child: _buildProfileDetails(context)),
                        _buildEditButton(context),
                      ],
                    ),
            ),
          ),
        ],
      ),
    );
  }

  Widget _buildAvatar() {
    return Container(
      width: 128.0, // w-32
      height: 128.0, // h-32
      decoration: const BoxDecoration(
        shape: BoxShape.circle,
        color: Colors.white,
        boxShadow: [BoxShadow(color: Colors.black12, blurRadius: 10, offset: Offset(0, 4))],
      ),
      padding: const EdgeInsets.all(4.0), // border-4 spacer
      clipBehavior: Clip.antiAlias,
      child: Container(
        decoration: const BoxDecoration(shape: BoxShape.circle),
        clipBehavior: Clip.antiAlias,
        child: Image.network(
          'https://lh3.googleusercontent.com/aida-public/AB6AXuAgHXTQEKX8Z1N14vuEvDmZUwY5a4OyYTDY_2jNfrnlBCLhogcz2LEAbyAbDTRhURQGzuMk7uKTkD8lXgae5gJhgdixDAWAyPh8cyBbl0lhxt8HZxr2odG2pJshJ4uMSC7yEzRQY1SMbHQ1Rr1ce6OCK0XyrXiP6rLe4EZG4x8T5ZEfTLdDSku6P_BUO1aF5YmUGnPUKaQMW3QgfMf1TwepIz0gh3iz_PKXbiLgUzTchKw9QlewUFvhEbsV-FYwyRT8FmQi0WYF4Uw',
          fit: BoxFit.cover,
        ),
      ),
    );
  }

  Widget _buildProfileDetails(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      mainAxisSize: MainAxisSize.min,
      children: [
        Text(
          'Prof. Dr. Ahmad Fauzi',
          style: TextStyle(
            color: Theme.of(context).colorScheme.primary,
            fontSize: 36.0, // display-lg
            fontWeight: FontWeight.bold,
          ),
        ),
        Padding(
          padding: const EdgeInsets.only(top: 8.0), // Jarak atas elemen teks sub-header/elemen terikat diatur eksplisit
          child: Wrap(
            spacing: 8.0,
            runSpacing: 8.0,
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 4.0),
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.primaryContainer,
                  borderRadius: BorderRadius.circular(24.0),
                ),
                child: Text(
                  'NIDN: 0412057801',
                  style: TextStyle(color: Theme.of(context).colorScheme.onPrimaryContainer, fontSize: 12.0, fontWeight: FontWeight.bold),
                ),
              ),
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 4.0),
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.secondaryContainer,
                  borderRadius: BorderRadius.circular(24.0),
                ),
                child: Text(
                  'Expertise: Machine Learning',
                  style: TextStyle(color: Theme.of(context).colorScheme.onSecondaryContainer, fontSize: 12.0, fontWeight: FontWeight.bold),
                ),
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildEditButton(BuildContext context) {
    return ElevatedButton.icon(
      onPressed: () {},
      icon: const Icon(Icons.edit, size: 18.0),
      label: const Text('Edit Profile'),
      style: ElevatedButton.styleFrom(
        backgroundColor: Theme.of(context).colorScheme.primary,
        foregroundColor: Colors.white,
        padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0),
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(12.0)),
        textStyle: const TextStyle(fontSize: 16.0, fontWeight: FontWeight.bold), // title-md
      ),
    );
  }
}

// ==========================================
// COMPONENT: QUICK STATS SECTION (4 COL)
// ==========================================
class _QuickStatsSection extends StatelessWidget {
  const _QuickStatsSection();

  @override
  Widget build(BuildContext context) {
    return Column(
      children: [
        Row(
          children: [
            Expanded(
              child: _buildStatBlock(
                context,
                icon: Icons.school,
                count: '12',
                label: 'Active Courses',
                iconColor: Theme.of(context).colorScheme.primary,
              ),
            ),
            const SizedBox(width: 16.0),
            Expanded(
              child: _buildStatBlock(
                context,
                icon: Icons.article,
                count: '45',
                label: 'Publications',
                iconColor: Theme.of(context).colorScheme.secondary,
              ),
            ),
          ],
        ),
        const SizedBox(height: 16.0),
        Container(
          padding: const EdgeInsets.all(24.0), // p-6
          decoration: BoxDecoration(
            color: Theme.of(context).colorScheme.surfaceContainerLowest,
            borderRadius: BorderRadius.circular(12.0),
            border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
          ),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Text(
                'Current Department',
                style: TextStyle(color: Theme.of(context).colorScheme.primary, fontSize: 18.0, fontWeight: FontWeight.bold), // title-lg
              ),
              const SizedBox(height: 16.0),
              Row(
                children: [
                  Container(
                    width: 48.0,
                    height: 48.0,
                    decoration: BoxDecoration(
                      color: Theme.of(context).colorScheme.primaryContainer,
                      borderRadius: BorderRadius.circular(8.0),
                    ),
                    child: Icon(Icons.lan, color: Theme.of(context).colorScheme.onPrimaryContainer),
                  ),
                  const SizedBox(width: 16.0),
                  const Expanded(
                    child: Column(
                      crossAxisAlignment: CrossAxisAlignment.start,
                      children: [
                        Text('Informatics', style: TextStyle(fontSize: 16.0, fontWeight: FontWeight.bold)), // title-md
                        Text('Faculty of Engineering & IT', style: TextStyle(fontSize: 14.0, color: Colors.grey)), // body-md
                      ],
                    ),
                  ),
                ],
              ),
            ],
          ),
        ),
      ],
    );
  }

  Widget _buildStatBlock(
    BuildContext context, {
    required IconData icon,
    required String count,
    required String label,
    required Color iconColor,
  }) {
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
          Icon(icon, color: iconColor, size: 36.0),
          const SizedBox(height: 8.0),
          Text(count, style: TextStyle(fontSize: 22.0, fontWeight: FontWeight.bold, color: iconColor)), // headline-md
          Text(label, style: TextStyle(fontSize: 12.0, color: Theme.of(context).colorScheme.onSurfaceVariant)), // label-lg
        ],
      ),
    );
  }
}

// ==========================================
// COMPONENT: CONTACT INFORMATION CARD
// ==========================================
class _ContactInformationCard extends StatelessWidget {
  const _ContactInformationCard();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(32.0), // p-8
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerLowest,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.contact_page, color: Theme.of(context).colorScheme.primary),
              const SizedBox(width: 8.0),
              Text(
                'Contact Information',
                style: TextStyle(color: Theme.of(context).colorScheme.primary, fontSize: 22.0, fontWeight: FontWeight.bold), // headline-md
              ),
            ],
          ),
          const SizedBox(height: 24.0),
          _buildContactRow(context, icon: Icons.mail, title: 'Institutional Email', value: 'ahmad.fauzi@university.ac.id'),
          const SizedBox(height: 16.0),
          _buildContactRow(context, icon: Icons.location_on, title: 'Office Location', value: 'Engineering Tower, 4th Floor, Rm 402'),
          const SizedBox(height: 16.0),
          _buildContactRow(context, icon: Icons.call, title: 'Phone Extension', value: '+62-811-2345-678'),
        ],
      ),
    );
  }

  Widget _buildContactRow(BuildContext context, {required IconData icon, required String title, required String value}) {
    return Container(
      padding: const EdgeInsets.all(16.0),
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surface,
        borderRadius: BorderRadius.circular(8.0),
        border: Border.all(color: Colors.transparent),
      ),
      child: Row(
        children: [
          Icon(icon, color: Theme.of(context).colorScheme.primary),
          const SizedBox(width: 16.0),
          Expanded(
            child: Column(
              crossAxisAlignment: CrossAxisAlignment.start,
              children: [
                Text(title, style: TextStyle(fontSize: 12.0, color: Theme.of(context).colorScheme.onSurfaceVariant)), // label-lg
                Text(value, style: const TextStyle(fontSize: 16.0, fontWeight: FontWeight.bold)), // title-md
              ],
            ),
          ),
        ],
      ),
    );
  }
}

// ==========================================
// COMPONENT: ACADEMIC CREDENTIALS CARD
// ==========================================
class _AcademicCredentialsCard extends StatelessWidget {
  const _AcademicCredentialsCard();

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.all(32.0), // p-8
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerLowest,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(Icons.history_edu, color: Theme.of(context).colorScheme.primary),
              const SizedBox(width: 8.0),
              Text(
                'Academic Credentials',
                style: TextStyle(color: Theme.of(context).colorScheme.primary, fontSize: 22.0, fontWeight: FontWeight.bold), // headline-md
              ),
            ],
          ),
          const SizedBox(height: 24.0),
          _buildTimelineItem(
            context,
            isFirst: true,
            degree: 'Doctor of Computer Science (Ph.D)',
            institution: 'Nanyang Technological University, Singapore (2012)',
            specialization: 'Specialization in Neural Networks',
          ),
          _buildTimelineItem(
            context,
            degree: 'M.Sc. in Information Technology',
            institution: 'University of Indonesia (2005)',
          ),
          _buildTimelineItem(
            context,
            isLast: true,
            degree: 'B.Sc. in Computer Science',
            institution: 'University of Indonesia (2001)',
          ),
        ],
      ),
    );
  }

  Widget _buildTimelineItem(
    BuildContext context, {
    required String degree,
    required String institution,
    String? specialization,
    bool isFirst = false,
    bool isLast = false,
  }) {
    return IntrinsicHeight(
      child: Row(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Column(
            children: [
              Container(
                width: 16.0,
                height: 16.0,
                decoration: BoxDecoration(
                  color: isFirst ? Theme.of(context).colorScheme.primary : Theme.of(context).colorScheme.outlineVariant,
                  shape: BoxShape.circle,
                ),
              ),
              if (!isLast)
                Expanded(
                  child: Container(
                    width: 2.0,
                    color: Theme.of(context).colorScheme.primaryContainer,
                  ),
                ),
            ],
          ),
          const SizedBox(width: 16.0),
          Expanded(
            child: Padding(
              padding: const EdgeInsets.only(bottom: 24.0),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  Text(degree, style: const TextStyle(fontSize: 16.0, fontWeight: FontWeight.bold)), // title-md
                  Text(institution, style: TextStyle(fontSize: 14.0, color: Theme.of(context).colorScheme.onSurfaceVariant)), // body-md
                  if (specialization != null)
                    Padding(
                      padding: const EdgeInsets.only(top: 4.0),
                      child: Text(
                        specialization,
                        style: TextStyle(color: Theme.of(context).colorScheme.primary, fontSize: 11.0, fontWeight: FontWeight.bold), // label-md
                      ),
                    ),
                ],
              ),
            ),
          ),
        ],
      ),
    );
  }
}

// ==========================================
// COMPONENT: EXPERTISE & RESEARCH FOCUS
// ==========================================
class _ExpertiseSection extends StatelessWidget {
  const _ExpertiseSection();

  @override
  Widget build(BuildContext context) {
    // Struktur data Record untuk mempermudah perulangan item keahlian
    final List<({IconData icon, String title, String desc})> focusList = [
      (
        icon: Icons.psychology,
        title: 'Artificial Intelligence',
        desc: 'Focus on Deep Learning and Natural Language Processing applications.',
      ),
      (
        icon: Icons.storage,
        title: 'Big Data Analytics',
        desc: 'Distributed systems and large-scale data processing architectures.',
      ),
      (
        icon: Icons.security,
        title: 'Cybersecurity',
        desc: 'Threat intelligence and secure software development lifecycles.',
      ),
    ];

    final double screenWidth = MediaQuery.of(context).size.width;
    int crossAxisCount = 1;
    if (screenWidth >= 1024) {
      crossAxisCount = 3;
    } else if (screenWidth >= 600) {
      crossAxisCount = 2;
    }

    return Container(
      padding: const EdgeInsets.all(32.0), // p-8
      decoration: BoxDecoration(
        color: Theme.of(context).colorScheme.surfaceContainerLowest,
        borderRadius: BorderRadius.circular(12.0),
        border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(
            'Expertise & Research Focus',
            style: TextStyle(color: Theme.of(context).colorScheme.primary, fontSize: 22.0, fontWeight: FontWeight.bold), // headline-md
          ),
          const SizedBox(height: 24.0),
          GridView.builder(
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            itemCount: focusList.length,
            gridDelegate: SliverGridDelegateWithFixedCrossAxisCount(
              crossAxisCount: crossAxisCount,
              crossAxisSpacing: 16.0,
              mainAxisSpacing: 16.0,
              mainAxisExtent: 140.0,
            ),
            itemBuilder: (context, index) {
              final item = focusList[index];
              return Container(
                padding: const EdgeInsets.symmetric(horizontal: 24.0, vertical: 16.0), // py -> vertical padding
                decoration: BoxDecoration(
                  color: Theme.of(context).colorScheme.surface,
                  borderRadius: BorderRadius.circular(12.0),
                  border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
                ),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  mainAxisAlignment: MainAxisAlignment.center,
                  children: [
                    Icon(item.icon, color: Theme.of(context).colorScheme.primary),
                    const SizedBox(height: 8.0),
                    Text(item.title, style: const TextStyle(fontSize: 16.0, fontWeight: FontWeight.bold)), // title-md
                    Padding(
                      padding: const EdgeInsets.only(top: 4.0),
                      child: Text(
                        item.desc,
                        maxLines: 2,
                        overflow: TextOverflow.ellipsis,
                        style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontSize: 14.0), // body-md
                      ),
                    ),
                  ],
                ),
              );
            },
          ),
        ],
      ),
    );
  }
}
