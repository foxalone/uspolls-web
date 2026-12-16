import { FieldValue, type Firestore } from "firebase-admin/firestore";
import type { Messaging } from "firebase-admin/messaging";
import type { PresidentialPoll } from "../../data/presidential2028";
import { firestoreDocumentId } from "./repository";
import { fetchDailyPolls, fingerprint } from "./presidentialLive";
import { pollDocument, readSnapshot } from "./pollSnapshot";

export const POLL_ALERTS_TOPIC = "presidential_polls";
export const PRESIDENTIAL_WATCH_DOC = "presidential_watch";

const SYSTEM_COLLECTION = "system";
const ARRAY_UNION_CHUNK = 400;

export type WatchResult = {
  ok: boolean;
  fetched: number;
  newCount: number;
  seeded: boolean;
  announced: boolean;
  notified: boolean;
  title?: string;
  body?: string;
};

export function describeAlert(polls: PresidentialPoll[]): { title: string; body: string; pollId: string } {
  const newest = [...polls].sort(
    (a, b) => b.endDate.localeCompare(a.endDate) || a.pollster.localeCompare(b.pollster),
  )[0];
  const top = newest.results.find((row) => !/^undecided$/i.test(row.candidate));
  const question = newest.question.en;
  if (polls.length === 1) {
    const score = top ? ` · ${top.candidate} ${top.percent}%` : "";
    return {
      title: "New 2028 poll",
      body: `${newest.pollster}: ${question}${score}`,
      pollId: newest.id,
    };
  }
  return {
    title: "New 2028 polls",
    body: `${polls.length} new surveys, including ${newest.pollster}: ${question}`,
    pollId: newest.id,
  };
}

function chunk<T>(items: T[], size: number) {
  const out: T[][] = [];
  for (let i = 0; i < items.length; i += size) out.push(items.slice(i, i + size));
  return out;
}

async function unionIds(db: Firestore, ids: string[]) {
  const ref = db.collection(SYSTEM_COLLECTION).doc(PRESIDENTIAL_WATCH_DOC);
  for (const group of chunk(ids, ARRAY_UNION_CHUNK)) {
    await ref.set({ ids: FieldValue.arrayUnion(...group) }, { merge: true });
  }
}

export async function watchNewPresidentialPolls(options: {
  db: Firestore;
  messaging: Messaging;
  announce?: boolean;
}): Promise<WatchResult> {
  const previous = await readSnapshot(options.db);
  const live = await fetchDailyPolls(previous);
  if (live.length < 5) {
    throw new Error(`presidential watch fetched ${live.length} polls`);
  }

  await pollDocument(options.db).set({ json: JSON.stringify(live), updatedAt: FieldValue.serverTimestamp() });
  const known = new Set(previous.map(fingerprint));
  const ref = options.db.collection(SYSTEM_COLLECTION).doc(PRESIDENTIAL_WATCH_DOC);
  const snap = await ref.get();
  const data = snap.data() ?? {};
  const seeded = data.seeded === true;
  const seen = new Set<string>(Array.isArray(data.ids) ? data.ids.map((id) => String(id)) : []);
  const incoming = [...new Set(live.map((poll) => firestoreDocumentId(poll.id)))];
  const freshPolls = live.filter(poll => !seen.has(firestoreDocumentId(poll.id)) && !known.has(fingerprint(poll)));
  const freshIds = freshPolls.map(poll => firestoreDocumentId(poll.id));
  const now = new Date().toISOString();

  if (!seeded) {
    await unionIds(options.db, incoming);
    await ref.set(
      {
        seeded: true,
        last_run: now,
        last_new_count: 0,
        fetched: live.length,
        source: "votehub+wikipedia",
      },
      { merge: true },
    );
    let announced = false;
    if (options.announce) {
      await options.messaging.send({
        topic: POLL_ALERTS_TOPIC,
        notification: {
          title: "VotePulse poll alerts are on",
          body: "You'll get a ping when a new 2028 survey is published.",
        },
        data: { type: "new_poll" },
        android: { priority: "high", notification: { channelId: "polls" } },
      });
      announced = true;
    }
    return { ok: true, fetched: live.length, newCount: 0, seeded: true, announced, notified: false };
  }

  if (freshIds.length) {
    await unionIds(options.db, freshIds);
    const alert = describeAlert(freshPolls);
    await options.messaging.send({
      topic: POLL_ALERTS_TOPIC,
      notification: { title: alert.title, body: alert.body },
      data: {
        type: "new_poll",
        pollId: alert.pollId,
        count: String(freshPolls.length),
      },
      android: { priority: "high", notification: { channelId: "polls" } },
    });
    await ref.set(
      {
        last_run: now,
        last_new_count: freshIds.length,
        last_alert: alert.body,
        fetched: live.length,
      },
      { merge: true },
    );
    return {
      ok: true,
      fetched: live.length,
      newCount: freshIds.length,
      seeded: false,
      announced: false,
      notified: true,
      title: alert.title,
      body: alert.body,
    };
  }

  if (options.announce) {
    await options.messaging.send({
      topic: POLL_ALERTS_TOPIC,
      notification: {
        title: "VotePulse poll alerts are on",
        body: "You'll get a ping when a new 2028 survey is published.",
      },
      data: { type: "new_poll" },
      android: { priority: "high", notification: { channelId: "polls" } },
    });
  }

  await ref.set({ last_run: now, last_new_count: 0, fetched: live.length }, { merge: true });
  return {
    ok: true,
    fetched: live.length,
    newCount: 0,
    seeded: false,
    announced: Boolean(options.announce),
    notified: false,
  };
}
