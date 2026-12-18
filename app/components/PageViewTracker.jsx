"use client";

import { useEffect, useRef } from "react";
import { usePathname } from "next/navigation";
import { trackPageView, sendHeartbeat } from "@/services/analyticsServices";

const VISITOR_KEY = "dnk_visitor_id";
const HEARTBEAT_INTERVAL_MS = 25000;

function getVisitorId() {
  try {
    let id = localStorage.getItem(VISITOR_KEY);
    if (!id) {
      id =
        typeof crypto !== "undefined" && crypto.randomUUID
          ? crypto.randomUUID()
          : `v-${Date.now()}-${Math.random().toString(36).slice(2)}`;
      localStorage.setItem(VISITOR_KEY, id);
    }
    return id;
  } catch (err) {
    return null;
  }
}

export default function PageViewTracker() {
  const pathname = usePathname();
  const isFirstLoad = useRef(true);

  useEffect(() => {
    if (!pathname || pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
      return;
    }

    // Initial page_view for AW-16927541094 fires from the inline SSR head tag;
    // fire page_view here only on subsequent client-side route transitions.
    if (isFirstLoad.current) {
      isFirstLoad.current = false;
    } else if (typeof window !== "undefined" && typeof window.gtag === "function") {
      window.gtag("event", "page_view", {
        send_to: "AW-16927541094",
        page_path: pathname,
        page_location: window.location.href,
      });
    }

    const visitorId = getVisitorId();
    if (visitorId) {
      trackPageView(pathname, visitorId, document.referrer);
    }
  }, [pathname]);

  // Periodic heartbeat keeps the visitor counted as "online" between page
  // views, not just at navigation. Paused while the tab is hidden.
  useEffect(() => {
    if (!pathname || pathname.startsWith("/dashboard") || pathname.startsWith("/admin")) {
      return;
    }
    const visitorId = getVisitorId();
    if (!visitorId) return;

    let interval = null;

    const ping = () => sendHeartbeat(visitorId);
    const start = () => {
      if (interval) return;
      ping();
      interval = setInterval(ping, HEARTBEAT_INTERVAL_MS);
    };
    const stop = () => {
      if (interval) {
        clearInterval(interval);
        interval = null;
      }
    };

    const handleVisibility = () => {
      if (document.visibilityState === "visible") start();
      else stop();
    };

    document.addEventListener("visibilitychange", handleVisibility);
    start();

    return () => {
      stop();
      document.removeEventListener("visibilitychange", handleVisibility);
    };
  }, [pathname]);

  return null;
}
