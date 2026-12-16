import { useState } from "react";
import { Historical2024Board } from "../src/components/Historical2024Board";
import { Seo } from "../src/components/Seo";
import { useLanguage } from "../src/lib/language";

const copy = {
  en: {
    general: "General",
    official: "Official 2028 head-to-head polls will appear here once both nominees are known.",
    description: "National polls for the 2028 presidential race, and the 2012, 2016, 2020 and 2024 archives.",
  },
  es: {
    general: "Generales",
    official: "Las encuestas oficiales cara a cara de 2028 aparecerán aquí cuando se conozcan los dos nominados.",
    description: "Encuestas nacionales de la carrera de 2028 y los archivos de 2012, 2016, 2020 y 2024.",
  },
  ru: {
    general: "Всеобщие выборы",
    official: "Опросы о выборах 2028 года появятся здесь, когда станут известны кандидаты от обеих партий.",
    description: "Общенациональные опросы гонки 2028 года и архивы 2012, 2016, 2020 и 2024 годов.",
  },
};

type PollTab = "2012" | "2016" | "2020" | "2024" | "2028";

export default function GeneralPage() {
  const { language } = useLanguage();
  const t = copy[language];
  const [tab, setTab] = useState<PollTab>("2024");
  return (
    <>
      <Seo title={t.general} description={t.description} path="/general" />
      <div className="campaign-stack">
        <section className="campaign-page-intro">
          <h1>{t.general}</h1>
          <div className="poll-tabs">
            {(["2028", "2024", "2020", "2016", "2012"] as const).map(year => (
              <button key={year} aria-pressed={tab === year} className={tab === year ? "is-active" : ""}
                onClick={() => setTab(year)}>{year}</button>
            ))}
          </div>
        </section>
        {tab === "2028" ? <p className="campaign-panel">{t.official}</p> :
          <Historical2024Board key={tab} variant="list" cycle={tab} />}
      </div>
    </>
  );
}
