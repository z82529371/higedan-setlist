#!/usr/bin/env node
/**
 * Lightweight web page, Wikipedia, X/Twitter oEmbed, & Wayback text extractor for agent research.
 * Usage: node site/scripts/fetch-text.mjs <url> [maxChars=12000] [--wayback] [--raw]
 */
const args = process.argv.slice(2);
const flags = new Set(args.filter((a) => a.startsWith("--")));
const positional = args.filter((a) => !a.startsWith("--"));
const urlArg = positional[0];
const maxChars = Number(positional[1] || 12000);

if (!urlArg) {
  console.error("Usage: node site/scripts/fetch-text.mjs <url> [maxChars=12000] [--wayback] [--raw]");
  process.exit(1);
}

const headers = {
  "User-Agent": "higedan-setlist-research/1.0 (+https://github.com)",
  Accept: "text/html,application/json;q=0.9,*/*;q=0.8",
};

function stripHtml(html) {
  let cleaned = html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<svg[\s\S]*?<\/svg>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ");
  if (!flags.has("--raw")) {
    cleaned = cleaned
      .replace(/<header[\s\S]*?<\/header>/gi, " ")
      .replace(/<nav[\s\S]*?<\/nav>/gi, " ")
      .replace(/<footer[\s\S]*?<\/footer>/gi, " ");
  }
  return cleaned
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|tr|h[1-6]|dt|dd)>/gi, "\n")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/[ \t]+/g, " ")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

async function resolveGroundingRedirect(url) {
  if (!url.includes("vertexaisearch.cloud.google.com/grounding-api-redirect/")) return url;
  const res = await fetch(url, { method: "HEAD", redirect: "manual", headers });
  return res.headers.get("location") || url;
}

async function fetchWaybackUrl(url) {
  const wbRes = await fetch(`https://archive.org/wayback/available?url=${encodeURIComponent(url)}`, { headers });
  if (!wbRes.ok) return null;
  const data = await wbRes.json();
  return data?.archived_snapshots?.closest?.url || null;
}

async function main() {
  const targetUrl = await resolveGroundingRedirect(urlArg);
  const parsed = new URL(targetUrl);

  // X / Twitter status via public oEmbed API (avoids login wall for tweet text)
  if ((parsed.hostname === "x.com" || parsed.hostname === "twitter.com") && /\/status\/\d+/.test(parsed.pathname)) {
    const oembedUrl = `https://publish.twitter.com/oembed?url=${encodeURIComponent(targetUrl)}`;
    const res = await fetch(oembedUrl, { headers });
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${oembedUrl}`);
    const data = await res.json();
    console.log(`AUTHOR: ${data.author_name || ""}\nURL: ${targetUrl}\n\n${stripHtml(data.html || "")}`);
    return;
  }

  const wikiMatch = parsed.hostname.match(/^([a-z-]+)\.wikipedia\.org$/);
  if (wikiMatch && parsed.pathname.startsWith("/wiki/")) {
    const lang = wikiMatch[1];
    const title = decodeURIComponent(parsed.pathname.slice("/wiki/".length));
    const apiUrl = `https://${lang}.wikipedia.org/w/api.php?action=parse&page=${encodeURIComponent(title)}&prop=text&format=json&redirects=1`;
    const res = await fetch(apiUrl, { headers });
    if (!res.ok) throw new Error(`HTTP ${res.status} from ${apiUrl}`);
    const json = await res.json();
    if (json.error) throw new Error(`Wikipedia API error: ${json.error.info}`);
    const pageTitle = json.parse?.title || title;
    const html = json.parse?.text?.["*"] || "";
    const text = stripHtml(html).slice(0, maxChars);
    console.log(`TITLE: ${pageTitle}\nURL: ${targetUrl}\n\n${text}`);
    return;
  }

  let fetchUrl = targetUrl;
  if (flags.has("--wayback")) {
    const snap = await fetchWaybackUrl(targetUrl);
    if (!snap) throw new Error(`No Wayback Machine snapshot found for ${targetUrl}`);
    fetchUrl = snap;
  }

  let res = await fetch(fetchUrl, { headers, redirect: "follow" });
  if (!res.ok && !flags.has("--wayback")) {
    const snap = await fetchWaybackUrl(targetUrl);
    if (snap) {
      res = await fetch(snap, { headers, redirect: "follow" });
    }
  }
  if (!res.ok) throw new Error(`HTTP ${res.status} from ${fetchUrl}`);
  const html = await res.text();
  const titleMatch = html.match(/<title[^>]*>([\s\S]*?)<\/title>/i);
  const title = titleMatch ? stripHtml(titleMatch[1]) : "(no title)";
  const text = stripHtml(html).slice(0, maxChars);
  console.log(`TITLE: ${title}\nURL: ${res.url}\n\n${text}`);
}

main().catch((err) => {
  console.error(err.message);
  process.exit(1);
});
