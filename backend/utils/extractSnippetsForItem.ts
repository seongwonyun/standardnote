// backend/utils/extractSnippetsForItem.ts
export function extractSnippetsForItem(
  text: string,
  keywords: string[],
  window = 400,
) {
  const raw = text || "";
  const snippets: string[] = [];

  for (const k of keywords) {
    if (!k) continue;

    const idx = raw.indexOf(k);
    if (idx === -1) continue;

    const start = Math.max(0, idx - window);
    const end = Math.min(raw.length, idx + k.length + window);
    const snippet = raw.slice(start, end).trim();

    if (snippet && !snippets.includes(snippet)) {
      snippets.push(snippet);
    }

    if (snippets.length >= 3) break; // 과도한 입력 방지
  }

  return snippets;
}
