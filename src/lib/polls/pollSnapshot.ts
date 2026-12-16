import type { Firestore } from "firebase-admin/firestore";
import type { PresidentialPoll } from "../../data/presidential2028";

export function pollDocument(db: Firestore) {
  return db.collection("system").doc("presidential_daily");
}

export async function readSnapshot(db: Firestore): Promise<PresidentialPoll[]> {
  const doc = await pollDocument(db).get();
  if (!doc.exists) return [];
  const rows = JSON.parse(doc.get("json"));
  if (!Array.isArray(rows) || !rows.length) throw new Error("Invalid daily poll snapshot");
  return rows;
}
