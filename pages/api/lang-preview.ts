import type { NextApiRequest, NextApiResponse } from "next";
import { canPreview } from "../../src/lib/admin/mobilePreview";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  res.setHeader("Cache-Control", "private, no-store");
  if (req.method !== "GET") return res.status(405).end();
  return res.json({ru: await canPreview(req)});
}
