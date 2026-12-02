import * as cheerio from "cheerio";

export function isValidHttpUrl(value: string): boolean {
  try {
    const parsed = new URL(value.trim());
    return parsed.protocol === "http:" || parsed.protocol === "https:";
  } catch {
    return false;
  }
}

export async function extractTextFromUrl(targetUrl: string): Promise<string> {
  if (!isValidHttpUrl(targetUrl)) {
    throw new Error("Please enter a valid HTTP or HTTPS URL.");
  }

  const response = await fetch(targetUrl.trim(), {
    headers: {
      "User-Agent":
        "Mozilla/5.0 (compatible; BrieflyBot/1.0; +https://briefly.app)",
      Accept: "text/html,application/xhtml+xml",
    },
    signal: AbortSignal.timeout(10000),
  });

  if (!response.ok) {
    throw new Error(
      `Unable to fetch page (HTTP ${response.status}). The site may block automated requests.`,
    );
  }

  const contentType = response.headers.get("content-type") || "";
  if (
    !contentType.includes("text/html") &&
    !contentType.includes("text/plain")
  ) {
    throw new Error("URL does not point to a readable web page.");
  }

  const html = await response.text();
  const $ = cheerio.load(html);

  // Strip non-content elements
  $(
    'script, style, noscript, iframe, nav, footer, header, aside, form, button, svg, [role="navigation"], [role="banner"], [role="contentinfo"]',
  ).remove();

  // Prefer semantic article/main containers before falling back to body
  const container =
    $("article").first().length > 0
      ? $("article").first()
      : $("main").first().length > 0
        ? $("main").first()
        : $("body");

  const title = $("title").text().trim();
  const rawText = container.text().replace(/\s+/g, " ").trim();

  if (!rawText || rawText.length < 100) {
    throw new Error(
      "Could not extract enough readable text from this URL. It may require JavaScript rendering or login.",
    );
  }

  // Cap text length to stay safely within LLM context windows
  const truncated = rawText.slice(0, 25000);
  return title ? `Title: ${title}\n\n${truncated}` : truncated;
}
