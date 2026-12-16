import { createContext, useContext, useEffect, useRef, useState, type ReactNode } from "react";
import { useLanguage } from "../lib/language";
import type { PresidentialPoll } from "../data/presidential2028";

type Party = "all" | "dem" | "rep";
const PartyContext = createContext({ party: "all" as Party, choose: (_value: Party) => {} });
export const useParty = () => useContext(PartyContext);

export function PartyProvider({ children }: { children: ReactNode }) {
  const [party, setParty] = useState<Party>("all");
  useEffect(() => {
    try {
      const saved = localStorage.getItem("vp.party");
      if (saved === "dem" || saved === "rep") setParty(saved);
    } catch { /* Storage is optional. */ }
  }, []);
  function choose(value: Party) {
    setParty(value);
    try { localStorage.setItem("vp.party", value); } catch { /* Keep in memory. */ }
  }
  return <PartyContext.Provider value={{ party, choose }}>{children}</PartyContext.Provider>;
}

export function pollParty(poll: PresidentialPoll): Party {
  if (poll.kind !== "primary") return "all";
  const text = [poll.scope.en, poll.question.en, poll.scope.es, poll.question.es].join(" ");
  if (/republican|gop/i.test(text)) return "rep";
  return /dem[oó]crat/i.test(text) ? "dem" : "all";
}

const labels = {
  en: { all: "All parties", dem: "Democrats", rep: "Republicans", filter: "Party filter" },
  es: { all: "Todos los partidos", dem: "Demócratas", rep: "Republicanos", filter: "Filtrar por partido" },
  ru: { all: "Все партии", dem: "Демократы", rep: "Республиканцы", filter: "Фильтр по партии" },
};

export function PartyIcon({ value }: { value: Party }) {
  return <span className={`party-icon party-icon--${value}`} aria-hidden="true">
    {value !== "rep" && <i className="party-dem" />}
    {value !== "dem" && <i className="party-rep" />}
  </span>;
}

export function PartyFilter() {
  const { party, choose } = useParty();
  const { language } = useLanguage();
  const t = labels[language];
  const menu = useRef<HTMLDetailsElement>(null);
  useEffect(() => {
    function dismiss(event: Event) {
      if (menu.current && !menu.current.contains(event.target as Node)) menu.current.open = false;
    }
    document.addEventListener("pointerdown", dismiss);
    document.addEventListener("focusin", dismiss);
    return () => {
      document.removeEventListener("pointerdown", dismiss);
      document.removeEventListener("focusin", dismiss);
    };
  }, []);
  function close() {
    if (!menu.current) return;
    menu.current.open = false;
    menu.current.querySelector("summary")?.focus();
  }
  return (
    <details ref={menu} className="party-filter" onKeyDown={e => { if (e.key === "Escape") close(); }}>
      <summary className="header-circle" aria-label={t.filter + " · " + t[party]} title={t.filter}>
        <PartyIcon value={party} />
      </summary>
      <div role="group" aria-label={t.filter}>
        {(["all", "dem", "rep"] as const).map(value => (
          <button key={value} aria-pressed={party === value} onClick={() => { choose(value); close(); }}>
            <PartyIcon value={value} />{t[value]}
          </button>
        ))}
      </div>
    </details>
  );
}
