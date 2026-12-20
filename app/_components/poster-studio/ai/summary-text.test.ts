import { describe, expect, it } from "vitest";
import { MAX_SUMMARY_CHARS, normalizeSummary } from "./summary-text";

describe("normalizeSummary", () => {
  it("removes reasoning blocks, including unterminated ones", () => {
    expect(
      normalizeSummary("<think>\nPlanlegger.\n</think>\n\nEn kveld full av aha.")
    ).toBe("En kveld full av aha.");
    expect(() => normalizeSummary("<think>Tenker fortsatt")).toThrow();
  });

  it("removes common model formatting and normalizes whitespace", () => {
    expect(
      normalizeSummary(
        '```text\n"Oppsummering: Et presist   sammendrag.  "\n```',
      ),
    ).toBe("Et presist sammendrag.");
  });

  it("uses the last complete sentence within the character limit", () => {
    const result = normalizeSummary(
      `En komplett setning. ${"påfølgende ord ".repeat(40)}`,
    );

    expect(result).toBe("En komplett setning.");
    expect(result.length).toBeLessThanOrEqual(MAX_SUMMARY_CHARS);
  });

  it("falls back to a word boundary when there is no complete sentence", () => {
    const result = normalizeSummary("innhold ".repeat(70));

    expect(result.length).toBeLessThanOrEqual(MAX_SUMMARY_CHARS);
    expect(result.endsWith("innhold")).toBe(true);
  });

  it("rejects empty and non-text responses", () => {
    expect(() => normalizeSummary("   ")).toThrow(/tom oppsummering/i);
    expect(() => normalizeSummary(null)).toThrow(/tekstlig oppsummering/i);
  });
});
