import { primaryLabels, type PrimaryParty } from "./primaryLabels";
import type { PresidentialPoll, TranslatedText } from "../../data/presidential2028";

const WIKI_PAGE = "Nationwide opinion polling for the 2028 United States presidential election";
const WIKI_API = "https://en.wikipedia.org/w/api.php";
const USER_AGENT = "VotePulse/1.0 (https://votepulse.site; support@votepulse.site)";

const MONTHS: Record<string, number> = {
  january: 1,
  february: 2,
  march: 3,
  april: 4,
  may: 5,
  june: 6,
  july: 7,
  august: 8,
  september: 9,
  october: 10,
  november: 11,
  december: 12,
};

const MATCHUP_SCOPE: TranslatedText = {
  en: "National · hypothetical matchup",
  es: "Nacional · enfrentamiento hipotético",
  ru: "Общенациональный · гипотетическая пара",
};

const SKIP_HEADING = /independent|third party|hunter biden|trump jr|stephen a\.?\s*smith|mark cuban/i;

function pad(value: number) {
  return String(value).padStart(2, "0");
}

function isoDate(year: number, month: number, day: number) {
  return `${year}-${pad(month)}-${pad(day)}`;
}

function slugPart(value: string) {
  return value
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "")
    .slice(0, 40);
}

function stripMarkup(value: string) {
  return value
    .replace(/<ref\b[^>]*\/>/gi, "")
    .replace(/<ref\b[^>]*>[\s\S]*?<\/ref>/gi, "")
    .replace(/\{\{\s*nowrap\s*\|([^{}]*)\}\}/gi, "$1")
    .replace(/\{\{\s*nobold\s*\|([^{}]*)\}\}/gi, "$1")
    .replace(/\{\{[^{}]*\}\}/g, "")
    .replace(/\[\[(?:[^|\]]+\|)?([^\]]+)\]\]/g, "$1")
    .replace(/\[https?:\/\/\S+\s+([^\]]+)\]/g, "$1")
    .replace(/'{2,}/g, "")
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function parsePercent(value: string): number | null {
  const match = stripMarkup(value).replace(/,/g, "").match(/(\d+(?:\.\d+)?)\s*%/);
  if (!match) return null;
  return Number(match[1]);
}

function parseSample(value: string): { size: number; population: PresidentialPoll["population"] } | null {
  const match = stripMarkup(value).replace(/,/g, "").match(/(\d+)\s*\((RV|LV|A|V)\)/i);
  if (!match) return null;
  const code = match[2].toUpperCase();
  return {
    size: Number(match[1]),
    population: code === "LV" ? "likely" : code === "RV" ? "registered" : "adults",
  };
}

function parseDates(value: string): { startDate: string; endDate: string } | null {
  const text = stripMarkup(value).replace(/[–—]/g, "-").replace(/\s+/g, " ").trim();
  const cross = text.match(
    /^([A-Za-z]+)\s+(\d{1,2})\s*-\s*([A-Za-z]+)\s+(\d{1,2}),\s*(\d{4})$/,
  );
  if (cross) {
    const startMonth = MONTHS[cross[1].toLowerCase()];
    const endMonth = MONTHS[cross[3].toLowerCase()];
    const year = Number(cross[5]);
    if (!startMonth || !endMonth) return null;
    return {
      startDate: isoDate(startMonth > endMonth ? year - 1 : year, startMonth, Number(cross[2])),
      endDate: isoDate(year, endMonth, Number(cross[4])),
    };
  }
  const sameMonth = text.match(/^([A-Za-z]+)\s+(\d{1,2})(?:\s*-\s*(\d{1,2}))?,\s*(\d{4})$/);
  if (!sameMonth) return null;
  const month = MONTHS[sameMonth[1].toLowerCase()];
  const year = Number(sameMonth[4]);
  if (!month) return null;
  const startDay = Number(sameMonth[2]);
  const endDay = sameMonth[3] ? Number(sameMonth[3]) : startDay;
  return { startDate: isoDate(year, month, startDay), endDate: isoDate(year, month, endDay) };
}

function parseHeading(title: string): { left: string; right: string } | null {
  const clean = stripMarkup(title.replace(/=/g, " ")).replace(/\s+/g, " ").trim();
  if (SKIP_HEADING.test(clean)) return null;
  const parts = clean.split(/\s+vs\.?\s+/i);
  if (parts.length !== 2) return null;
  const left = parts[0].trim();
  const right = parts[1].trim();
  if (!left || !right) return null;
  return { left, right };
}

function urlFromMarkup(value: string) {
  const cite = value.match(/\burl\s*=\s*(https?:\/\/[^|}\s]+)/i);
  if (cite) return cite[1].trim();
  const external = value.match(/\[(https?:\/\/[^\s\]]+)/i);
  return external ? external[1] : "";
}

