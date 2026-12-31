"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  MdEvent,
  MdArrowForward,
  MdAdd,
  MdHowToReg,
  MdEventNote,
  MdGroups,
  MdCalendarToday,
} from "react-icons/md";
import { userRoadshowServices } from "@/services/roadshowService";
import Card from "@/app/dashboard/components/ui/Card";
import Badge from "@/app/dashboard/components/ui/Badge";
import EmptyState from "@/app/dashboard/components/ui/EmptyState";
import { SearchInput } from "@/app/dashboard/components/ui/Field";
import { KpiSkeletonGrid, Skeleton } from "@/app/dashboard/components/ui/Skeleton";

const RoadshowView = () => {
  const [searchedEventList, setSearchedEventList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const { getRoadshowRegister } = userRoadshowServices();

  const generateSlug = (name) =>
    name
      .toLowerCase()
      .replace(/[^\w\s-]/g, "")
      .trim()
      .replace(/\s+/g, "-");

  useEffect(() => {
    getEventData();
  }, []);

  const getEventData = async () => {
    try {
      const response = await getRoadshowRegister();
      if (response.success) {
        const eventArray = response.data || [];
        const eventMap = {};

        eventArray.forEach((item) => {
          const event = item.eventName || "Unnamed Event";
          if (!eventMap[event]) {
            eventMap[event] = {
              eventName: event,
              count: 1,
              latestUpdate: new Date(item.updatedAt),
            };
          } else {
            eventMap[event].count += 1;
            const newUpdated = new Date(item.updatedAt);
            if (newUpdated > eventMap[event].latestUpdate) {
              eventMap[event].latestUpdate = newUpdated;
            }
          }
        });

        const eventCountsArray = Object.values(eventMap).sort(
          (a, b) => b.latestUpdate - a.latestUpdate
        );

        setSearchedEventList(eventCountsArray);
      }
    } catch (err) {
      console.error("Error fetching event list:", err);
    } finally {
      setLoading(false);
    }
  };

  const totalCheckIns = useMemo(
    () => searchedEventList.reduce((sum, e) => sum + e.count, 0),
    [searchedEventList]
  );

  const filteredList = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return searchedEventList;
    return searchedEventList.filter((data) =>
      data.eventName.toLowerCase().includes(q)
    );
  }, [searchedEventList, query]);

  const latestEvent = searchedEventList[0];

  return (
    <div className="space-y-6">
      {/* Executive Welcome Hero */}
      <section className="relative overflow-hidden rounded-3xl bg-gradient-to-br from-[#0B1220] via-[#0F2C45] to-[#114B5F] p-6 text-white shadow-[0_12px_40px_rgba(15,44,69,0.22)] sm:p-7">
        <div
          className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-teal-400/20 blur-3xl"
          aria-hidden="true"
        />
        <div
          className="pointer-events-none absolute -bottom-24 left-1/3 h-64 w-64 rounded-full bg-[#CE8745]/20 blur-3xl"
          aria-hidden="true"
        />
        <div className="relative flex flex-wrap items-center justify-between gap-4">
          <div>
            <p className="mb-1.5 text-[11px] font-semibold uppercase tracking-[0.14em] text-teal-300">
              Roadshow Operations Center
            </p>
            <h1 className="text-2xl font-bold tracking-tight text-white sm:text-[28px]">
              Event Dashboard
            </h1>
            <p className="mt-1.5 max-w-xl text-sm text-slate-300">
              Track walk-in registrations, monitor live roadshow performance, and export attendee lists in one click.
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-2.5">
            <Link
              href="/roadshow/create"
              className="inline-flex items-center gap-1.5 rounded-xl bg-teal-500 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-teal-900/25 transition-all hover:bg-teal-400"
            >
              <MdAdd className="text-base" /> Create Roadshow
            </Link>
            <Link
              href="/roadshow/client-register"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
            >
              <MdHowToReg className="text-sm" /> Self-Registrations
            </Link>
            <Link
              href="/roadshow/meetings"
              className="inline-flex items-center gap-1.5 rounded-xl border border-white/20 bg-white/10 px-4 py-2.5 text-xs font-semibold text-white backdrop-blur-sm transition-all hover:bg-white/20"
            >
              <MdEventNote className="text-sm" /> Meetings
            </Link>
          </div>
        </div>
      </section>

      {/* KPI Summary */}
      {loading ? (
        <KpiSkeletonGrid count={3} cols="sm:grid-cols-3" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-3">
          <Card className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-sky-50 text-sky-600">
              <MdEvent className="text-xl" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {searchedEventList.length}
              </p>
              <p className="text-xs font-medium text-slate-500">Tracked Events</p>
            </div>
          </Card>

          <Card className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <MdGroups className="text-xl" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {totalCheckIns.toLocaleString()}
              </p>
              <p className="text-xs font-medium text-slate-500">Total Attendances</p>
            </div>
          </Card>

          <Card className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-amber-50 text-amber-600">
              <MdCalendarToday className="text-xl" />
            </div>
            <div className="min-w-0">
              <p className="truncate text-sm font-bold text-slate-900">
                {latestEvent ? latestEvent.eventName : "—"}
              </p>
              <p className="text-xs font-medium text-slate-500">
                {latestEvent
                  ? `Latest · ${latestEvent.count} check-in${latestEvent.count === 1 ? "" : "s"}`
                  : "No activity yet"}
              </p>
            </div>
          </Card>
        </div>
      )}

      {/* Search & Heading */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-base font-bold text-slate-900">All Events</h2>
          <p className="text-xs text-slate-500">
            Select an event card to view, filter, or export attendees
          </p>
        </div>
        <SearchInput
          placeholder="Search events..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

      {/* Cards */}
      {loading ? (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {Array.from({ length: 6 }).map((_, i) => (
            <Card key={i} className="space-y-4 p-5">
              <div className="flex items-center justify-between">
                <Skeleton className="h-11 w-11 rounded-xl" />
                <Skeleton className="h-5 w-20 rounded-full" />
              </div>
              <Skeleton className="h-4 w-2/3" />
              <Skeleton className="h-3 w-1/3" />
            </Card>
          ))}
        </div>
      ) : filteredList.length === 0 ? (
        <Card>
          <EmptyState
            icon={MdEvent}
            title={
              searchedEventList.length === 0 ? "No events yet" : "No matching events"
            }
            description={
              searchedEventList.length === 0
                ? "Create your first roadshow event to start collecting walk-in registrations."
                : `No event names match "${query}".`
            }
            action={
              searchedEventList.length === 0 && (
                <Link
                  href="/roadshow/create"
                  className="inline-flex items-center gap-1.5 rounded-xl bg-teal-600 px-4 py-2 text-xs font-semibold text-white hover:bg-teal-700"
                >
                  <MdAdd className="text-base" /> Create Roadshow
                </Link>
              )
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredList.map((data, i) => {
            const slug = generateSlug(data.eventName);
            return (
              <Link href={`/roadshow/register/${slug}`} key={i} className="block h-full">
                <Card hover className="group flex h-full flex-col justify-between p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-[#0F2C45]/10 text-[#0F2C45] transition-colors group-hover:bg-[#0F2C45] group-hover:text-white">
                      <MdEvent className="text-xl" />
                    </div>
                    <Badge tone="live" dot>
                      {data.count} {data.count === 1 ? "attendee" : "attendees"}
                    </Badge>
                  </div>

                  <div className="mt-4">
                    <h3
                      className="truncate text-sm font-bold text-slate-900 transition-colors group-hover:text-teal-700"
                      title={data.eventName}
                    >
                      {data.eventName}
                    </h3>
                    <div className="mt-3 flex items-center justify-between border-t border-slate-100 pt-3 text-xs text-slate-500">
                      <span>
                        Updated {data.latestUpdate.toLocaleDateString()}
                      </span>
                      <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
                        Open <MdArrowForward className="transition-transform group-hover:translate-x-0.5" />
                      </span>
                    </div>
                  </div>
                </Card>
              </Link>
            );
          })}
        </div>
      )}
    </div>
  );
};

export default RoadshowView;
