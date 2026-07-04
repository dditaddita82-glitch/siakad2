import 'package:flutter/material.dart';

class SiakadAnnouncementsPage extends StatelessWidget {
  const SiakadAnnouncementsPage({super.key});

  @override
  Widget build(BuildContext context) {
    final double screenWidth = MediaQuery.of(context).size.width;
    final bool isDesktop = screenWidth >= 768;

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
                const _SearchAndFilterHeader(),
                const SizedBox(height: 24.0),
                _buildResponsiveGrid(context, isDesktop),
                const SizedBox(height: 32.0), // mt-stack-lg
                const _PaginationLayout(),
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
        children: [
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                flex: 8, // md:col-span-8
                child: _FeaturedAnnouncementCard(),
              ),
              SizedBox(width: 24.0),
              Expanded(
                flex: 4, // md:col-span-4
                child: _SecondaryAnnouncementCard(),
              ),
            ],
          ),
          SizedBox(height: 24.0),
          _SmallListAnnouncements(),
        ],
      );
    } else {
      return const Column(
        children: [
          _FeaturedAnnouncementCard(),
          SizedBox(height: 24.0),
          _SecondaryAnnouncementCard(),
          SizedBox(height: 24.0),
          _SmallListAnnouncements(),
        ],
      );
    }
  }
}

// ==========================================
// COMPONENT: SEARCH & FILTER HEADER
// ==========================================
class _SearchAndFilterHeader extends StatelessWidget {
  const _SearchAndFilterHeader();

  @override
  Widget build(BuildContext context) {
    final double width = MediaQuery.of(context).size.width;
    final bool isDesktop = width >= 768;

    final headerText = Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          'News & Announcements',
          style: TextStyle(
            color: Theme.of(context).colorScheme.primary,
            fontSize: 28.0, // headline-lg
            fontWeight: FontWeight.bold,
          ),
        ),
        Padding(
          padding: const EdgeInsets.only(top: 8.0), // mb-unit / top: 8
          child: Text(
            'Stay updated with the latest academic policies, financial disbursements, and campus events tailored for faculty members.',
            style: TextStyle(
              color: Theme.of(context).colorScheme.onSurfaceVariant,
              fontSize: 14.0, // body-md
            ),
          ),
        ),
      ],
    );

    final searchField = SizedBox(
      width: isDesktop ? 384.0 : double.infinity, // w-full / md:w-96
      child: TextField(
        decoration: InputDecoration(
          hintText: 'Search announcements...',
          prefixIcon: Icon(Icons.search, color: Theme.of(context).colorScheme.outline),
          filled: true,
          fillColor: Theme.of(context).colorScheme.surfaceContainerLowest,
          contentPadding: const EdgeInsets.symmetric(vertical: 12.0),
          border: OutlineInputBorder(
            borderRadius: BorderRadius.circular(8.0),
            borderSide: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
          ),
          enabledBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(8.0),
            borderSide: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
          ),
          focusedBorder: OutlineInputBorder(
            borderRadius: BorderRadius.circular(8.0),
            borderSide: BorderSide(color: Theme.of(context).colorScheme.primary),
          ),
        ),
      ),
    );

    final chipsList = [
      (label: 'All News', isActive: true),
      (label: 'Academic', isActive: false),
      (label: 'Financial', isActive: false),
      (label: 'Event', isActive: false),
      (label: 'Research', isActive: false),
    ];

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        if (isDesktop)
          Row(
            mainAxisAlignment: MainAxisAlignment.spaceBetween,
            crossAxisAlignment: CrossAxisAlignment.end,
            children: [
              Expanded(child: headerText),
              const SizedBox(width: 16.0),
              searchField,
            ],
          )
        else ...[
          headerText,
          const SizedBox(height: 16.0),
          searchField,
        ],
        const SizedBox(height: 16.0), // mt-stack-md
        Wrap(
          spacing: 8.0,
          runSpacing: 8.0,
          children: chipsList.map((chip) {
            return ChoiceChip(
              label: Text(chip.label),
              selected: chip.isActive,
              onSelected: (bool selected) {},
              selectedColor: Theme.of(context).colorScheme.primaryContainer,
              backgroundColor: Theme.of(context).colorScheme.surfaceContainerHigh,
              labelStyle: TextStyle(
                color: chip.isActive
                    ? Theme.of(context).colorScheme.onPrimaryContainer
                    : Theme.of(context).colorScheme.onSurfaceVariant,
                fontWeight: FontWeight.bold,
                fontSize: 12.0, // label-lg
              ),
              shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(24.0)),
              side: BorderSide.none,
              showCheckmark: false,
            );
          }).toList(),
        ),
      ],
    );
  }
}