function collectCiteUrls(wikitext: string) {
  const named = new Map<string, string>();
  const namedCite = /<ref\s+name\s*=\s*"?([^"\s>/]+)"?[^>]*>([\s\S]*?)<\/ref>/gi;
  let match: RegExpExecArray | null;
  while ((match = namedCite.exec(wikitext))) {
    const url = urlFromMarkup(match[2]);
    if (url) named.set(match[1], url);
  }
  return named;
}

function sourceUrlFromCell(cell: string, named: Map<string, string>) {
  const direct = urlFromMarkup(cell);
  if (direct) return direct;
  const namedRef = cell.match(/<ref\s+name\s*=\s*"?([^"\s>/]+)"?[^>]*\/?>/i);
  if (namedRef && named.has(namedRef[1])) return named.get(namedRef[1]) ?? "";
  return "";
}

function pollsterFromCell(cell: string) {
  return stripMarkup(cell).replace(/^\|\s*/, "").replace(/\s*\[n\s*\d+\]/g, "").trim();
}

function questionFor(left: string, right: string): TranslatedText {
  return {
    en: `${left} vs. ${right}`,
    es: `${left} frente a ${right}`,
    ru: `${left} против ${right}`,
  };
}

function rowCells(chunk: string) {
  const cells: string[] = [];
  for (const line of chunk.split("\n")) {
    const trimmed = line.trim();
    if (!trimmed.startsWith("|") || trimmed.startsWith("|}") || trimmed.startsWith("|+")) continue;
    cells.push(trimmed.slice(1).trim());
  }
  return cells;
}

export function parseWikipediaMatchups(wikitext: string): PresidentialPoll[] {
  const named = collectCiteUrls(wikitext);
  const polls: PresidentialPoll[] = [];
  const sections = wikitext.split(/^(===== .+ =====)$/m);
  for (let index = 1; index < sections.length; index += 2) {
    const heading = sections[index];
    const body = sections[index + 1] ?? "";
    if (/Independent|third party candidates/i.test(heading + body.slice(0, 80))) continue;
    const pair = parseHeading(heading);
    if (!pair) continue;
    const tableMatch = body.match(/\{\|[\s\S]*?\|\}/);
    if (!tableMatch) continue;
    const chunks = tableMatch[0].split(/\|-/).slice(1);
    for (const chunk of chunks) {
      if (/colspan|lightyellow|elections held/i.test(chunk)) continue;
      const cells = rowCells(chunk);
      if (cells.length < 5) continue;
      const pollster = pollsterFromCell(cells[0]);
      const dates = parseDates(cells[1]);
      const sample = parseSample(cells[2]);
      const leftPct = parsePercent(cells[3]);
      const rightPct = parsePercent(cells[4]);
      if (!pollster || !dates || !sample || leftPct === null || rightPct === null) continue;
      const undecided = cells[5] ? parsePercent(cells[5]) : null;
      const sourceUrl = sourceUrlFromCell(cells[0], named) || "https://en.wikipedia.org/wiki/Nationwide_opinion_polling_for_the_2028_United_States_presidential_election";
      const id = [
        slugPart(pollster),
        slugPart(pair.left),
        slugPart(pair.right),
        dates.endDate,
      ].join("-");
      const results = [
        { candidate: pair.left, percent: leftPct },
        { candidate: pair.right, percent: rightPct },
      ];
      if (undecided !== null) results.push({ candidate: "Undecided", percent: undecided });
      polls.push({
        id: id.slice(0, 80),
        pollster,
        sourceUrl,
        startDate: dates.startDate,
        endDate: dates.endDate,
        sampleSize: sample.size,
        population: sample.population,
        scope: MATCHUP_SCOPE,
        question: questionFor(pair.left, pair.right),
        results: results.sort((a, b) => b.percent - a.percent || a.candidate.localeCompare(b.candidate)),
        kind: "matchup",
        source: "wikipedia",
      });
    }
  }
  return polls;
}

