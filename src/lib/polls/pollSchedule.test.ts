import assert from "node:assert/strict";
import { it } from "node:test";
import { nextPollRun, snapshotExpiry } from "./pollSchedule";

it("schedules 07:30 Jerusalem in winter, summer and across the changes", () => {
  for (const [start, expected] of [
    ["2026-12-16T05:29", "2026-12-16T05:30"],
    ["2026-12-16T05:30", "2026-12-17T05:30"],
    ["2026-06-22T03:30", "2026-06-22T04:30"],
    ["2026-03-26T17:00", "2026-03-27T04:30"],
    ["2026-10-24T22:00", "2026-10-25T05:30"],
  ]) assert.equal(nextPollRun(Date.parse(start + "Z")), Date.parse(expected + "Z"));
  const writing = Date.parse("2026-12-16T05:30:00Z");
  assert.equal(snapshotExpiry(writing), writing + 5000);
});
