"use client";

import { useEffect, useRef, useState } from "react";
import type { CTFEvent } from "@/lib/types";

export const POLL_MS = 2500; // PRD: polling 2–3 detik

export interface UseFeedOptions {
  onEvent?: (event: CTFEvent) => void;
  /** event mana yang memicu callback/suara; default semua */
  filter?: (event: CTFEvent) => boolean;
  limit?: number;
}

/**
 * Realtime MVP via polling GET /api/feed?since=cursor.
 * - Anti-spam: dedupe by event id (eventId).
 * - Tidak re-play saat masuk/refresh/reconnect: event awal hanya mengisi history,
 *   callback hanya untuk event BARU setelah inisialisasi.
 * - Reconnect: kursor dipertahankan; event ketinggalan diambil sejak kursor.
 */
export function useFeed(options: UseFeedOptions = {}) {
  const { onEvent, filter, limit = 50 } = options;
  const [events, setEvents] = useState<CTFEvent[]>([]);
  const [connected, setConnected] = useState(false);

  const cursorRef = useRef(0);
  const seenRef = useRef<Set<string>>(new Set());
  const startedRef = useRef(false);
  const onEventRef = useRef(onEvent);
  const filterRef = useRef(filter);
  onEventRef.current = onEvent;
  filterRef.current = filter;

  useEffect(() => {
    let alive = true;
    let timer: ReturnType<typeof setTimeout> | null = null;

    async function fetchSince(since: number) {
      const res = await fetch(`/api/feed?since=${since}&limit=200`, { cache: "no-store" });
      if (!res.ok) throw new Error("feed");
      return (await res.json()) as { events: CTFEvent[]; nextCursor: number };
    }

    async function init() {
      try {
        const data = await fetchSince(0);
        if (!alive) return;
        for (const e of data.events) seenRef.current.add(e.id);
        cursorRef.current = data.nextCursor;
        setEvents(data.events.slice(-limit).reverse());
        setConnected(true);
        startedRef.current = true;
      } catch {
        setConnected(false);
      } finally {
        if (alive) timer = setTimeout(tick, POLL_MS);
      }
    }

    async function tick() {
      if (!alive) return;
      try {
        const data = await fetchSince(cursorRef.current);
        if (!alive) return;
        cursorRef.current = data.nextCursor;
        setConnected(true);
        if (data.events.length) {
          const fresh = data.events.filter((e) => !seenRef.current.has(e.id));
          for (const e of data.events) seenRef.current.add(e.id);
          if (fresh.length) {
            setEvents((prev) => [...fresh.slice().reverse(), ...prev].slice(0, limit));
            if (startedRef.current) {
              for (const e of fresh) {
                if (!filterRef.current || filterRef.current(e)) onEventRef.current?.(e);
              }
            }
          }
        }
      } catch {
        setConnected(false);
      } finally {
        if (alive) timer = setTimeout(tick, POLL_MS);
      }
    }

    void init();
    return () => {
      alive = false;
      if (timer) clearTimeout(timer);
    };
  }, [limit]);

  return { events, connected };
}
