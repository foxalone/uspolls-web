import type { IncomingMessage } from "node:http";
import { createHash } from "node:crypto";
import { getFirestoreDb } from "../firebase/admin";
import { verifyAdminSession } from "./session";

// Only permits language preview. Never accepted for administrator operations.
export async function canPreview(req: IncomingMessage) {
  try {
    if (await verifyAdminSession(req)) return true;
    const key = req.headers["x-votepulse-preview"];
    if (typeof key !== "string" || !/^[a-f0-9]{32}$/.test(key)) return false;
    const id = createHash("sha256").update(key).digest("hex").slice(0, 24);
    const grant = await getFirestoreDb().collection("system").doc("preview_" + id).get();
    return grant.exists && grant.get("expires") > Date.now();
  } catch { return false; }
}
