import { SITE_URL } from "./site";

const INDEX_NOW_KEY = "5ad022d9490c9df3836a038f82a665f3"; // Public ownership proof in public/.

export async function notifyIndexNow(paths: string[]): Promise<void> {
  const urlList = [...new Set(paths.map((path) => new URL(path, SITE_URL).href))];
  if (!urlList.length) return;

  try {
    const response = await fetch("https://api.indexnow.org/indexnow", {
      method: "POST",
      headers: { "Content-Type": "application/json; charset=utf-8" },
      body: JSON.stringify({
        host: new URL(SITE_URL).host,
        key: INDEX_NOW_KEY,
        keyLocation: `${SITE_URL}/${INDEX_NOW_KEY}.txt`,
        urlList,
      }),
      signal: AbortSignal.timeout(3000),
    });
    if (!response.ok) console.warn("[IndexNow] HTTP", response.status);
  } catch {
    console.warn("[IndexNow] Submission failed");
  }
}
