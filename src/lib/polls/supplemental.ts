import type { PresidentialPoll } from "../../data/presidential2028";
import { primaryLabels, type PrimaryParty } from "./primaryLabels";

function primary(party: PrimaryParty, region: "Georgia" | "Pennsylvania" | "National",
  pollster: string, start: string, end: string, scores: Record<string, number>): PresidentialPoll {
  const labels = primaryLabels(party);
  const slug = party.toLowerCase();
  const state = region.toLowerCase();
  const scope = region === "National" ? labels.scope : {
    en: labels.scope.en.replace("National", region),
    es: labels.scope.es.replace("Nacional", region === "Georgia" ? "Georgia" : "Pensilvania"),
    ru: labels.scope.ru.replace("Общенациональный", region === "Georgia" ? "Джорджия" : "Пенсильвания"),
  };
  return {
    id: ["primary", slug, state, pollster.toLowerCase().replaceAll(" ", "-"), end].join("-"),
    kind: "primary", source: "manual", pollster, scope, question: labels.question,
    startDate: start, endDate: end, sampleSize: 0, population: region === "National" ? "registered" : "likely",
    sourceUrl: `https://www.realclearpolling.com/polls/president/${slug}-primary/2028/${state}`,
    results: Object.entries(scores).map(([candidate, percent]) => ({ candidate, percent })),
  };
}

export const supplemental: PresidentialPoll[] = [
  primary("Democratic", "Georgia", "Rosetta Stone", "2026-12-15", "2026-12-15", {
    "Jon Ossoff":24, "Kamala Harris":12, "Gavin Newsom":9, "Mark Kelly":8, "Wes Moore":8, "Pete Buttigieg":5, "Raphael Warnock":3,
  }),
  primary("Republican", "Georgia", "Rosetta Stone", "2026-12-15", "2026-12-15", {
    "Marco Rubio":41, "Ron DeSantis":15, "JD Vance":13, "Brian Kemp":9, "Thomas Massie":4, "Sarah Huckabee Sanders":3, "Rand Paul":1,
  }),
  primary("Democratic", "Pennsylvania", "PennLive", "2026-12-09", "2026-12-11", {
    "Josh Shapiro":34, "Kamala Harris":16, "Pete Buttigieg":15, "Gavin Newsom":8, "Mark Kelly":7, "JB Pritzker":4, "Cory Booker":3, "Andy Beshear":2, "Ro Khanna":2,
  }),
  primary("Republican", "Pennsylvania", "PennLive", "2026-12-09", "2026-12-11", {
    "Marco Rubio":31, "JD Vance":27, "Ron DeSantis":12, "Dave McCormick":3, "Tucker Carlson":2, "Josh Hawley":2, "Tim Scott":1, "Brian Kemp":1, "Glenn Youngkin":1,
  }),
  primary("Democratic", "National", "Morning Consult", "2026-12-11", "2026-12-13", {
    "Kamala Harris":24, "Gavin Newsom":16, "Pete Buttigieg":10, "Alexandria Ocasio-Cortez":8, "Jon Ossoff":8, "Josh Shapiro":5, "Andy Beshear":3, "Cory Booker":3, "JB Pritzker":2,
  }),
  primary("Republican", "National", "Morning Consult", "2026-12-11", "2026-12-13", {
    "JD Vance":35, "Marco Rubio":21, "Ron DeSantis":14, "Robert F. Kennedy Jr.":5, "Nikki Haley":4, "Tucker Carlson":2, "Sarah Huckabee Sanders":1, "Glenn Youngkin":0,
  }),
  {
    id:"economist-yougov-harris-rubio-2026-12-14", kind:"matchup", source:"manual",
    pollster:"The Economist/YouGov", startDate:"2026-12-11", endDate:"2026-12-14",
    sourceUrl:"https://d3nkl3psvxxpe9.cloudfront.net/documents/econTabReport_444YoRm.pdf#page=75",
    sampleSize:1359, population:"registered",
    scope:{en:"National · hypothetical matchup", es:"Nacional · enfrentamiento hipotético", ru:"Общенациональный · гипотетическая пара"},
    question:{en:"Kamala Harris vs. Marco Rubio", es:"Kamala Harris vs. Marco Rubio", ru:"Камала Харрис против Марко Рубио"},
    results:[{candidate:"Kamala Harris",percent:45},{candidate:"Marco Rubio",percent:43},{candidate:"Undecided",percent:12}],
  },
];
