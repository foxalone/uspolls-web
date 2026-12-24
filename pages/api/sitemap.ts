import type { NextApiRequest, NextApiResponse } from "next";
import { PUBLIC_SITEMAP_ENTRIES, renderSitemap, type SitemapEntry } from "../../src/lib/sitemap";
import { SITE_URL } from "../../src/lib/site";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).end("Method not allowed");
  }

  const entries: SitemapEntry[] = [...PUBLIC_SITEMAP_ENTRIES];
  try {
    const { listLivePresidentialPolls } = await import("../../src/lib/polls/presidentialLive");
    const { pollsterSlug } = await import("../../src/lib/home/polls");
    const polls = await listLivePresidentialPolls();
    const seen = new Set(entries.map((entry) => entry.loc));
    for (const poll of polls) {
      if (!/^[a-z0-9-]{1,80}$/.test(poll.id)) continue;
      const loc = `${SITE_URL}/polls/${poll.id}`;
      if (seen.has(loc)) continue;
      seen.add(loc);
      entries.push({ loc, changefreq: "weekly", priority: "0.5" });
      const pollsterLoc = `${SITE_URL}/pollsters/${pollsterSlug(poll.pollster)}`;
      if (!seen.has(pollsterLoc) && /^[a-z0-9-]{1,80}$/.test(pollsterSlug(poll.pollster))) {
        seen.add(pollsterLoc);
        entries.push({ loc: pollsterLoc, changefreq: "weekly", priority: "0.4" });
      }
    }
  } catch {
    // Manual poll URLs stay in the sitemap if VoteHub is unavailable.
  }

  try {
    const { listNewsSitemapEntries } = await import("../../src/lib/news/store");
    const news = await listNewsSitemapEntries();
    for (const item of news) {
      if(item.id.startsWith("matchup-")) for(const lang of ["es","ru"]) {
        entries.push({loc:`${SITE_URL}/${lang}/news/${item.id}`,lastmod:item.lastmod,changefreq:"weekly",priority:"0.6"});
      }
      entries.push({
        loc: `${SITE_URL}/news/${item.id}`,
        lastmod: item.lastmod,
        changefreq: "weekly",
        priority: "0.6",
      });
    }
  } catch {
    // The public section URLs stay in the sitemap when the news archive cannot be read.
  }

  res.setHeader("Content-Type", "application/xml; charset=utf-8");
  res.setHeader("Cache-Control", "public, s-maxage=3600, stale-while-revalidate=86400");
  res.status(200).send(renderSitemap(entries));
}
