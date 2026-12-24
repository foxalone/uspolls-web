import type { NextApiRequest, NextApiResponse } from "next";
import { getFirestoreDb } from "../../../src/lib/firebase/admin";

const limit = 4 * 1024 * 1024;
export default async function handler(req:NextApiRequest, res:NextApiResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") return res.status(405).end();
  const id = req.query.id;
  if (typeof id !== "string" || !/^(?:[a-f0-9]{24}|matchup-[a-z0-9-]{1,160}-[a-f0-9]{8})$/.test(id)) return res.status(404).end();
  try {
    const ref = getFirestoreDb().collection("presidential_news");
    const doc = (await getFirestoreDb().getAll(ref.doc(id),{fieldMask:["image.url"]}))[0];
    const source = doc.get("image.url");
    if (typeof source !== "string" || !/^https:\/\/(thumb|upload)\.wikimedia\.org\/wikipedia\/commons\/thumb\//.test(source)) return res.status(404).end();
    const response = await fetch(source, {
      redirect:"error", signal:AbortSignal.timeout(10000),
      headers: {"User-Agent":"VotePulse/1.0 (https://votepulse.site; support@votepulse.site)"}
    });
    const mime = response.headers.get("content-type")?.split(";")[0];
    if (!response.ok || !response.body || !mime || !/^image\/(jpeg|png|webp)$/.test(mime) || Number(response.headers.get("content-length")) > limit) {
      await response.body?.cancel();
      return res.status(502).end();
    }
    const reader = response.body.getReader();
    const chunks: Uint8Array[] = [];
    let size = 0;
    for (;;) {
      const {done,value} = await reader.read();
      if (done) break;
      size += value.byteLength;
      if (size > limit) {
        await reader.cancel();
        return res.status(502).end();
      }
      chunks.push(value);
    }
    res.setHeader("Content-Type",mime);
    res.setHeader("X-Content-Type-Options","nosniff");
    res.setHeader("Cache-Control","public, max-age=86400, s-maxage=604800, stale-while-revalidate=86400");
    return res.status(200).send(Buffer.concat(chunks));
  } catch { return res.status(502).end(); }
}
