// Keep brand precedence and hues in sync with Vote Pulse for Android.
const brands: [RegExp, string][] = [
  [/umass/i, "UMass/YouGov"],
  [/economist/i, "Economist"],
  [/new york times|\bnyt\b/i, "NYT/Siena"],
  [/harris\s*x|harrisx/i, "HarrisX"],
  [/prolific/i, "Prolific"],
  [/harvard/i, "Harvard/Harris"],
  [/morning consult/i, "Morning Consult"],
  [/washington post|\bwapo\b/i, "WaPo"],
  [/wall street|\bwsj\b/i, "WSJ"],
  [/usa today/i, "USA Today"],
  [/fox news|\bfox\b/i, "Fox"],
  [/\bcnn\b/i, "CNN"],
  [/\bcbs\b/i, "CBS"],
  [/\bnbc\b/i, "NBC"],
  [/\babc\b/i, "ABC"],
  [/emerson/i, "Emerson"],
  [/quinnipiac/i, "Quinnipiac"],
  [/rasmussen/i, "Rasmussen"],
  [/marquette/i, "Marquette"],
  [/monmouth/i, "Monmouth"],
  [/suffolk/i, "Suffolk"],
  [/trafalgar/i, "Trafalgar"],
  [/atlas\s*intel/i, "AtlasIntel"],
  [/overton/i, "Overton"],
  [/redfield/i, "Redfield"],
  [/surveyusa/i, "SurveyUSA"],
  [/data for progress/i, "DFP"],
  [/public policy polling|\bppp\b/i, "PPP"],
  [/ap[- ]?norc|\bnorc\b/i, "AP-NORC"],
  [/co\/?efficient/i, "Co/efficient"],
  [/yougov/i, "YouGov"],
  [/siena/i, "Siena"],
  [/ipsos/i, "Ipsos"],
  [/gallup/i, "Gallup"],
  [/\bpew\b/i, "Pew"],
  [/civiqs/i, "Civiqs"],
  [/navigator/i, "Navigator"],
  [/mclaughlin/i, "McLaughlin"],
  [/selzer/i, "Selzer"],
  [/\btipp\b/i, "Tipp"],
  [/echelon/i, "Echelon"],
  [/\brmg\b/i, "RMG"],
  [/big village/i, "Big Village"],
  [/zogby/i, "Zogby"],
  [/beacon/i, "Beacon"],
  [/jl partners|j\.l\. partners/i, "JL Partners"],
];

const suffixes = new Set([
        "polling", "university", "college", "research", "insights", "strategies",
        "group", "reports", "surveys", "associates", "partners", "center",
        "school", "law", "national", "llc", "inc", "ltd",
]);

export function house(name: string) {
  const clean = name.trim().replace(/\s+/g, " ");
  const brand = brands.find(([pattern]) => pattern.test(clean));
  if (brand) return brand[1];
  const short = clean.split(/\s*\/\s*/).map(part => {
    const words = part.replace(/^the\s+/i, "").replace(/\s*\([^)]*\)/g, "").trim().split(/\s+/);
    while (words.length > 1 && suffixes.has(words[words.length - 1].toLowerCase().replace(/[.,]+$/, ""))) words.pop();
    return words.join(" ");
  }).filter(Boolean).slice(0, 2).join("/") || clean;
  return short.length > 16 ? short.slice(0, 15).trimEnd() + "…" : short;
}

export function palette(labels: string[]) {
  const hues = [210, 52, 145, 330, 268, 188, 28, 100, 165, 8, 248, 80];
  let pink = false;
  return new Map([...new Set(labels)].map((label, i) => {
    const round = Math.floor(i / hues.length);
    let hue = (hues[i % hues.length] + round * 137.508) % 360;
    if (hue >= 300 && hue <= 352) {
      if (pink) hue = (hue + 118) % 360;
      pink = true;
    }
    return [label, `hsl(${hue} ${round ? 52 : 68}% ${i % 2 ? 58 : 50}%)`];
  }));
}
