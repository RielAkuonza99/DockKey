import { useEffect, useState } from "react";
import { activeUpdateBadge, useUpdateBadgeStore, type UpdateBadge } from "./update-badge-store";

const REFRESH_MS = 60 * 60 * 1000;

/** Returns the badge only while it is younger than five days. */
export function useRecentUpdateBadge(): UpdateBadge | null {
  const badge = useUpdateBadgeStore((state) => state.badge);
  const [now, setNow] = useState(() => Date.now());

  useEffect(() => {
    const timer = setInterval(() => setNow(Date.now()), REFRESH_MS);
    return () => clearInterval(timer);
  }, []);

  return activeUpdateBadge(badge, now);
}
