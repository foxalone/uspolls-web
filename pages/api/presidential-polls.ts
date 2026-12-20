import { snapshotExpiry } from "../../src/lib/polls/pollSchedule";
import type { NextApiRequest, NextApiResponse } from "next";
import { listLivePresidentialPolls } from "../../src/lib/polls/presidentialLive";

export default async function handler(req: NextApiRequest, res: NextApiResponse) {
  if (req.method !== "GET" && req.method !== "HEAD") {
    res.setHeader("Allow", "GET, HEAD");
    return res.status(405).json({ error: "METHOD_NOT_ALLOWED" });
  }

  try {
    const polls = await listLivePresidentialPolls();
    const now = Date.now();
    const ttl = Math.floor((snapshotExpiry(now) - now) / 1000);
    res.setHeader("Cache-Control", `public, max-age=${ttl}, s-maxage=${ttl}, must-revalidate`);
    if (req.method === "HEAD") return res.status(200).end();
    return res.status(200).json({
      source: "votehub+wikipedia+manual",
      attribution:
        "VoteHub (votehub.com), CC BY 4.0. Additional nationwide 2028 primary and matchup results compiled from English Wikipedia tables (CC BY-SA 4.0). Additional national and state results from RealClearPolling and published reports. Sources are linked per poll.",
      count: polls.length,
      polls,
    });
  } catch {
    return res.status(500).json({ error: "PRESIDENTIAL_POLLS_UNAVAILABLE" });
  }
}
