"use client";

import { useMemo, useState } from "react";
import {
  IconMail,
  IconChecks,
  IconUsers,
  IconCircleCheck,
  IconClockHour4,
  IconAlertCircle,
  IconChevronLeft,
  IconChevronRight,
  IconEye,
  IconChartLine,
  IconAlertTriangle,
  IconClock,
  IconUserPin,
} from "@tabler/icons-react";

type StudentStatus = "APPROVED" | "PENDING" | "NOT STARTED";

interface StudentRow {
  nim: string;
  name: string;
  major: string;
  semester: number;
  status: StudentStatus;
}

const students: StudentRow[] = [
  {
    nim: "20210801234",
    name: "Aditya Rahman",
    major: "Informatics",
    semester: 5,
    status: "APPROVED",
  },
  {
    nim: "20210801235",
    name: "Sarah Aliyah",
    major: "Visual Comm. Design",
    semester: 5,
    status: "PENDING",
  },
  {
    nim: "20230101456",
    name: "Budi Santoso",
    major: "Information Systems",
    semester: 1,
    status: "NOT STARTED",
  },
  {
    nim: "20210801238",
    name: "Fanya Putri",
    major: "Informatics",
    semester: 5,
    status: "APPROVED",
  },
  {
    nim: "20220901772",
    name: "Kevin Wijaya",
    major: "Law",
    semester: 3,
    status: "PENDING",
  },
];

function StatusBadge({ status }: { status: StudentStatus }) {
  const styles: Record<StudentStatus, string> = {
    APPROVED: "bg-primary/10 text-primary",
    PENDING: "bg-accent text-accent-foreground",
    "NOT STARTED": "bg-destructive/10 text-destructive",
  };
  return (
    <span
      className={`rounded px-2 py-0.5 text-[11px] font-semibold ${styles[status]}`}
    >
      {status}
    </span>
  );
}

