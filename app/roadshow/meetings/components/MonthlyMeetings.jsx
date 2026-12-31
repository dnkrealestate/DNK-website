"use client";

import { useParams, useRouter } from "next/navigation";
import { MdArrowBack, MdEventNote } from "react-icons/md";
import MeetingsList from "./MeetingsList";
import Card from "@/app/dashboard/components/ui/Card";
import PageHeader from "@/app/dashboard/components/ui/PageHeader";
import Badge from "@/app/dashboard/components/ui/Badge";
import EmptyState from "@/app/dashboard/components/ui/EmptyState";

export default function MonthlyMeetings({ meetings = [] }) {
  const { slug: month } = useParams();
  const router = useRouter();

  const monthlyData = meetings.filter((item) => {
    if (!item.attendDate) return false;
    const [, monthNum, year] = item.attendDate.split("-");
    const key = `${year}-${String(monthNum).padStart(2, "0")}`;
    return key === month;
  });

  const label = month
    ? new Date(month + "-01").toLocaleString("default", {
        month: "long",
        year: "numeric",
      })
    : "Meetings";

  return (
    <div className="space-y-5">
      <button
        type="button"
        onClick={() => router.push("/roadshow/meetings")}
        className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-semibold text-slate-500 transition-colors hover:bg-slate-200/60 hover:text-slate-900"
      >
        <MdArrowBack className="text-sm" /> Back to months
      </button>

      <PageHeader
        eyebrow="Meeting Appointments"
        title={`${label} Meetings`}
        description="Review scheduled appointments and client contact details."
        badge={
          <Badge tone="info">
            {monthlyData.length} appointment{monthlyData.length === 1 ? "" : "s"}
          </Badge>
        }
      />

      {!monthlyData.length ? (
        <Card>
          <EmptyState
            icon={MdEventNote}
            title="No meetings for this month"
            description="Select another month to view scheduled appointments."
          />
        </Card>
      ) : (
        <MeetingsList meetings={monthlyData} />
      )}
    </div>
  );
}
