import { useEffect, useRef } from "react";
import { useLocation } from "react-router-dom";
import { publicApi } from "../api/client";

const VISITOR_KEY = "valuecon-visitor-id";

function visitorId() {
  let id = localStorage.getItem(VISITOR_KEY);
  if (!id) {
    id = crypto.randomUUID?.() ?? `${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 10)}`;
    localStorage.setItem(VISITOR_KEY, id);
  }
  return id;
}

/** Records one page view per route change for the superadmin Visitors report. */
export function VisitTracker() {
  const { pathname } = useLocation();
  const lastPath = useRef<string | null>(null);

  useEffect(() => {
    if (pathname.startsWith("/admin") || lastPath.current === pathname) return;
    let referrer = "";
    if (lastPath.current === null) {
      try {
        if (document.referrer && new URL(document.referrer).origin !== window.location.origin) {
          referrer = document.referrer;
        }
      } catch {
        /* ignore malformed referrer */
      }
    }
    lastPath.current = pathname;
    publicApi.track({ visitorId: visitorId(), path: pathname, referrer }).catch(() => {});
  }, [pathname]);

  return null;
}
