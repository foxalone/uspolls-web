import { initializeApp, getApps } from "firebase-admin/app";
import { getFirestore } from "firebase-admin/firestore";
import { getMessaging } from "firebase-admin/messaging";
import { onRequest } from "firebase-functions/v2/https";
import { onSchedule } from "firebase-functions/v2/scheduler";
import { watchNewPresidentialPolls } from "../../src/lib/polls/watchNewPolls";

if (!getApps().length) {
  initializeApp();
}

const RUNTIME = {
  region: "us-central1" as const,
  timeoutSeconds: 120,
  memory: "512MiB" as const,
};

async function runWatch(announce = false) {
  return watchNewPresidentialPolls({
    db: getFirestore(),
    messaging: getMessaging(),
    announce,
  });
}

export const watchPresidentialPolls = onSchedule(
  {
    ...RUNTIME,
    schedule: "30 7 * * *",
    timeZone: "Asia/Jerusalem",
    retryCount: 0,
  },
  async () => {
    const result = await runWatch(false);
    console.log("[watchPresidentialPolls]", JSON.stringify(result));
  },
);

export const watchPresidentialPollsNow = onRequest(
  {
    ...RUNTIME,
    cors: false,
    invoker: "public",
  },
  async (req, res) => {
    const expected = (process.env.CRON_SECRET || process.env.ADMIN_SYNC_SECRET || "").trim();
    const header = req.headers.authorization || "";
    const bearer = header.match(/^Bearer\s+(.+)$/i)?.[1]?.trim() || "";
    const query = typeof req.query.secret === "string" ? req.query.secret.trim() : "";
    if (!expected || (bearer !== expected && query !== expected)) {
      res.status(401).json({ error: "UNAUTHORIZED" });
      return;
    }
    try {
      const announce = req.query.announce === "1" || req.query.announce === "true";
      const result = await runWatch(announce);
      res.status(200).json(result);
    } catch (error) {
      console.error("[watchPresidentialPollsNow]", error);
      res.status(500).json({ error: error instanceof Error ? error.message : "WATCH_FAILED" });
    }
  },
);
