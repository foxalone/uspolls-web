import { useEffect, useState } from "react";
import { PRESIDENTIAL_POLLS, type PresidentialPoll } from "../../data/presidential2028";

export function usePresidentialPolls() {
  const [livePolls, setLivePolls] = useState<PresidentialPoll[]>(PRESIDENTIAL_POLLS);
  const [loading, setLoading] = useState(true);
  useEffect(() => {
    const controller = new AbortController();
    const interval = 10 * 60_000;
    let next = 0;
    async function update() {
      if (document.hidden || Date.now() < next) return;
      next = Date.now() + interval;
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
    const timer = window.setInterval(update, interval);
    document.addEventListener("visibilitychange", update);
    return () => {
      controller.abort();
      window.clearInterval(timer);
      document.removeEventListener("visibilitychange", update);
    };
  }, []);
  return { livePolls, loading };
}
