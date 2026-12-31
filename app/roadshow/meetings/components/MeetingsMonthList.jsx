"use client";

import { useRouter } from "next/navigation";
import { MdEventNote, MdArrowForward } from "react-icons/md";
import Card from "@/app/dashboard/components/ui/Card";
import PageHeader from "@/app/dashboard/components/ui/PageHeader";
import Badge from "@/app/dashboard/components/ui/Badge";
import EmptyState from "@/app/dashboard/components/ui/EmptyState";

export default function MeetingsMonthList({ meetings = [] }) {
  const router = useRouter();

  const yearMap = meetings.reduce((acc, item) => {
    if (!item.attendDate) return acc;
    const [, monthNum, year] = item.attendDate.split("-");
    if (!monthNum || !year) return acc;
    const monthKey = `${year}-${String(monthNum).padStart(2, "0")}`;
    if (!acc[year]) acc[year] = {};
    acc[year][monthKey] = (acc[year][monthKey] || 0) + 1;
    return acc;
  }, {});

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Events / Appointments"
        title="Meeting Appointments"
        description="Browse scheduled client meetings grouped by year and month."
        badge={
          <Badge tone="default">
            {meetings.length} total
          </Badge>
        }
      />

      {!meetings.length ? (
        <Card>
          <EmptyState
            icon={MdEventNote}
            title="No meetings scheduled yet"
            description="Appointments booked through the public meeting page will appear here."
          />
        </Card>
      ) : (
        <div className="space-y-8">
          {Object.keys(yearMap)
            .sort((a, b) => Number(b) - Number(a))
            .map((year) => (
              <div key={year}>
                <div className="mb-3 flex items-center gap-3">
                  <h2 className="text-sm font-bold uppercase tracking-wider text-slate-500">
                    {year}
                  </h2>
                  <div className="h-px flex-1 bg-slate-200/80" />
                </div>
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-4">
                  {Object.keys(yearMap[year])
                    .sort()
                    .reverse()
                    .map((month) => {
                      const count = yearMap[year][month];
                      return (
                        <Card
                          key={month}
                          hover
                          className="group flex cursor-pointer items-center justify-between p-5"
                          onClick={() => router.push(`/roadshow/meetings/${month}`)}
                        >
                          <div className="flex items-center gap-3.5">
                            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2C45]/10 text-[#0F2C45] transition-colors group-hover:bg-[#0F2C45] group-hover:text-white">
                              <MdEventNote className="text-xl" />
                            </div>
                            <div>
                              <h3 className="text-sm font-bold text-slate-900">
                                {new Date(month + "-01").toLocaleString("default", {
                                  month: "long",
                                })}
                              </h3>
                              <p className="text-xs font-medium text-slate-500">
                                {count} meeting{count === 1 ? "" : "s"}
                              </p>
                            </div>
                          </div>
                          <MdArrowForward className="text-slate-300 transition-transform group-hover:translate-x-0.5 group-hover:text-teal-600" />
                        </Card>
                      );
                    })}
                </div>
              </div>
            ))}
        </div>
      )}
    </div>
  );
}
