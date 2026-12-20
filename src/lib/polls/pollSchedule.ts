const clock = new Intl.DateTimeFormat("en-GB", {
  timeZone: "Asia/Jerusalem", hour: "2-digit", minute: "2-digit", hourCycle: "h23",
});

// Evaluate the offset on the target morning, including the two DST switch days.
export function nextPollRun(now: number) {
  const day = 86_400_000;
  const midnight = Math.floor(now / day) * day;
  for (const date of [midnight, midnight + day]) {
    for (const hour of [4, 5]) {
      const at = date + (hour * 60 + 30) * 60_000;
      if (at > now && clock.format(at) === "07:30") return at;
    }
  }
  throw new Error("Missing Jerusalem schedule");
}

// Let the scheduled write finish before caching the new daily edition.
export function snapshotExpiry(now: number) {
  const hour = clock.format(now);
  if (hour >= "07:30" && hour < "07:32") return now + 5000;
  return Math.min(nextPollRun(now), now + 15 * 60_000);
}
