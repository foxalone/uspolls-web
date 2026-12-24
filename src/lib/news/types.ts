export type NewsText = { en: string; es: string; ru?: string };

export type NewsImage = {
  url: string;
  author: string;
  page: string;
};

export type RawNewsItem = {
  id: string;
  url: string;
  title: string;
  source: string;
  summary: string;
  publishedAt: string;
  language: "en" | "es";
  titleKey: string;
};

export type ModelDecision = {
  id: string;
  publish: boolean;
  duplicateOf: string | null;
  headline: NewsText;
  teaser: NewsText;
  body: NewsText;
  people: { name: string; nameEn: string }[];
  topic: string;
};

export type AcceptedNews = {
  item: RawNewsItem;
  headline: NewsText;
  teaser: NewsText;
  body: NewsText;
  people: { name: string; nameEn: string }[];
  topic: string;
};

export type PublicNewsCard = {
  id: string;
  url: string;
  source: string;
  publishedAt: string;
  headline: NewsText;
  teaser: NewsText;
  body: NewsText;
  topic: string;
  image: NewsImage | null;
  video?: { url: string } | null;
  matchup?: {pollId:string; previous:string[]; results:{candidate:string;percent:number;party:string;photo:NewsImage|null}[]};
  sortKey: number;
};

export type NewsPage = {
  items: PublicNewsCard[];
  next: number | null;
};
