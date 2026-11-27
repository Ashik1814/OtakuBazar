"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";

interface Props {
  target: string;        // ISO date
  compact?: boolean;
}

/**
 * CountdownTimer — live-updating release-date countdown for pre-orders.
 * Re-syncs every second while the tab is visible to avoid drift.
 *
 * Hydration-safe: the initial render (server + client first paint) uses a
 * placeholder because `Date.now()` is only read inside useEffect (client-only).
 * Reading it during render would make the server emit a different remaining
 * time than the client (e.g. 42d vs 41d) and trigger a hydration mismatch.
 */
export function CountdownTimer({ target, compact }: Props) {
  const release = new Date(target).getTime();
  // null on the server and during the client's first render; set to the real
  // timestamp once mounted, then ticked every second.
  const [now, setNow] = useState<number | null>(null);

  useEffect(() => {
    const tick = () => setNow(Date.now());
    tick();
    const t = setInterval(tick, 1000);
    const onVis = () => { if (!document.hidden) tick(); };
    document.addEventListener("visibilitychange", onVis);
    return () => {
      clearInterval(t);
      document.removeEventListener("visibilitychange", onVis);
    };
  }, []);

  const mounted = now !== null;
  const diff = now === null ? 0 : Math.max(0, release - now);
  const days = Math.floor(diff / 86400000);
  const hours = Math.floor((diff % 86400000) / 3600000);
  const mins = Math.floor((diff % 3600000) / 60000);
  const secs = Math.floor((diff % 60000) / 1000);

  if (compact) {
    return (
      <div className="text-right">
        <p className="text-[9px] uppercase text-muted-foreground flex items-center gap-0.5 justify-end">
          <Clock className="size-2.5" /> Releases in
        </p>
        <p className="text-xs font-bold text-neon-blue tabular-nums">
          {mounted ? `${days}d ${hours}h ${mins}m` : "--d --h --m"}
        </p>
      </div>
    );
  }

  const units = [
    { label: "Days", value: days },
    { label: "Hrs",  value: hours },
    { label: "Mins", value: mins },
    { label: "Secs", value: secs },
  ];

  return (
    <div className="grid grid-cols-4 gap-2">
      {units.map((u) => (
        <div key={u.label} className="rounded bg-surface-2 py-1.5 text-center">
          <p className="text-lg font-bold text-neon-blue tabular-nums">
            {mounted ? String(u.value).padStart(2, "0") : "--"}
          </p>
          <p className="text-[9px] uppercase text-muted-foreground">{u.label}</p>
        </div>
      ))}
    </div>
  );
}
