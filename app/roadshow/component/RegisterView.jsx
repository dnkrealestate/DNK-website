"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { MdHowToReg, MdArrowForward, MdPeople, MdEvent } from "react-icons/md";
import { userRoadshowServices } from "@/services/roadshowService";
import Card from "@/app/dashboard/components/ui/Card";
import PageHeader from "@/app/dashboard/components/ui/PageHeader";
import Badge from "@/app/dashboard/components/ui/Badge";
import EmptyState from "@/app/dashboard/components/ui/EmptyState";
import { SearchInput } from "@/app/dashboard/components/ui/Field";
import { KpiSkeletonGrid, Skeleton } from "@/app/dashboard/components/ui/Skeleton";

const RegisterView = () => {
  const [searchedEventList, setSearchedEventList] = useState([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");

  const { getClientRegister } = userRoadshowServices();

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
      const response = await getClientRegister();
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

  const totalClients = useMemo(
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

  return (
    <div className="space-y-6">
      <PageHeader
        eyebrow="Events / Self-Registration"
        title="Client Registration"
        description="Browse roadshow events, filter pre-registered guests, and send custom WhatsApp invitations."
      />

      {/* KPI Strip */}
      {loading ? (
        <KpiSkeletonGrid count={2} cols="sm:grid-cols-2" />
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
          <Card className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-teal-50 text-teal-600">
              <MdEvent className="text-xl" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {searchedEventList.length}
              </p>
              <p className="text-xs font-medium text-slate-500">Active Events</p>
            </div>
          </Card>

          <Card className="flex items-center gap-4 p-5">
            <div className="flex h-12 w-12 shrink-0 items-center justify-center rounded-2xl bg-violet-50 text-violet-600">
              <MdPeople className="text-xl" />
            </div>
            <div>
              <p className="text-2xl font-bold tabular-nums text-slate-900">
                {totalClients.toLocaleString()}
              </p>
              <p className="text-xs font-medium text-slate-500">Registered Clients</p>
            </div>
          </Card>
        </div>
      )}

      <div className="flex flex-wrap items-center justify-between gap-3">
        <h2 className="text-base font-bold text-slate-900">Select an Event</h2>
        <SearchInput
          placeholder="Search events..."
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </div>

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
            icon={MdHowToReg}
            title={
              searchedEventList.length === 0
                ? "No client registrations yet"
                : "No matching events"
            }
            description={
              searchedEventList.length === 0
                ? "Share your roadshow registration link to start collecting client sign-ups."
                : `No events match "${query}".`
            }
          />
        </Card>
      ) : (
        <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {filteredList.map((data, i) => {
            const slug = generateSlug(data.eventName);
            return (
              <Link
                href={`/roadshow/client-register/${slug}`}
                key={i}
                className="block h-full"
              >
                <Card hover className="group flex h-full flex-col justify-between p-5">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-teal-50 text-teal-700 transition-colors group-hover:bg-teal-600 group-hover:text-white">
                      <MdHowToReg className="text-xl" />
                    </div>
                    <Badge tone="info" dot>
                      {data.count} client{data.count === 1 ? "" : "s"}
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
                      <span>Updated {data.latestUpdate.toLocaleDateString()}</span>
                      <span className="inline-flex items-center gap-1 font-semibold text-teal-700">
                        Manage <MdArrowForward className="transition-transform group-hover:translate-x-0.5" />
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

export default RegisterView;
