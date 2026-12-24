import type { GetServerSideProps } from "next";
import Head from "next/head";
import { SITE_URL, OG_IMAGE_URL } from "../../src/lib/site";
import { RACE_ENTITIES } from "../../src/lib/home/entities";
import Link from "next/link";
import { Seo } from "../../src/components/Seo";
import { languageLocale, useLanguage, type Language } from "../../src/lib/language";
import { RelatedNews } from "../../src/components/PresidentialNews";
import { archiveDetails, type ArchiveDetail } from "../../src/lib/news/archiveDetails";
import type { PublicNewsCard } from "../../src/lib/news/types";
import styles from "../../src/components/PresidentialNews.module.css";

const copy = {
  en: { back: "All news", missing: "This story is no longer available.", original: "Read the original", context: "Additional source" },
  es: { back: "Todas las noticias", missing: "Esta nota ya no está disponible.", original: "Leer el original", context: "Fuente adicional" },
  ru: { back: "Все новости", missing: "Этого материала больше нет.", original: "Читать оригинал", context: "Дополнительный источник" },
} as const;

function words(language: Language) {
  return language === "es" ? "es" : "en";
}

function paragraphs(value: string) {
  return value.split(/\n\n+/).map((part) => part.trim()).filter(Boolean);
}

function when(iso: string, language: Language) {
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "";
  return date.toLocaleString(languageLocale(language), { day: "numeric", month: "long", year: "numeric", hour: "2-digit", minute: "2-digit" });
}

type NewsItemProps = { edition: Language; item: PublicNewsCard | null; more: PublicNewsCard[]; detail: ArchiveDetail | null };

export default function NewsItemPage({ item, more, detail, edition }: NewsItemProps) {
  const { language: current, hasPreference } = useLanguage();
  const language = item?.matchup && !hasPreference ? edition : current;
  const t = copy[language];
  const text = item?.matchup ? language : words(language);
  if (!item) {
    return (
      <>
        <Seo title={t.missing} description={t.missing} path="/news" noindex />
        <article className={styles.article}>
          <Link className={styles.back} href="/news">{t.back}</Link>
          <p className={styles.empty}>{t.missing}</p>
        </article>
      </>
    );
  }
  const path=(l:Language)=>`${l==="en"?"":"/"+l}/news/${item.id}`;
  const editions=["en","es"] as const;
  const headline = item.headline[text] || item.headline.en;
  const teaser = item.teaser[text] || item.teaser.en;
  const body = item.body[text] || detail?.body[words(language)] || teaser;
  return (
    <>
      <Seo title={headline} description={teaser} path={path(item.matchup?language:"en")} locale={language} type="article" noindex={language==="ru"} />
      {item.matchup && <Head>
        {editions.map(l=><link key={l} rel="alternate" hrefLang={l} href={SITE_URL+path(l)}/>)}
        <script type="application/ld+json" dangerouslySetInnerHTML={{__html:JSON.stringify({
          "@context":"https://schema.org","@type":"NewsArticle",headline,description:teaser,articleBody:body,
          datePublished:item.publishedAt,inLanguage:text,mainEntityOfPage:SITE_URL+path(language),
          image:item.image?.url||OG_IMAGE_URL,author:{"@type":"Organization",name:"VotePulse",url:SITE_URL},
          publisher:{"@type":"Organization",name:"VotePulse"}
        }).replace(/</g,"\\u003c")}}/>
      </Head>}
      <article className={styles.article}>
        <Link className={styles.back} href="/news">{t.back}</Link>
        <div className={styles.story}>
          {item.image ? (
            <figure className={styles.articlePhoto}>
              <img src={item.image.url} alt="" />
              <figcaption>{item.image.author || "Wikimedia Commons"}</figcaption>
            </figure>
          ) : null}
          <div className={styles.copy}>
            <p className={styles.meta}>
              <b>{item.source}</b>
              <time dateTime={item.publishedAt}>{when(item.publishedAt, language)}</time>
            </p>
            {item.topic ? <span className={styles.topic}>{item.topic}</span> : null}
            <h1 lang={text}>{headline}</h1>
            {item.matchup && <figure style={{margin:"24px 0"}}>
              {item.matchup.results.map(r=>{
                const person=RACE_ENTITIES.find(e=>e.name===r.candidate);
                const color=r.party==="democrat"?"#4285ee":r.party==="republican"?"#e34a55":"#8995aa";
                const label=r.candidate==="Undecided"?{en:"Undecided",es:"Indecisos",ru:"Не определились"}[language]:r.candidate;
                return <div key={r.candidate} style={{marginBottom:16}}>
                  <div style={{display:"flex",gap:10,alignItems:"center"}}>
                    {r.photo && <a href={r.photo.page} title={r.photo.author}><img src={r.photo.url} width={36} height={36} style={{borderRadius:"50%",objectFit:"cover"}} alt=""/></a>}
                    {person?<Link href={"/candidates/"+person.slug}>{label}</Link>:label}
                    <strong style={{marginLeft:"auto"}}>{r.percent.toLocaleString(language)}%</strong>
                  </div>
                  <div style={{background:"#8995aa33",marginTop:6,borderRadius:8}}><div style={{width:r.percent+"%",background:color,height:10,borderRadius:8}}/></div>
                </div>;
              })}
              <figcaption>{item.teaser[language]}</figcaption>
            </figure>}
            <div className={styles.articleBody} lang={text}>
              {paragraphs(body).map((paragraph, index) => <p style={{whiteSpace:"pre-line"}} key={index}>{paragraph}</p>)}
            </div>
            {item.matchup && <p className={styles.original}>{[item.matchup.pollId,...item.matchup.previous].map((id,i)=><Link key={id} href={"/polls/"+encodeURIComponent(id)}>{{en:"Poll",es:"Encuesta",ru:"Опрос"}[language]} {i+1} →</Link>)}</p>}
            <p className={styles.original}>
              <a href={detail?.original || item.url} target="_blank" rel="noreferrer">{t.original} · {item.source}</a>
              {detail?.context ? (
                <a href={detail.context.href} target="_blank" rel="noreferrer">{t.context} · {detail.context.label}</a>
              ) : null}
            </p>
          </div>
        </div>
      </article>
      <RelatedNews items={more} />
    </>
  );
}

export const getServerSideProps: GetServerSideProps<NewsItemProps> = async ({ params, req, res, query }) => {
  const id = typeof params?.id === "string" ? params.id : "";
  res.setHeader("Cache-Control", "public, max-age=60, s-maxage=120, stale-while-revalidate=300");
  try {
    const { getPresidentialNews, listPresidentialNews } = await import("../../src/lib/news/store");
    const {verifyAdminSession}=await import("../../src/lib/admin/session");
    const preview=Boolean(await verifyAdminSession(req));
    if (preview || query.edition==="ru") res.setHeader("Cache-Control","private, no-store");
    if (query.edition==="ru" && !preview) return {notFound:true};
    const [item, page] = await Promise.all([getPresidentialNews(id,preview), listPresidentialNews(8,undefined,undefined,preview)]);
    if (!item) return { notFound: true };
    const edition=query.edition==="es"||query.edition==="ru"?query.edition:"en";
    if(edition!=="en" && !item.matchup) return {notFound:true};
    const more = page.items.filter((entry) => entry.id !== item.id).slice(0, 4);
    return { props: { edition, item, more, detail: archiveDetails[item.id] ?? null } };
  } catch {
    return { notFound: true };
  }
};
