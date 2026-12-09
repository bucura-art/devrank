import type { BoardEntry } from "./BoardTemp";

export const SOURCE_URL = "https://committers.top/rwanda_private";

function decodeHtml(value: string) {
  return value
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&#x27;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">");
}

export function extractEntries(html: string): BoardEntry[] {
  const rowPattern =
    /<tr id="([^"]+)">\s*<td>(\d+)\.<\/td>\s*<td><a href="([^"]+)">([^<]+)<\/a><br>\(([\s\S]*?)\)<\/td>\s*<td>([\d,]+)<\/td>\s*<td class="photo"><img data-src="([^"]+)"/g;

  return [...html.matchAll(rowPattern)].map((row) => ({
    username: decodeHtml(row[1]),
    rank: Number(row[2]),
    profileUrl: row[3],
    name: decodeHtml(row[5].trim()),
    contributions: Number(row[6].replaceAll(",", "")),
    avatarUrl: row[7].replace(/&amp;/g, "&").replace(/s=40\b/, "s=80"),
  }));
}

export async function getSourceEntries() {
  const response = await fetch(SOURCE_URL, { next: { revalidate: 60 * 60 } });
  if (!response.ok) throw new Error(`Leaderboard source returned ${response.status}`);

  const html = await response.text();
  const entries = extractEntries(html);
  if (entries.length === 0) throw new Error("Leaderboard source format was not recognized");

  return {
    entries,
    updatedAt: html.match(/This list was generated at <code>([^<]+)<\/code>/)?.[1],
  };
}
