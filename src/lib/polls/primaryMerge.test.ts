import assert from "node:assert/strict";
import { it } from "node:test";
import { mapVoteHubPrimaryPoll, mergePresidentialPolls } from "./presidentialLive";
import { primaryLabels } from "./primaryLabels";

it("deduplicates sponsor aliases without merging parties or dates", () => {
  const original = mapVoteHubPrimaryPoll({
    poll_type: "presidential-primary", subject: "2028 Democratic", id: "votehub1",
    pollster: "HarrisX", sample_size: 1000, start_date: "2026-11-20", end_date: "2026-11-23", url: "https://example.org/report",
    answers: [{ choice: "A", pct: 30 }, { choice: "B", pct: 20 }],
  })!;
  const copy = { ...original, id: "wiki", source: "wikipedia" as const, pollster: "Harvard CAPS/Harris",
    results: [...original.results].reverse(), sourceUrl: "https://example.org/summary" };
  const polls = mergePresidentialPolls([original, copy,
    { ...original, id: "wrong-month", endDate: "2026-12-23" },
    { ...copy, id: "other-party", ...primaryLabels("Republican") },
    { ...copy, id: "other-day", endDate: "2026-11-24" },
  ], []);
  assert.deepEqual(polls.map(p => p.id).sort(), ["other-day", "other-party", "votehub1"]);
});
