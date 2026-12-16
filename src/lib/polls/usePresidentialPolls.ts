import { nextPollRun } from "./pollSchedule";
import { useEffect, useState } from "react";
import { PRESIDENTIAL_POLLS, type PresidentialPoll } from "../../data/presidential2028";

export function usePresidentialPolls() {
  const [livePolls, setLivePolls] = useState<PresidentialPoll[]>(PRESIDENTIAL_POLLS);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    let timer: number;
    let next = 0;
    async function update() {
      if (document.hidden || Date.now() < next) return;
      // During the daily write, wait for the completed snapshot.
      const now = Date.now();
      const ready = nextPollRun(now - 60_000) + 60_000;
      next = ready;
      window.clearTimeout(timer);
      timer = window.setTimeout(update, ready - now);
      try {
        const response = await fetch("/api/presidential-polls", { signal: controller.signal });
        if (!response.ok) return;
        const { polls } = await response.json();
        if (Array.isArray(polls) && polls.length) setLivePolls(polls);
      } catch {
        // Leave the last valid results visible while offline.
      } finally {
        if (!controller.signal.aborted) setLoading(false);
      }
    }
    void update();
    document.addEventListener("visibilitychange", update);
    return () => {
      controller.abort();
      window.clearTimeout(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return { livePolls, loading };
}
