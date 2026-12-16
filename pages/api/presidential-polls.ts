import type { NextApiRequest, NextApiResponse } from "next";
import { listLivePresidentialPolls } from "../../src/lib/polls/presidentialLive";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "METHOD_NOT_ALLOWED" });
  }

  try {
    const polls = await listLivePresidentialPolls();
    res.setHeader("Cache-Control", "public, max-age=120, s-maxage=600, stale-while-revalidate=1800");
    if (req.method === "HEAD") return res.status(200).end();
    return res.status(200).json({
      source: "votehub+wikipedia",
      attribution:
        "VoteHub (votehub.com), CC BY 4.0. Additional nationwide 2028 primary and matchup results compiled from English Wikipedia tables (CC BY-SA 4.0). Original sources are linked per poll.",
      count: polls.length,
      polls,
    });
  } catch {
    return res.status(500).json({ error: "PRESIDENTIAL_POLLS_UNAVAILABLE" });
  }
}
