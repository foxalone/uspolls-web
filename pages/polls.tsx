import { useParty, PartyIcon, pollParty } from "../src/components/PartyFilter";
import { house, palette } from "../src/lib/polls/pollsterStyle";
import { getUsDateKey } from "../src/lib/electionCalendar";
import { formatNyDate } from "../src/lib/home/dates";
import Link from "next/link";
import { useState } from "react";
import { usePresidentialPolls } from "../src/lib/polls/usePresidentialPolls";
import { Seo } from "../src/components/Seo";
import { languageLocale, useLanguage } from "../src/lib/language";

const copy = {
  en: {
    primary: "Primaries",
    matchup: "Matchups",
    all: "All",
    none: "No polls match these filters.",
    loading: "Loading…",
    dem: "Democratic",
    rep: "Republican",
    eyebrow: "The polling desk",
    title: "Presidential polls",
    description: "National polls for the 2028 presidential race, and the 2012, 2016, 2020 and 2024 archives.",
    count: "verified polls",
    emptyTitle: "The board is ready. The data is not here yet.",
    emptyText: "No verified 2028 presidential polls have been added to this site. When they are, each result will link to its original source and show field dates, sample size and voter population.",
    archiveEmptyTitle: "The 2024 archive is not loaded.",
    archiveEmptyText: "The Trump–Biden rows live in Firebase. This page will list them once that read succeeds.",
    archiveMissing: "Firebase does not have the 2024 Trump–Biden archive yet.",
    trump: "Trump",
    biden: "Biden",
    harris: "Harris",
    candidateFilter: "Candidates",
    filterLabel: "Pollster",
    filterAll: "All",
    resultFilter: "Final results",
    noPollster: "No polls from this pollster.",
    noCandidate: "No polls for this selection.",
    date: "Recorded",
    pollster: "Pollster",
    news: "News",
    newsHover: "Biden dropped out and Kamala stepped in.",
    criteria: "What qualifies for this board",
    item1: "A question explicitly about the 2028 presidential nomination or general election.",
    item2: "A named pollster and a publicly traceable original publication.",
    item3: "Field dates, sample size, voter population and the exact results reported.",
    methodTitle: "Averages come after comparable polls",
    methodText: "Primary and general-election questions are kept separate. We will not average different candidates, states or voter populations into a single headline number. Until a transparent method and enough comparable polls are in place, the site shows source-level results only.",
    sourceTitle: "Follow the source trail",
    sourceText: "National primaries combine VoteHub and the Democratic and Republican polling tables on Wikipedia. Hypothetical matchups are listed separately. Each card links to the source.",
    fec: "FEC candidate filings ↗",
    votehub: "VoteHub API documentation ↗",
    viewCalendar: "See the election timeline →",
    sample: "sample",
    source: "Original source ↗",
  },
  es: {
    primary: "Primarias",
    matchup: "Enfrentamientos",
    all: "Todas",
    none: "No hay encuestas con estos filtros.",
    loading: "Cargando…",
    dem: "Demócrata",
    rep: "Republicano",
    eyebrow: "Mesa de encuestas",
    title: "Encuestas presidenciales",
    description: "Encuestas nacionales de la carrera de 2028 y los archivos de 2012, 2016, 2020 y 2024.",
    count: "encuestas verificadas",
    emptyTitle: "El tablero está listo. Los datos aún no.",
    emptyText: "Todavía no se han añadido encuestas presidenciales verificadas de 2028. Cada resultado tendrá un enlace a su fuente original, fechas de campo, tamaño de muestra y población encuestada.",
    archiveEmptyTitle: "El archivo de 2024 no está cargado.",
    archiveEmptyText: "Las filas de Trump–Biden están en Firebase. Esta página las mostrará cuando esa lectura funcione.",
    archiveMissing: "Firebase todavía no tiene el archivo Trump–Biden de 2024.",
    trump: "Trump",
    biden: "Biden",
    harris: "Harris",
    candidateFilter: "Candidatos",
    filterLabel: "Encuestadora",
    filterAll: "Todas",
    resultFilter: "Resultado final",
    noPollster: "No hay encuestas de esta encuestadora.",
    noCandidate: "No hay encuestas para esta selección.",
    date: "Registro",
    pollster: "Encuestadora",
    news: "Noticia",
    newsHover: "Biden se retiró y Kamala entró en la carrera.",
    criteria: "Qué entra en este tablero",
    item1: "Una pregunta explícita sobre la nominación o elección presidencial de 2028.",
    item2: "Una encuestadora identificada y una publicación original verificable.",
    item3: "Fechas de campo, tamaño de muestra, población y resultados exactos.",
    methodTitle: "Los promedios llegarán con encuestas comparables",
    methodText: "Separamos las primarias de la elección general. No mezclaremos candidatos, estados ni poblaciones distintas en una sola cifra. Hasta definir un método transparente y reunir suficientes encuestas comparables, mostraremos resultados con su fuente.",
    sourceTitle: "Seguir las fuentes",
    sourceText: "Las primarias nacionales combinan VoteHub y las tablas de ambos partidos en Wikipedia. Los enfrentamientos hipotéticos aparecen por separado. Cada ficha enlaza con la fuente.",
    fec: "Candidaturas ante la FEC ↗",
    votehub: "Documentación de la API de VoteHub ↗",
    viewCalendar: "Ver el calendario electoral →",
    sample: "muestra",
    source: "Fuente original ↗",
  },
  ru: {
    primary: "Праймериз",
    matchup: "Поединки",
    all: "Все",
    none: "По этим фильтрам нет опросов.",
    loading: "Загрузка…",
    dem: "Демократическая партия",
    rep: "Республиканская партия",
    eyebrow: "Опросы",
    title: "Президентские опросы",
    description: "Общенациональные опросы гонки 2028 года и архивы 2012, 2016, 2020 и 2024 годов.",
    count: "проверенных опросов",
    emptyTitle: "Таблица готова. Данных пока нет.",
    emptyText: "Проверенные президентские опросы 2028 года ещё не добавлены. У каждого результата будут ссылка на исходный источник, даты поля, размер выборки и кого опрашивали.",
    archiveEmptyTitle: "Архив 2024 года не загрузился.",
    archiveEmptyText: "Строки Трамп–Байден лежат в Firebase. Страница покажет их, когда это чтение удастся.",
    archiveMissing: "В Firebase пока нет архива Трамп–Байден за 2024 год.",
    trump: "Трамп",
    biden: "Байден",
    harris: "Харрис",
    candidateFilter: "Кандидаты",
    filterLabel: "Институт",
    filterAll: "Все",
    resultFilter: "Итог",
    noPollster: "У этого института нет опросов.",
    noCandidate: "Для этого выбора опросов нет.",
    date: "Дата в базе",
    pollster: "Институт",
    news: "Новость",
    newsHover: "Байден вышел, и Камала вступила в гонку.",
    criteria: "Что попадает в таблицу",
    item1: "Вопрос прямо о номинации или президентских выборах 2028 года.",
    item2: "Названный институт и публично проверяемая исходная публикация.",
    item3: "Даты поля, размер выборки, кого опрашивали и точные опубликованные результаты.",
    methodTitle: "Средние появятся после сопоставимых опросов",
    methodText: "Праймериз и всеобщие выборы не смешиваются. Разных кандидатов, штаты и группы опрошенных мы не сведём в одну заголовочную цифру. Пока нет прозрачного метода и достаточного числа сопоставимых опросов, сайт показывает только результаты с источником.",
    sourceTitle: "По следу источников",
    sourceText: "Национальные праймериз собраны из VoteHub и таблиц обеих партий в Википедии. Гипотетические пары показаны отдельно. В каждой карточке есть ссылка на источник.",
    fec: "Кандидатуры в FEC ↗",
    votehub: "Документация API VoteHub ↗",
    viewCalendar: "Смотреть календарь выборов →",
    sample: "выборка",
    source: "Исходный источник ↗",
  },
} as const;

