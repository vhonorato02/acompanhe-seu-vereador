"use client";

import { usePathname } from "next/navigation";
import { useEffect, useState, useSyncExternalStore } from "react";
import { OFFLINE_NOTICE } from "@/lib/content/pwa";

const SAVED_AT = "x-acompanhe-salvo-em";

function subscribe(onChange: () => void) {
  window.addEventListener("online", onChange);
  window.addEventListener("offline", onChange);
  return () => {
    window.removeEventListener("online", onChange);
    window.removeEventListener("offline", onChange);
  };
}

const getOnline = () => navigator.onLine;
const getServerOnline = () => true;

export function OfflineNotice() {
  const online = useSyncExternalStore(subscribe, getOnline, getServerOnline);
  const pathname = usePathname();
  const [saved, setSaved] = useState<{ href: string; at: string } | null>(null);

  useEffect(() => {
    if (online || !("caches" in window)) return;
    const href = window.location.href;
    let active = true;
    caches
      .match(href, { ignoreVary: true })
      .then((res) => {
        const at = res?.headers.get(SAVED_AT);
        if (active && at && !Number.isNaN(Date.parse(at))) setSaved({ href, at });
      })
      .catch(() => undefined);
    return () => {
      active = false;
    };
  }, [online, pathname]);

  if (online) return null;
  const copy = saved && saved.href === window.location.href ? OFFLINE_NOTICE.saved(saved.at) : OFFLINE_NOTICE.generic;
  return (
    <p className="note notice offline-notice" role="status" aria-live="polite">
      {copy}
    </p>
  );
}