// ==========================================
// COMPONENT: FEATURED ANNOUNCEMENT (8 COL)
// ==========================================
class _FeaturedAnnouncementCard extends StatelessWidget {
  const _FeaturedAnnouncementCard();

  @override
  Widget build(BuildContext context) {
    final double width = MediaQuery.of(context).size.width;
    final bool isLargeLayout = width >= 1024; // lg: layout break

    final cardMedia = Stack(
      children: [
        Image.network(
          'https://lh3.googleusercontent.com/aida-public/AB6AXuBYWxTB4uunXMOMhtdBZJaWwHAKeIpSxcgHIiojFuYgMHuKUsIb8N0NpADo_duwBXeu5vrl6fckl7Neb-s2a-hVvNhcrWsa2Jz4MixT1oXfh_lVRFG44fUsXF0AWLoSyXTcvWhotCBCCa-jrMfVKgXGBHk3n6l0OPcxmcsvdykNhgMyie9Y8HPuhFwiQ4keqrV6wlkU010OYOHCo2XmLYoTERIp3PTEWuVWazAQsNybn15GWuXcbbVbA5Q4FScDMq5kK2TyZ5UR5Nc',
          width: isLargeLayout ? width * 0.35 : double.infinity,
          height: 256.0,
          fit: BoxFit.cover,
        ),
        Positioned(
          top: 16.0,
          left: 16.0,
          child: Container(
            padding: const EdgeInsets.symmetric(horizontal: 12.0, vertical: 4.0),
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.primary,
              borderRadius: BorderRadius.circular(4.0),
            ),
            child: const Text(
              'ACADEMIC',
              style: TextStyle(color: Colors.white, fontSize: 12.0, fontWeight: FontWeight.bold),
            ),
          ),
        ),
      ],
    );

    final cardContent = Padding(
      padding: const EdgeInsets.all(24.0), // p-stack-lg
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        mainAxisAlignment: MainAxisAlignment.center,
        children: [
          Text(
            'OCTOBER 24, 2023',
            style: TextStyle(
              color: Theme.of(context).colorScheme.outline,
              fontSize: 11.0, // label-md
              fontWeight: FontWeight.bold,
              letterSpacing: 1.2,
            ),
          ),
          const SizedBox(height: 4.0), // mb-unit
          Text(
            'Implementation of the New Hybrid Learning Curriculum 2024',
            style: TextStyle(
              color: Theme.of(context).colorScheme.primary,
              fontSize: 22.0, // headline-md
              fontWeight: FontWeight.bold,
              height: 1.2,
            ),
          ),
          Padding(
            padding: const EdgeInsets.only(top: 8.0, bottom: 16.0), // mb-stack-md / top: 8
            child: Text(
              'Starting next semester, the University will transition to a 60/40 hybrid model. Lecturers are required to submit their updated syllabus through the SIAKAD portal for review by the Academic Senate.',
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
              style: TextStyle(
                color: Theme.of(context).colorScheme.onSurfaceVariant,
                fontSize: 14.0, // body-md
              ),
            ),
          ),
          Row(
            children: [
              Text(
                'READ FULL ARTICLE',
                style: TextStyle(
                  color: Theme.of(context).colorScheme.primary,
                  fontSize: 12.0, // label-lg
                  fontWeight: FontWeight.bold,
                ),
              ),
              const SizedBox(width: 8.0),
              Icon(Icons.arrow_forward, size: 18.0, color: Theme.of(context).colorScheme.primary),
            ],
          ),
        ],
      ),
    );

    return InkWell(
      onTap: () {},
      child: Container(
        decoration: BoxDecoration(
          color: Theme.of(context).colorScheme.surfaceContainerLowest,
          borderRadius: BorderRadius.circular(12.0),
          border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
        ),
        clipBehavior: Clip.antiAlias,
        child: isLargeLayout
            ? Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  cardMedia,
                  Expanded(child: cardContent),
                ],
              )
            : Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  cardMedia,
                  cardContent,
                ],
              ),
      ),
    );
  }
}