const POPULATION = {
  en: { adults: "adults", registered: "registered voters", likely: "likely voters" },
  es: { adults: "adultos", registered: "votantes registrados", likely: "votantes probables" },
  ru: { adults: "взрослые", registered: "зарегистрированные избиратели", likely: "вероятные избиратели" },
} as const;


export default function PollsPage() {
  const { language } = useLanguage();
  const t = copy[language];
  const { party: filter } = useParty();
  const [primary, setPrimary] = useState(true);
  const [selected, select] = useState("");
  const { livePolls, loading } = usePresidentialPolls();

  const today = getUsDateKey(new Date());
  const since = String(Number(today.slice(0, 4)) - 1) + today.slice(4);
  const counts = new Map<string, number>();
  const board = livePolls.filter(poll => filter === "all" || pollParty(poll) === "all" || pollParty(poll) === filter);
  const rows = board.map(poll => {
    const label = house(poll.pollster);
    counts.set(label, (counts.get(label) ?? 0) + Number(poll.endDate >= since));
    return { poll, label };
  }).filter(({ poll, label }) => (poll.kind === "primary") === primary && (!counts.has(selected) || selected === label))
    .sort((a, b) => b.poll.endDate.localeCompare(a.poll.endDate));
  const options = [...counts.keys()].sort((a, b) => counts.get(b)! - counts.get(a)! || a.localeCompare(b, "en"));
  const colors = palette(options);
  const locale = languageLocale(language);

  return (
    <>
      <Seo title={t.title} description={t.description} path="/polls" />
      <div className="campaign-stack">
        <section className="campaign-page-intro">
          <p className="campaign-kicker"><span className="campaign-kicker__dot" />{t.eyebrow}</p>
          <h1>{t.title} · 2028</h1>
          <div className="house-options">
            {["", ...options].map(label => (
              <button key={label} aria-pressed={(counts.has(selected) ? selected : "") === label} onClick={() => select(label)}
                style={{ borderColor: colors.get(label) }}>
                {label && <span style={{ color: colors.get(label) }}>● </span>}{label || t.all}
              </button>
            ))}
          </div>
          <div className="poll-tabs">
            {[true, false].map(value => (
              <button key={String(value)} aria-pressed={primary === value} className={primary === value ? "is-active" : ""}
                onClick={() => setPrimary(value)}>{value ? t.primary : t.matchup}</button>
            ))}
          </div>
          <span className="poll-count"><b>{rows.length}</b> {t.count}</span>
        </section>
        <section className="poll-list" aria-label={t.title}>
          {!rows.length && <p className="campaign-panel" role="status">{loading ? t.loading : livePolls.length ? t.none : t.emptyText}</p>}
          {rows.map(({ poll, label }) => {
            const color = colors.get(label);
            const party = pollParty(poll);
            return (
              <article className="campaign-panel race-card" key={poll.id}>
                <div>
                  <strong className="house-name" style={{ color }} title={poll.pollster}>● {label}</strong>
                  {" · "}{formatNyDate(poll.endDate, locale)}
                  {party !== "all" && <span role="img" aria-label={t[party]} title={t[party]}><PartyIcon value={party} /></span>}
                </div>
                <h2><Link prefetch={false} href={`/polls/${encodeURIComponent(poll.id)}`}>{poll.question[language]}</Link></h2>
                <p>{poll.scope[language]}{poll.sampleSize > 0 && <> · {POPULATION[language][poll.population]} · {poll.sampleSize.toLocaleString(locale)} {t.sample}</>}</p>
                {poll.results.slice(0, 2).map(result => (
                  <div className="race-score" key={result.candidate}>
                    <span>{result.candidate}</span><strong>{result.percent}%</strong>
                    <div><div style={{ width: result.percent + "%", background: color }} /></div>
                  </div>
                ))}
                <a className="campaign-text-link" href={poll.sourceUrl} rel="noreferrer" target="_blank">{t.source}</a>
              </article>
            );
          })}
        </section>
        <div className="campaign-columns">
              <section className="campaign-panel"><p className="campaign-section-label">01 / {t.criteria}</p><h2>{t.criteria}</h2><ol className="criteria-list"><li>{t.item1}</li><li>{t.item2}</li><li>{t.item3}</li></ol></section>
              <section className="campaign-panel"><p className="campaign-section-label">02 / {t.methodTitle}</p><h2>{t.methodTitle}</h2><p>{t.methodText}</p></section>
            </div>
            <section className="campaign-panel poll-sources"><div><p className="campaign-section-label">03 / {t.sourceTitle}</p><h2>{t.sourceTitle}</h2><p>{t.sourceText}</p></div><div className="poll-sources__links"><a href="https://www.fec.gov/data/elections/president/2028/" rel="noreferrer" target="_blank">{t.fec}</a><a href="https://votehub.com/polls/api/" rel="noreferrer" target="_blank">{t.votehub}</a><Link href="/calendar">{t.viewCalendar}</Link></div></section>
      </div>
    </>
  );
}
