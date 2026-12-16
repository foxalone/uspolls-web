import type { TranslatedText } from "../../data/presidential2028";

const DEMOCRATIC_SCOPE: TranslatedText = {
  en: "National · 2028 Democratic primary",
  es: "Nacional · primarias demócratas de 2028",
  ru: "Общенациональный · демократические праймериз 2028",
};

const REPUBLICAN_SCOPE: TranslatedText = {
  en: "National · 2028 Republican primary",
  es: "Nacional · primarias republicanas de 2028",
  ru: "Общенациональный · республиканские праймериз 2028",
};

const DEMOCRATIC_QUESTION: TranslatedText = {
  en: "Democratic nomination",
  es: "Nominación demócrata",
  ru: "Демократическая номинация",
};

const REPUBLICAN_QUESTION: TranslatedText = {
  en: "Republican nomination",
  es: "Nominación republicana",
  ru: "Республиканская номинация",
};

export type PrimaryParty = "Democratic" | "Republican";

export function primaryLabels(party: PrimaryParty) {
  return party === "Republican"
    ? { question: REPUBLICAN_QUESTION, scope: REPUBLICAN_SCOPE }
    : { question: DEMOCRATIC_QUESTION, scope: DEMOCRATIC_SCOPE };
}