// ==========================================
// COMPONENT: SECONDARY ANNOUNCEMENT (4 COL)
// ==========================================
class _SecondaryAnnouncementCard extends StatelessWidget {
  const _SecondaryAnnouncementCard();

  @override
  Widget build(BuildContext context) {
    return InkWell(
      onTap: () {},
      child: Container(
        padding: const EdgeInsets.all(16.0), // p-stack-md
        decoration: BoxDecoration(
          color: Theme.of(context).colorScheme.surfaceContainerLowest,
          borderRadius: BorderRadius.circular(12.0),
          border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Container(
              height: 192.0, // h-48
              width: double.infinity,
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(8.0),
              ),
              clipBehavior: Clip.antiAlias,
              child: Image.network(
                'https://lh3.googleusercontent.com/aida-public/AB6AXuB0EXdc88GlV9BOkkIrXkb4pvBYcwhg8fvDbs5ah82jysvGSv59PjQyvnyPnhWe_rioDzUyJ3aHwmwRciJ6l7uhH3tzDpgEGbH7z69yIvumCdnM5PWhq_0MD8T_e_iz7vFiZRMaPYwnuxFMGDaClVamokToIlTCRdXUZ3mREJYuHY3i_K1bsYBcpBJhNWmSJad2aSnz4bZXo0g8gzq5lLl3LdsmE8BvJhNvGnFJdDLw86JJ58RhtglxDDlcagtUa6bOX2nkoTH0gpU',
                fit: BoxFit.cover,
              ),
            ),
            const SizedBox(height: 16.0), // mb-stack-md
            Row(
              mainAxisAlignment: MainAxisAlignment.spaceBetween,
              children: [
                Container(
                  padding: const EdgeInsets.symmetric(horizontal: 8.0, vertical: 2.0),
                  decoration: BoxDecoration(
                    color: Theme.of(context).colorScheme.onSecondaryContainer.withOpacity(0.1),
                    borderRadius: BorderRadius.circular(4.0),
                  ),
                  child: Text(
                    'FINANCIAL',
                    style: TextStyle(
                      color: Theme.of(context).colorScheme.onSecondaryContainer,
                      fontSize: 12.0, // label-lg
                      fontWeight: FontWeight.bold,
                    ),
                  ),
                ),
                Text(
                  'OCT 22',
                  style: TextStyle(color: Theme.of(context).colorScheme.outline, fontSize: 11.0),
                ),
              ],
            ),
            Padding(
              padding: const EdgeInsets.only(top: 8.0), // mb-unit / top: 8
              child: Text(
                'Research Grant Disbursement Phase II',
                style: TextStyle(
                  color: Theme.of(context).colorScheme.primary,
                  fontSize: 18.0, // title-lg
                  fontWeight: FontWeight.bold,
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.only(top: 4.0),
              child: Text(
                'Funds for the approved international research projects have been disbursed to the respective department accounts.',
                maxLines: 2,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontSize: 14.0),
              ),
            ),
          ],
        ),
      ),
    );
  }
}

// ==========================================
// COMPONENT: SMALL LIST ITEMS (12 COL)
// ==========================================
class _SmallListAnnouncements extends StatelessWidget {
  const _SmallListAnnouncements();