export default function KrsMonitoringPage() {
  const query = "";
  const [selected, setSelected] = useState<Set<string>>(new Set());

  const filteredStudents = useMemo(() => {
    const q = query.toLowerCase();
    return students.filter((s) =>
      `${s.nim} ${s.name} ${s.major} ${s.semester} ${s.status}`
        .toLowerCase()
        .includes(q),
    );
  }, [query]);

  const toggleRow = (nim: string) => {
    setSelected((prev) => {
      const next = new Set(prev);
      if (next.has(nim)) next.delete(nim);
      else next.add(nim);
      return next;
    });
  };

  return (
    <div className="min-h-screen bg-background text-foreground">
      <main className="min-h-screen">
        {/* Top Navigation */}

        {/* Content Canvas */}
        <div className="mx-auto max-w-7xl p-10">
          <div className="mb-8 flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <h2 className="text-3xl font-semibold text-primary">
                KRS Monitoring
              </h2>
              <p className="text-sm text-muted-foreground">
                Academic Year 2023/2024 - Odd Semester
              </p>
            </div>
            <div className="flex gap-2">
              <button className="flex items-center gap-1.5 rounded-lg border border-primary px-4 py-2 text-sm font-semibold text-primary transition-colors hover:bg-accent">
                <IconMail className="size-4" />
                Send Reminders
              </button>
              <button className="flex items-center gap-1.5 rounded-lg bg-primary px-4 py-2 text-sm font-semibold text-primary-foreground transition-transform active:scale-95">
                <IconChecks className="size-4" />
                Bulk Approve
              </button>
            </div>
          </div>

          {/* Bento Summary Cards */}
          <div className="mb-8 grid grid-cols-1 gap-6 md:grid-cols-4">
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="mb-4 flex items-start justify-between">
                <span className="rounded-lg bg-accent p-2 text-accent-foreground">
                  <IconUsers className="size-5" />
                </span>
                <span className="text-xs text-muted-foreground">
                  Total Students
                </span>
              </div>
              <div className="mb-1 text-5xl font-bold leading-none">4,280</div>
              <div className="text-xs font-bold text-primary">
                100% Enrollment
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="mb-4 flex items-start justify-between">
                <span className="rounded-lg bg-primary/10 p-2 text-primary">
                  <IconCircleCheck className="size-5" />
                </span>
                <span className="text-xs text-muted-foreground">Approved</span>
              </div>
              <div className="mb-1 text-5xl font-bold leading-none">3,120</div>
              <div className="text-xs font-bold text-primary">
                72.9% Progress
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="mb-4 flex items-start justify-between">
                <span className="rounded-lg bg-accent p-2 text-accent-foreground">
                  <IconClockHour4 className="size-5" />
                </span>
                <span className="text-xs text-muted-foreground">
                  Pending Approval
                </span>
              </div>
              <div className="mb-1 text-5xl font-bold leading-none">850</div>
              <div className="text-xs font-bold text-accent-foreground">
                Requires Action
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card p-6">
              <div className="mb-4 flex items-start justify-between">
                <span className="rounded-lg bg-destructive/10 p-2 text-destructive">
                  <IconAlertCircle className="size-5" />
                </span>
                <span className="text-xs text-muted-foreground">
                  Not Started
                </span>
              </div>
              <div className="mb-1 text-5xl font-bold leading-none">310</div>
              <div className="text-xs font-bold text-destructive">
                Critical Follow-up
              </div>
            </div>
          </div>

          {/* Data Table Section */}
          <div className="overflow-hidden rounded-xl border border-border bg-card">
            <div className="flex flex-col justify-between gap-4 border-b border-border bg-secondary p-4 md:flex-row md:items-center">
              <div className="flex gap-2">
                <select className="rounded-lg border border-border bg-card px-4 py-1.5 text-sm font-semibold focus:border-primary focus:ring-ring">
                  <option>All Majors</option>
                  <option>Informatics</option>
                  <option>Visual Communication Design</option>
                  <option>Information Systems</option>
                </select>
                <select className="rounded-lg border border-border bg-card px-4 py-1.5 text-sm font-semibold focus:border-primary focus:ring-ring">
                  <option>All Semesters</option>
                  <option>Semester 1</option>
                  <option>Semester 3</option>
                  <option>Semester 5</option>
                  <option>Semester 7</option>
                </select>
              </div>
              <div className="flex items-center gap-1">
                <span className="text-xs text-muted-foreground">
                  Showing {filteredStudents.length} of 4,280
                </span>
                <div className="ml-2 flex gap-1">
                  <button className="rounded p-1 transition-colors hover:bg-secondary">
                    <IconChevronLeft className="size-5" />
                  </button>
                  <button className="rounded p-1 transition-colors hover:bg-secondary">
                    <IconChevronRight className="size-5" />
                  </button>
                </div>
              </div>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full border-collapse text-left">
                <thead>
                  <tr className="border-b border-border bg-secondary">
                    <th className="px-6 py-4">
                      <input
                        type="checkbox"
                        className="rounded border-border text-primary focus:ring-ring"
                      />
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      NIM
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Student Name
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Major
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Sem
                    </th>
                    <th className="px-6 py-4 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      KRS Status
                    </th>
                    <th className="px-6 py-4 text-right text-xs font-semibold uppercase tracking-wider text-muted-foreground">
                      Actions
                    </th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-border">
                  {filteredStudents.map((s) => (
                    <tr
                      key={s.nim}
                      onClick={() => toggleRow(s.nim)}
                      className="cursor-pointer transition-colors hover:bg-accent/40"
                    >
                      <td
                        className="px-6 py-4"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <input
                          type="checkbox"
                          checked={selected.has(s.nim)}
                          onChange={() => toggleRow(s.nim)}
                          className="rounded border-border text-primary focus:ring-ring"
                        />
                      </td>
                      <td className="px-6 py-4 text-sm font-semibold">
                        {s.nim}
                      </td>
                      <td className="px-6 py-4 text-sm">{s.name}</td>
                      <td className="px-6 py-4 text-sm text-muted-foreground">
                        {s.major}
                      </td>
                      <td className="px-6 py-4 text-sm">{s.semester}</td>
                      <td className="px-6 py-4">
                        <StatusBadge status={s.status} />
                      </td>
                      <td className="px-6 py-4 text-right">
                        <div
                          className="flex justify-end gap-2"
                          onClick={(e) => e.stopPropagation()}
                        >
                          {s.status !== "APPROVED" && (
                            <button className="text-muted-foreground transition-colors hover:text-primary">
                              {s.status === "NOT STARTED" ? (
                                <IconMail className="size-5" />
                              ) : (
                                <IconCircleCheck className="size-5" />
                              )}
                            </button>
                          )}
                          <button className="text-muted-foreground transition-colors hover:text-primary">
                            <IconEye className="size-5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
            <div className="flex items-center justify-between border-t border-border bg-secondary p-4">
              <span className="text-xs font-semibold text-muted-foreground">
                Page 1 of 428
              </span>
              <div className="flex gap-2">
                <button
                  disabled
                  className="rounded-lg border border-border px-4 py-1.5 text-sm font-semibold transition-colors hover:bg-secondary disabled:opacity-50"
                >
                  Previous
                </button>
                <button className="rounded-lg bg-primary px-4 py-1.5 text-sm font-semibold text-primary-foreground transition-transform active:scale-95">
                  Next
                </button>
              </div>
            </div>
          </div>

          {/* Dashboard Analytics Preview Section */}
          <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2">
            <div className="rounded-xl border border-border bg-card/80 p-6 backdrop-blur">
              <h3 className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-primary">
                <IconChartLine className="size-5" />
                Daily Registration Trend
              </h3>
              <div className="relative flex h-48 w-full items-end justify-between border-b border-l border-border px-4 pb-1">
                <div className="group relative h-[40%] w-8 cursor-pointer rounded-t-sm bg-primary transition-all hover:h-[45%]">
                  <span className="absolute -top-6 left-1/2 -translate-x-1/2 rounded bg-foreground px-1 py-0.5 text-[11px] text-background opacity-0 transition-opacity group-hover:opacity-100">
                    120
                  </span>
                </div>
                <div className="h-[65%] w-8 cursor-pointer rounded-t-sm bg-primary transition-all hover:h-[70%]" />
                <div className="h-[55%] w-8 cursor-pointer rounded-t-sm bg-primary transition-all hover:h-[60%]" />
                <div className="h-[85%] w-8 cursor-pointer rounded-t-sm bg-primary transition-all hover:h-[90%]" />
                <div className="h-[95%] w-8 cursor-pointer rounded-t-sm bg-primary/60 transition-all hover:h-[100%]" />
                <div className="h-[70%] w-8 cursor-pointer rounded-t-sm bg-primary transition-all hover:h-[75%]" />
                <div className="h-[60%] w-8 cursor-pointer rounded-t-sm bg-primary transition-all hover:h-[65%]" />
              </div>
              <div className="mt-2 flex justify-between px-4 text-xs text-muted-foreground">
                <span>Mon</span>
                <span>Tue</span>
                <span>Wed</span>
                <span>Thu</span>
                <span>Fri</span>
                <span>Sat</span>
                <span>Sun</span>
              </div>
            </div>
            <div className="rounded-xl border border-border bg-card/80 p-6 backdrop-blur">
              <h3 className="mb-4 flex items-center gap-1.5 text-sm font-semibold text-primary">
                <IconAlertTriangle className="size-5" />
                Unresolved Conflicts
              </h3>
              <div className="space-y-4">
                <div className="flex cursor-pointer items-center justify-between rounded-lg border border-transparent p-2 transition-colors hover:border-border hover:bg-secondary">
                  <div className="flex items-center gap-4">
                    <div className="flex size-10 items-center justify-center rounded-full bg-destructive/10 text-destructive">
                      <IconClock className="size-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">
                        Room Overlap - CS102
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Informatics Dept • 12 Students Affected
                      </div>
                    </div>
                  </div>
                  <IconChevronRight className="size-5 text-muted-foreground" />
                </div>
                <div className="flex cursor-pointer items-center justify-between rounded-lg border border-transparent p-2 transition-colors hover:border-border hover:bg-secondary">
                  <div className="flex items-center gap-4">
                    <div className="flex size-10 items-center justify-center rounded-full bg-accent text-accent-foreground">
                      <IconUserPin className="size-5" />
                    </div>
                    <div>
                      <div className="text-sm font-semibold">
                        Credit Limit Exceeded
                      </div>
                      <div className="text-xs text-muted-foreground">
                        3 Students • Requires Dean Override
                      </div>
                    </div>
                  </div>
                  <IconChevronRight className="size-5 text-muted-foreground" />
                </div>
              </div>
              <button className="mt-4 w-full py-1.5 text-sm font-semibold text-primary transition-all hover:underline">
                View All Issues (14)
              </button>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}
