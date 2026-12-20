import { supplemental } from "./supplemental";
import { readSnapshot } from "./pollSnapshot";
import { snapshotExpiry } from "./pollSchedule";
import { PRESIDENTIAL_POLLS, type PresidentialPoll } from "../../data/presidential2028";
import { fetchVoteHubPolls } from "../votehub/client";
import { asTrimmedString } from "../votehub/normalize";
import type { VoteHubPoll } from "../votehub/types";
import { primaryLabels } from "./primaryLabels";
import { fetchWikipediaMatchups, fetchWikiPrimaries } from "./wikipediaMatchups";

const LIVE_FROM_DATE = "2026-01-01";

type CacheEntry = { expires: number; polls: PresidentialPoll[] };

let cache: CacheEntry | null = null;

export function clearPresidentialLiveCache() {
  cache = null;

}

function asFiniteNumber(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) return value;
  if (typeof value === "string" && value.trim()) {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : null;
  }
  return null;
}

function mapPopulation(value: unknown): PresidentialPoll["population"] {
  const code = asTrimmedString(value)?.toLowerCase();
  if (code === "lv") return "likely";
  if (code === "rv") return "registered";
  return "adults";
}

function partyFromSubject(subject: string | null): "democratic" | "republican" | null {
  if (!subject) return null;
  if (/^2028\s+Democratic$/i.test(subject)) return "democratic";
  if (/^2028\s+Republican$/i.test(subject)) return "republican";
  return null;
}

export function mapVoteHubPrimaryPoll(poll: VoteHubPoll): PresidentialPoll | null {
  if (asTrimmedString(poll.poll_type) !== "presidential-primary") return null;
  if (poll.internal === true) return null;
  const id = asTrimmedString(poll.id);
  const pollster = asTrimmedString(poll.pollster);
  const endDate = asTrimmedString(poll.end_date);
  const subject = asTrimmedString(poll.subject) ?? "";
  const regional = /^2028 ([A-Za-z ]+) (Democratic|Republican)$/.exec(subject);
  const party = partyFromSubject(regional ? "2028 " + regional[2] : subject);
  if (!id || !pollster || !endDate || !party) return null;

  const results = (Array.isArray(poll.answers) ? poll.answers : [])
    .map((row) => {
      if (!row || typeof row !== "object") return null;
      const candidate = asTrimmedString((row as { choice?: unknown }).choice);
      const percent = asFiniteNumber((row as { pct?: unknown }).pct);
      if (!candidate || percent === null) return null;
      return { candidate, percent };
    })
    .filter((row): row is { candidate: string; percent: number } => Boolean(row))
    .sort((a, b) => b.percent - a.percent || a.candidate.localeCompare(b.candidate));

  if (results.length < 2) return null;

  const labels = primaryLabels(party === "republican" ? "Republican" : "Democratic");
  const region = regional?.[1];
  const scope = region ? {
    en: labels.scope.en.replace("National", region),
    es: labels.scope.es.replace("Nacional", region),
    ru: labels.scope.ru.replace("Общенациональный", region),
  } : labels.scope;
  return {
    id,
    pollster,
    sourceUrl: asTrimmedString(poll.url) || "https://votehub.com/polls/api/",
    startDate: asTrimmedString(poll.start_date) || endDate,
    endDate,
    sampleSize: asFiniteNumber(poll.sample_size) ?? 0,
    population: mapPopulation(poll.population),
    question: labels.question, scope,
    results,
    kind: "primary",
    source: "votehub",
  };
}

function normName(value: string) {
  return value
    .toLowerCase()
    .replace(/\s*\/\s*/g, "/")
    .replace(/\s+/g, " ")
    .trim();
}

// Sponsor names differ between VoteHub and the original poll tables.
function primaryHouse(name: string) {
  const clean = name.toLowerCase().replace(/^the\s+/, "").replace(/[^a-z0-9]/g, "");
  for (const pattern of [
    /harrisx|harvard(?:caps)?harris/, /sienanyt|newyorktimessiena/, /focaldata/,
    /noblepredictive/, /tipp/, /jlpartners/, /bowlinggreenstate|bgsu/,
    /^(?:economist|yahoo)?yougov$/, /zogby/, /washingtonpost|wapoipsos/,
    /echelon/, /emerson/, /nbcnews|surveymonkey/,
  ]) {
    if (pattern.test(clean)) return pattern.source;
  }
  return clean;
}