export async function fetchWikiText(page: string) {
  const url = new URL(WIKI_API);
  url.searchParams.set("action", "parse");
  url.searchParams.set("page", page);
  url.searchParams.set("prop", "wikitext");
  url.searchParams.set("format", "json");
  url.searchParams.set("formatversion", "2");
  const response = await fetch(url, {
    signal: AbortSignal.timeout(9000),
    headers: {
      accept: "application/json",
      "user-agent": USER_AGENT,
    },
  });
  if (!response.ok) throw new Error(`Wikipedia ${response.status}`);
  const payload = (await response.json()) as { parse?: { wikitext?: string } };
  const wikitext = payload.parse?.wikitext;
  if (!wikitext) throw new Error("Wikipedia wikitext missing");
  return wikitext;
}

export async function fetchWikipediaMatchups() {
  return parseWikipediaMatchups(await fetchWikiText(WIKI_PAGE));
}

export function parseWikiPrimaries(text: string, party: PrimaryParty): PresidentialPoll[] {
  const named = collectCiteUrls(text);
  const polls: PresidentialPoll[] = [];
  for (const table of text.match(/^\{\|[\s\S]*?^\|\}/gm) ?? []) {
    const chunks = table.split(/^\|-.*$/m);
    const header = chunks.findIndex(chunk => /^!\s*Poll source/im.test(chunk));
    if (header < 0) continue;
    const columns = chunks[header].split("\n").filter(line => line.startsWith("!"))
      .map(line => stripMarkup(line.slice(1)));
    if (!/^Date/i.test(columns[1]) || !/^Sample/i.test(columns[2])) continue;
    for (const chunk of chunks.slice(header + 1)) {
      // Keep the first (prompted) question when field details span multiple rows.
      const cells = rowCells(chunk).map(cell => cell.replace(/^rowspan\s*=\s*"?\d+"?\s*\|/i, "").trim());
      if (cells.length !== columns.length || /colspan|lightyellow/i.test(chunk)) continue;
      const dates = parseDates(cells[1].replace(/\{\{spaced ndash\}\}/gi, " – "));
      const sample = parseSample(cells[2]);
      const pollster = pollsterFromCell(cells[0]);
      const sourceUrl = sourceUrlFromCell(cells[0], named);
      if (!dates || dates.endDate < "2026-01-01" || dates.startDate > dates.endDate ||
          !sample?.size || !pollster || !/^https?:\/\//i.test(sourceUrl)) continue;
      const results: PresidentialPoll["results"] = [];
      for (let i = 3; i < columns.length; i++) {
        const candidate = columns[i];
        if (!candidate || /^(lead|margin|other|undecided|unsure|none|not sure)/i.test(candidate)) continue;
        const value = cells[i].split(/\{\{(?:efn|refn)\b/i)[0];
        if (/[<>]|&lt;/.test(value)) continue;
        const percent = parsePercent(value);
        if (percent !== null && percent <= 100) results.push({ candidate, percent });
      }
      if (results.length < 2 || results.reduce((sum, r) => sum + r.percent, 0) > 105) continue;
      results.sort((a, b) => b.percent - a.percent || a.candidate.localeCompare(b.candidate));
      polls.push({
        id: `primary-${party.toLowerCase()}-${slugPart(pollster)}-${dates.endDate}`,
        pollster, sourceUrl, ...dates, sampleSize: sample.size, population: sample.population,
        ...primaryLabels(party), results, kind: "primary", source: "wikipedia",
      });
    }
  }
  return polls;
}

export async function fetchWikiPrimaries(party: PrimaryParty) {
  const text = await fetchWikiText(`Nationwide opinion polling for the 2028 ${party} Party presidential primaries`);
  return parseWikiPrimaries(text, party);
}
