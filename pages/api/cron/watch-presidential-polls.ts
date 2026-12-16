import type { NextApiRequest, NextApiResponse } from "next";
import { authorizeVoteHubSync } from "../../../src/lib/admin/protectSync";
import { getFirebaseMessaging, getFirestoreDb } from "../../../src/lib/firebase/admin";
import { watchNewPresidentialPolls } from "../../../src/lib/polls/watchNewPolls";

export const config = {
  maxDuration: 120,
};

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "POST") {
    res.setHeader("Allow", "GET, POST");
    return res.status(405).json({ error: "METHOD_NOT_ALLOWED" });
  }

  const auth = authorizeVoteHubSync(req);
  if (!auth.ok) return res.status(auth.status).json({ error: auth.error });

  const announce =
    req.query.announce === "1" ||
    req.query.announce === "true" ||
    (typeof req.body === "object" && req.body?.announce === true);

  try {
    const result = await watchNewPresidentialPolls({
      db: getFirestoreDb(),
      messaging: getFirebaseMessaging(),
      announce,
    });
    return res.status(200).json(result);
  } catch (error) {
    return res.status(500).json({
      error: error instanceof Error ? error.message : "PRESIDENTIAL_WATCH_FAILED",
    });
  }
}