export function fingerprint(poll: PresidentialPoll) {
  if (poll.kind === "primary") {
    return [poll.kind, poll.scope.en.split(" · ")[0], poll.question.en, poll.endDate, primaryHouse(poll.pollster)].join("|");
  }
  const top = poll.results
    .filter((row) => !/^undecided$/i.test(row.candidate))
    .slice(0, 2)
    .map((row) => normName(row.candidate))
    .sort()
    .join("|");
  return `${normName(poll.pollster)}|${poll.endDate}|${poll.kind ?? "matchup"}|${top}`;
}

export function mergePresidentialPolls(
  live: PresidentialPoll[],
  manual: PresidentialPoll[] = PRESIDENTIAL_POLLS,
): PresidentialPoll[] {
  const seen = new Set<string>();
  const merged: PresidentialPoll[] = [];
  // Prefer complete samples. A single report can cover several distinct waves.
  const ranked = [...live].sort((a, b) => Number(!a.sampleSize) - Number(!b.sampleSize) ||
    a.endDate.localeCompare(b.endDate));
  for (const poll of [...ranked, ...manual.map((row) => ({ ...row, kind: row.kind ?? "matchup" as const, source: row.source ?? "manual" as const }))]) {
    const key = fingerprint(poll);
    const citation = poll.kind === "primary" && poll.sourceUrl !== "https://votehub.com/polls/api/"
      ? [poll.scope.en, poll.question.en, poll.endDate, poll.sourceUrl.split("#")[0]].join("|") : null;
    const wave = citation && poll.sampleSize > 0
      ? [poll.scope.en, poll.question.en, poll.sourceUrl.split("#")[0], poll.startDate, poll.sampleSize].join("|") : null;
    if (seen.has(poll.id) || seen.has(key) || (citation && seen.has(citation)) || (wave && seen.has(wave))) continue;
    if (wave) seen.add(wave);
    if (citation) seen.add(citation);
    seen.add(poll.id);
    seen.add(key);
    merged.push(poll);
  }
  return merged
    .sort((a, b) => b.endDate.localeCompare(a.endDate) || a.pollster.localeCompare(b.pollster) || a.id.localeCompare(b.id));
}

export async function fetchVoteHub2028Primaries(): Promise<PresidentialPoll[]> {
  const rows = await fetchVoteHubPolls({
    poll_type: "presidential-primary",
    from_date: LIVE_FROM_DATE, limit: "500",
  });
  return rows.filter(row => String(row.end_date) >= LIVE_FROM_DATE).map(mapVoteHubPrimaryPoll).filter((row): row is PresidentialPoll => Boolean(row));
}

const feeds = {
  votehub: fetchVoteHub2028Primaries,
  democratic: () => fetchWikiPrimaries("Democratic"),
  republican: () => fetchWikiPrimaries("Republican"),
  matchups: fetchWikipediaMatchups,
};
export async function fetchDailyPolls(previous: PresidentialPoll[]) {
  const groups = await Promise.all(Object.entries(feeds).map(async ([name, load]) => {
    try {
      const rows = await load();
      if (rows.length) return rows;
    } catch {
      // A failed provider must not remove yesterday's results.
    }
    console.warn("Poll source unavailable:", name);
    return previous.filter(poll => {
      if (name === "votehub") return poll.source === "votehub";
      if (poll.source !== "wikipedia") return false;
      if (name === "matchups") return poll.kind === "matchup";
      return poll.kind === "primary" && poll.question.en.toLowerCase().startsWith(name);
    });
  }));
  // A partial provider response must not silently erase older results.
  const existing = new Map(previous.map(poll => [fingerprint(poll), poll.id]));
  return mergePresidentialPolls([...previous, ...groups.flat(), ...supplemental])
    .map(poll => ({ ...poll, id: existing.get(fingerprint(poll)) ?? poll.id }));
}

let pending: Promise<PresidentialPoll[]> | undefined;

async function loadDailySnapshot() {
  const { getFirestoreDb } = await import("../firebase/admin");
  const stored = await readSnapshot(getFirestoreDb());
  const polls = stored.length ? mergePresidentialPolls([...stored, ...supplemental], []) : [];
  if (!polls.length) throw new Error("Daily polls not initialized");
  cache = { expires: snapshotExpiry(Date.now()), polls };
  return polls;
}

export async function listLivePresidentialPolls(): Promise<PresidentialPoll[]> {
  if (cache && cache.expires > Date.now()) return cache.polls;
  pending ??= loadDailySnapshot().finally(() => { pending = undefined; });
  return pending;
}

export async function presidentialPollById(id: string): Promise<PresidentialPoll | null> {
  const polls = await listLivePresidentialPolls();
  return polls.find((poll) => poll.id === id) ?? null;
}