  @override
  Widget build(BuildContext context) {
    final double width = MediaQuery.of(context).size.width;
    final bool showThumbnail = width >= 576; // sm: breakpoint evaluation

    // Struktur modern Dart 3+ Records untuk mapping internal item
    final listItems = [
      (
        tag: 'EVENT',
        date: 'OCT 20, 2023',
        title: 'Annual Faculty Recognition Night: Call for Nominations',
        desc: 'Nominate your colleagues for excellence in teaching and community service before the end of the month.',
        imgUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuAOCmwkxQ0CAaipUzU8g3A6ruZ6Ac5-LEbxbEjtwGyLJVvJs38LIcH9MAl0-LZsOaYXP0eaygmhP9wGLXwFm60LTTsjUMdgt2uVcW1g1RdvSt383tTvThvaPoZBNZQn8_Dwi9SG6R0oGzydhQ4i1fnNnbiRRg24IIenT2icOA9WOPBaA8byiV2Ds7r_ZSVk-y9zU1l22RXp3itzLuJDr5D3Jmg1DBXem8lHFc4JC3RreJq1QVHOykisp778Cr91YYsUqQMULR_ulb8',
        tagBg: Theme.of(context).colorScheme.tertiaryContainer,
        tagText: Theme.of(context).colorScheme.onTertiaryContainer,
      ),
      (
        tag: 'ACADEMIC',
        date: 'OCT 18, 2023',
        title: 'Maintenance Window: Portal Downtime for Grading Migration',
        desc: 'The SIAKAD portal will be offline this Saturday from 02:00 AM to 06:00 AM for database optimization.',
        imgUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDdMpH753iaQOnxyqTr740wpztlEWHY1JSDn5SaLK3EeOtim5kX1baRKr5569fhS-cUPckX-Eag4DJ2UFYfVm9Pz0WhqctiBtUkX4B5VCTdb0de4n3RX8EicZlJ0_77CG-coECCSbN-STGPiyLSObZskGVBgncb2gvZsJqbZNM3YKgvlT7EmHk__N28yoeAdSRb8--19x0P5i0hHacz8Q4ph5Ruo2eX80nKaCAqjnxpKE54e7QM2KDaTAO8HdebJ1svMsoILPfrGmU',
        tagBg: Theme.of(context).colorScheme.primaryFixed,
        tagText: Theme.of(context).colorScheme.onPrimaryFixed,
      ),
      (
        tag: 'FINANCIAL',
        date: 'OCT 15, 2023',
        title: 'Update on Health Insurance Premiums for Faculty',
        desc: 'Detailed breakdown of the new insurance benefits and premium adjustments for the upcoming fiscal year.',
        imgUrl: 'https://lh3.googleusercontent.com/aida-public/AB6AXuDyP2tMQUwsS1lNLMBieOhtdi66wapEym8yQ1aaGOtZfWN2xU8_VHz8w8DxsD3uPyyYZR1M7nkFk0e0QwIrrI7FvZhtMT8X7dDprtEZLczpkW1KrSvzmzIdUjPYDTk83DB3dRJDLfObbH6HsqF4_Gsg03K0mKBqWRUWqed_KoBCOB5fhVxFbTe60-cxj5BgbUki5--8NkW07tUdUXi75SP3w1UMbRtJXWQNEYBs87aYvSiwJvwPzZ77uQPZ4YP4q9Lp1AbOh-jdv40',
        tagBg: Theme.of(context).colorScheme.secondaryFixed,
        tagText: Theme.of(context).colorScheme.onSecondaryFixed,
      ),
    ];

    return ListView.separated(
      shrinkWrap: true,
      physics: const NeverScrollableScrollPhysics(),
      itemCount: listItems.length,
      separatorBuilder: (_, __) => const SizedBox(height: 16.0),
      itemBuilder: (context, index) {
        final item = listItems[index];
        return InkWell(
          onTap: () {},
          borderRadius: BorderRadius.circular(12.0),
          child: Container(
            padding: const EdgeInsets.all(16.0),
            decoration: BoxDecoration(
              color: Theme.of(context).colorScheme.surfaceContainerLowest,
              borderRadius: BorderRadius.circular(12.0),
              border: Border.all(color: Theme.of(context).colorScheme.outlineVariant),
            ),
            child: Row(
              children: [
                if (showThumbnail) ...[
                  Container(
                    width: 96.0,
                    height: 96.0,
                    decoration: BoxDecoration(
                      color: Theme.of(context).colorScheme.surfaceContainer,
                      borderRadius: BorderRadius.circular(8.0),
                    ),
                    clipBehavior: Clip.antiAlias,
                    child: Image.network(item.imgUrl, fit: BoxFit.cover),
                  ),
                  const SizedBox(width: 24.0), // gap-6
                ],
                Expanded(
                  child: Column(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: [
                      Row(
                        children: [
                          Container(
                            padding: const EdgeInsets.symmetric(horizontal: 8.0, vertical: 2.0),
                            decoration: BoxDecoration(
                              color: item.tagBg,
                              borderRadius: BorderRadius.circular(4.0),
                            ),
                            child: Text(
                              item.tag,
                              style: TextStyle(color: item.tagText, fontSize: 12.0, fontWeight: FontWeight.bold),
                            ),
                          ),
                          const SizedBox(width: 12.0),
                          Text(
                            item.date,
                            style: TextStyle(color: Theme.of(context).colorScheme.outline, fontSize: 11.0),
                          ),
                        ],
                      ),
                      Padding(
                        padding: const EdgeInsets.only(top: 4.0), // mb-unit
                        child: Text(
                          item.title,
                          style: TextStyle(
                            color: Theme.of(context).colorScheme.onSurface,
                            fontSize: 16.0, // title-md
                            fontWeight: FontWeight.bold,
                          ),
                        ),
                      ),
                      Padding(
                        padding: const EdgeInsets.only(top: 4.0),
                        child: Text(
                          item.desc,
                          maxLines: 1,
                          overflow: TextOverflow.ellipsis,
                          style: TextStyle(color: Theme.of(context).colorScheme.onSurfaceVariant, fontSize: 14.0),
                        ),
                      ),
                    ],
                  ),
                ),
                const SizedBox(width: 16.0),
                Icon(Icons.chevron_right, color: Theme.of(context).colorScheme.outline),
              ],
            ),
          ),
        );
      },
    );
  }
}

