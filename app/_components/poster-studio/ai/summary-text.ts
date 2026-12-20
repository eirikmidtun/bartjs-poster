export const MAX_SUMMARY_CHARS = 380;

function stripDecorations(text: string): string {
  return text
    // Drop any reasoning block, including one cut off by the token limit.
    .replace(/<think>[\s\S]*?(?:<\/think>|$)/gi, "")
    .trim()
    .replace(/^```(?:text|markdown)?\s*/i, "")
    .replace(/\s*```$/i, "")
    .replace(/^["'“”`]+|["'“”`]+$/g, "")
    .replace(/^(?:oppsummering|sammendrag|summary)\s*:\s*/i, "")
    .replace(/^["'“”`]+|["'“”`]+$/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function trimToLimit(text: string): string {
  if (text.length <= MAX_SUMMARY_CHARS) return text;

  const withinLimit = text.slice(0, MAX_SUMMARY_CHARS).trimEnd();
  const sentenceEnds = [...withinLimit.matchAll(/[.!?](?=\s|$)/g)].map(
    (match) => (match.index ?? 0) + match[0].length,
  );
  const sentenceEnd = sentenceEnds.at(-1);

  if (sentenceEnd && sentenceEnd > 0) {
    return withinLimit.slice(0, sentenceEnd).trim();
  }

  const wordEnd = withinLimit.lastIndexOf(" ");
  return (wordEnd > 0 ? withinLimit.slice(0, wordEnd) : withinLimit).trim();
}

export function normalizeSummary(content: unknown): string {
  if (typeof content !== "string") {
    throw new Error("WebLLM returnerte ikke en tekstlig oppsummering.");
  }

  const summary = trimToLimit(stripDecorations(content));
  if (!summary) {
    throw new Error("WebLLM returnerte en tom oppsummering.");
  }

  return summary;
}
