import type { NextApiRequest, NextApiResponse } from "next";
import { verifyAdminSession } from "../../../src/lib/admin/session";
import { getFirestoreDb } from "../../../src/lib/firebase/admin";
export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control","private, no-store");
  if (req.method !== "POST") return res.status(405).end();
  if (req.headers["x-preview-action"] !== "device" || !await verifyAdminSession(req)) return res.status(403).end();
  const id = String(req.body?.id || "").trim().toLowerCase();
  if (!/^[a-f0-9]{24}$/.test(id)) return res.status(400).end();
  const ref = getFirestoreDb().collection("system").doc("preview_" + id);
  if (req.body?.grant === true) await ref.set({expires: Date.now()+30*86400000});
  else await ref.delete();
  res.status(204).end();
}