// ==========================================
// COMPONENT: PAGINATION LAYOUT
// ==========================================
class _PaginationLayout extends StatelessWidget {
  const _PaginationLayout();

  @override
  Widget build(BuildContext context) {
    return Row(
      mainAxisAlignment: MainAxisAlignment.center,
      children: [
        OutlinedButton(
          onPressed: null, // Disabled state simulation
          style: OutlinedButton.styleFrom(
            minimumSize: const Size(40, 40),
            padding: EdgeInsets.zero,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8.0)),
            side: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
          ),
          child: const Icon(Icons.chevron_left, size: 20.0),
        ),
        const SizedBox(width: 8.0),
        ElevatedButton(
          onPressed: () {},
          style: ElevatedButton.styleFrom(
            backgroundColor: Theme.of(context).colorScheme.primary,
            foregroundColor: Colors.white,
            minimumSize: const Size(40, 40),
            padding: EdgeInsets.zero,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8.0)),
            elevation: 0,
          ),
          child: const Text('1', style: TextStyle(fontSize: 12.0, fontWeight: FontWeight.bold)),
        ),
        const SizedBox(width: 8.0),
        _buildPageNumberButton(context, label: '2'),
        const SizedBox(width: 8.0),
        _buildPageNumberButton(context, label: '3'),
        const SizedBox(width: 8.0),
        Padding(
          padding: const EdgeInsets.symmetric(horizontal: 8.0),
          child: Text('...', style: TextStyle(color: Theme.of(context).colorScheme.outline)),
        ),
        const SizedBox(width: 8.0),
        OutlinedButton(
          onPressed: () {},
          style: OutlinedButton.styleFrom(
            minimumSize: const Size(40, 40),
            padding: EdgeInsets.zero,
            shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8.0)),
            side: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
          ),
          child: const Icon(Icons.chevron_right, size: 20.0),
        ),
      ],
    );
  }

  Widget _buildPageNumberButton(BuildContext context, {required String label}) {
    return OutlinedButton(
      onPressed: () {},
      style: OutlinedButton.styleFrom(
        foregroundColor: Theme.of(context).colorScheme.onSurface,
        minimumSize: const Size(40, 40),
        padding: EdgeInsets.zero,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(8.0)),
        side: BorderSide(color: Theme.of(context).colorScheme.outlineVariant),
      ),
      child: Text(label, style: const TextStyle(fontSize: 12.0, fontWeight: FontWeight.bold)),
    );
  }
}
