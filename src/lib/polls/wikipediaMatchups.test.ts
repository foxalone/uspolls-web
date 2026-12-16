import assert from "node:assert/strict";
import { describe, it } from "node:test";
import { parseWikiPrimaries, parseWikipediaMatchups } from "./wikipediaMatchups";

const SAMPLE = `
===== JD Vance vs. Gavin Newsom =====
{| class="wikitable"
|-
! Poll source
! Date(s)
! Sample
! Vance
! Newsom
! Undecided
|-
|[[Emerson College]]<ref name=emerson-december-2026>{{cite web|url=https://emersoncollegepolling.com/december-2026-national-poll/|title=December 2026 National Poll}}</ref>
|December 6–7, 2026
|1,000 (RV)
|38.8%
|{{Party shading/Democratic}} | '''49.8%'''
|12.3%
|-
|[https://www.uml.edu/docs/2026-October-National-Topline_tcm18-423714.pdf UMass Lowell/YouGov]
|October 2–4, 2026
|1,000 (LV)
|42%
|'''46%'''
|12%
|-
|- style="background:lightyellow;"
| colspan="13" | [[2026 United States elections]] held.
|}

===== JD Vance vs. Kamala Harris =====
{| class="wikitable"
|-
|[[Emerson College]]<ref name=emerson-december-2026/>
|December 6–7, 2026
|1,000 (RV)
|40.2%
|49.8%
|10%
|}

===== JD Vance vs. Gavin Newsom vs. Aaron Rodgers as an Independent =====
{| class="wikitable"
|-
|Fake
|December 1, 2026
|100 (A)
|1%
|2%
|3%
|}
`;

describe("parseWikipediaMatchups", () => {
  it("reads two-way general-election tables and original source URLs", () => {
    const polls = parseWikipediaMatchups(SAMPLE);
    assert.equal(polls.length, 3);
    const emersonNewsom = polls.find((poll) => poll.pollster === "Emerson College" && poll.question.en.includes("Newsom"));
    assert.ok(emersonNewsom);
    assert.equal(emersonNewsom?.endDate, "2026-12-07");
    assert.equal(emersonNewsom?.startDate, "2026-12-06");
    assert.equal(emersonNewsom?.population, "registered");
    assert.equal(emersonNewsom?.sourceUrl, "https://emersoncollegepolling.com/december-2026-national-poll/");
    assert.equal(emersonNewsom?.results.find((row) => row.candidate === "Gavin Newsom")?.percent, 49.8);
    assert.equal(emersonNewsom?.results.find((row) => row.candidate === "JD Vance")?.percent, 38.8);
    const umass = polls.find((poll) => poll.pollster.includes("UMass"));
    assert.equal(umass?.sourceUrl.includes("uml.edu"), true);
    assert.equal(
      polls.some((poll) => poll.question.en.includes("Rodgers")),
      false,
    );
  });
});

describe("national primary tables", () => {
  const sample = `
{| class="wikitable"
|-
! Poll source
! Date(s) administered
! Sample size
! Kamala<br/>Harris
! Pete<br />Buttigieg
! Other
! Undecided
|-
|rowspan="2"|[[NBC News]]/SurveyMonkey<ref>{{cite web|url=https://example.org/report|title=Results}}</ref>
|rowspan="2"|November 16{{spaced ndash}}December 7, 2026
|rowspan="2"|4,138 (A)
|{{Party shading/Democratic}} |'''22%'''
|10%
|4%{{efn|Someone with 3%}}
|40%
|-
|1%
|2%
|3%
|4%
|}`;
  it("matches columns, dates and source without counting footnotes or undecided as candidates", () => {
    const polls = parseWikiPrimaries(sample, "Democratic");
    assert.equal(polls.length, 1);
    assert.equal(polls[0].sampleSize, 4138);
    assert.equal(polls[0].startDate, "2026-11-16");
    assert.equal(polls[0].endDate, "2026-12-07");
    assert.equal(polls[0].sourceUrl, "https://example.org/report");
    assert.deepEqual(polls[0].results, [
      { candidate: "Kamala Harris", percent: 22 },
      { candidate: "Pete Buttigieg", percent: 10 },
    ]);
  });
  it("ignores incomplete rows, missing citations and aggregate tables", () => {
    for (const text of [sample.replace("|10%\n", ""), sample.replace("https:", "file:"), sample.replace("Poll source", "Aggregator")]) {
      assert.equal(parseWikiPrimaries(text, "Democratic").length, 0);
    }
  });
});
