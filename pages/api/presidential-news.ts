import type { NextApiRequest, NextApiResponse } from "next";
import { canPreview } from "../../src/lib/admin/mobilePreview";
import { listPresidentialNews } from "../../src/lib/news/store";

const PAGE_SIZE = 10;

function readLimit(value: string | string[] | undefined) {
  if (typeof value !== "string" || value === "") return PAGE_SIZE;
  const parsed = Number(value);
  if (!Number.isInteger(parsed) || parsed < 1) return PAGE_SIZE;
  return Math.min(parsed, PAGE_SIZE);
}

function readCursor(value: string | string[] | undefined) {
  if (typeof value !== "string" || value === "") return undefined;
  const parsed = Number(value);
  return Number.isFinite(parsed) ? parsed : null;
}

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET") {
    res.setHeader("Allow", "GET");
    return res.status(405).json({ error: "METHOD_NOT_ALLOWED" });
  }
  const before = readCursor(req.query.before);
  const after = readCursor(req.query.after);
  if (before === null || after === null) return res.status(400).json({ error: "BAD_CURSOR" });
  if (before !== undefined && after !== undefined && after >= before) return res.status(400).json({ error: "BAD_CURSOR" });
  try {
    const preview = await canPreview(req);
    const page = await listPresidentialNews(readLimit(req.query.limit), before, after, preview);
    // Older native builds use generic image loaders, which Wikimedia rejects.
    // Keep author and license links intact. Only published card IDs can be fetched.
    for (const item of page.items) {
      if (item.image && /^https:\/\/(thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/thumb\//.test(item.image.url)) {
        item.image.url = "https://votepulse.site/api/news-photo/" + item.id;
      }
    }
    res.setHeader("Cache-Control", preview || req.headers["x-votepulse-preview"] ? "private, no-store" : "public, max-age=60, s-maxage=120, stale-while-revalidate=300");
    return res.status(200).json(page);
  } catch {
    return res.status(500).json({ error: "NEWS_UNAVAILABLE" });
  }
}
