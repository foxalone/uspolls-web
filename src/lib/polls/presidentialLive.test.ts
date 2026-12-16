import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { mapVoteHubPrimaryPoll, mergePresidentialPolls } from "./presidentialLive";
import { describeAlert } from "./watchNewPolls";

const democratic = {
  id: "pre202emerson1",
  poll_type: "presidential-primary",
  sample_size: 1000,
  population: "rv",
  url: "https://emersoncollegepolling.com/december-2026-national-poll/",
  start_date: "2026-12-06",
  end_date: "2026-12-07",
  pollster: "Emerson College",
  internal: false,
  partisan: null,
  subject: "2028 Democratic",
  answers: [
    { choice: "Gavin Newsom", pct: 11 },
    { choice: "Kamala Harris", pct: 16 },
    { choice: "Jon Ossoff", pct: 17 },
  ],
};

describe("mapVoteHubPrimaryPoll", () => {
  it("maps a 2028 Democratic primary with original source and ranked results", () => {
    const mapped = mapVoteHubPrimaryPoll(democratic);
    assert.ok(mapped);
    assert.equal(mapped?.kind, "primary");
    assert.equal(mapped?.source, "votehub");
    assert.equal(mapped?.population, "registered");
    assert.equal(mapped?.question.en, "Democratic nomination");
    assert.deepEqual(
      mapped?.results.map((row) => row.candidate),
      ["Jon Ossoff", "Kamala Harris", "Gavin Newsom"],
    );
  });

  it("drops internal polls and non-primary types", () => {
    assert.equal(mapVoteHubPrimaryPoll({ ...democratic, internal: true }), null);
    assert.equal(mapVoteHubPrimaryPoll({ ...democratic, poll_type: "approval" }), null);
  });
});

describe("mergePresidentialPolls", () => {
  it("keeps live primaries ahead of older manual matchups and does not duplicate", () => {
    const live = mapVoteHubPrimaryPoll(democratic);
    assert.ok(live);
    const merged = mergePresidentialPolls([live, live], [
      {
        id: "manual-1",
        pollster: "Overton Insights",
        sourceUrl: "https://example.com",
        startDate: "2026-05-16",
        endDate: "2026-05-20",
        sampleSize: 1000,
        population: "registered",
        scope: { en: "National", es: "Nacional", ru: "Нац." },
        question: { en: "Newsom vs. Vance", es: "Newsom frente a Vance", ru: "Ньюсом против Вэнса" },
        results: [
          { candidate: "Gavin Newsom", percent: 44 },
          { candidate: "JD Vance", percent: 39 },
        ],
      },
    ]);
    assert.equal(merged[0]?.id, "pre202emerson1");
    assert.equal(merged.filter((poll) => poll.id === "pre202emerson1").length, 1);
    assert.equal(merged.some((poll) => poll.id === "manual-1"), true);
  });

  it("dedupes a Wikipedia matchup against the same manual UMass field dates", () => {
    const wikipedia = {
      id: "umass-lowell-yougov-jd-vance-gavin-newsom-2026-10-04",
      pollster: "UMass Lowell/YouGov",
      sourceUrl: "https://www.uml.edu/docs/2026-October-National-Topline_tcm18-423714.pdf",
      startDate: "2026-10-02",
      endDate: "2026-10-04",
      sampleSize: 1000,
      population: "likely" as const,
      scope: { en: "National", es: "Nacional", ru: "Нац." },
      question: { en: "JD Vance vs. Gavin Newsom", es: "JD Vance frente a Gavin Newsom", ru: "Вэнс против Ньюсома" },
      results: [
        { candidate: "Gavin Newsom", percent: 46 },
        { candidate: "JD Vance", percent: 42 },
        { candidate: "Undecided", percent: 12 },
      ],
      kind: "matchup" as const,
      source: "wikipedia" as const,
    };
    const merged = mergePresidentialPolls([wikipedia]);
    assert.equal(merged.filter((poll) => poll.endDate === "2026-10-04" && /umass/i.test(poll.pollster)).length, 1);
    assert.equal(merged[0]?.id, wikipedia.id);
  });
});

describe("describeAlert", () => {
  it("names the pollster, question, and leader for a single new poll", () => {
    const alert = describeAlert([
      {
        id: "emerson-newsom-vance-2026-12-07",
        pollster: "Emerson College",
        sourceUrl: "https://emersoncollegepolling.com/december-2026-national-poll/",
        startDate: "2026-12-06",
        endDate: "2026-12-07",
        sampleSize: 1000,
        population: "registered",
        scope: { en: "National", es: "Nacional", ru: "Нац." },
        question: { en: "JD Vance vs. Gavin Newsom", es: "JD Vance frente a Gavin Newsom", ru: "Вэнс против Ньюсома" },
        results: [
          { candidate: "Gavin Newsom", percent: 49.8 },
          { candidate: "JD Vance", percent: 38.8 },
        ],
        kind: "matchup",
      },
    ]);
    assert.equal(alert.title, "New 2028 poll");
    assert.equal(alert.body, "Emerson College: JD Vance vs. Gavin Newsom · Gavin Newsom 49.8%");
    assert.equal(alert.pollId, "emerson-newsom-vance-2026-12-07");
  });
});
