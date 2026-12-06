import { describe, expect, it } from "vitest";
import { condensePrompt, isLatinScript, sanitizeSummary, splitForCondense } from "../lib/llm";
import { estTokens } from "../lib/llm/context";

describe("splitForCondense", () => {
  const line = (i: number) => `Speaker ${i % 3}: utterance number ${i} with some padding text`;

  it("returns a single chunk when the transcript fits", () => {
    const conversation = [line(1), line(2), line(3)].join("\n");
    expect(splitForCondense(conversation, 8192)).toEqual([conversation]);
  });

  it("preserves every line, in order, across chunks (no data loss)", () => {
    const lines = Array.from({ length: 2000 }, (_, i) => line(i));
    const chunks = splitForCondense(lines.join("\n"), 3000);
    expect(chunks.length).toBeGreaterThan(1);
    expect(chunks.join("\n").split("\n")).toEqual(lines);
  });

  it("keeps chunks within the budget (except unsplittable single lines)", () => {
    const lines = Array.from({ length: 500 }, (_, i) => line(i));
    const avail = 3000;
    const chunks = splitForCondense(lines.join("\n"), avail);
    const budget = Math.max(1024, avail - 2200);
    for (const c of chunks) {
      // Each chunk stays under budget plus one line of slack.
      expect(estTokens(c)).toBeLessThanOrEqual(budget + estTokens(line(0)) + 1);
    }
  });
});

describe("condensePrompt", () => {
  const english = "So the model picks the phase arrivals and we compare them with the catalogue.";
  const japanese = "予算の執行率は六割にとどまる見込みです。";

  it("tells which transcripts are in a Latin-script language", () => {
    expect(isLatinScript(english)).toBe(true);
    expect(isLatinScript(japanese)).toBe(false);
    // Japanese with a few English words in it is still Japanese.
    expect(isLatinScript("PhaseNet の精度を Transformer と比較した。")).toBe(false);
  });

  it("takes notes on English in English, with the prompt itself in English", () => {
    // Asking in Japanese to keep the original language got Japanese notes from a small model.
    const p = condensePrompt(english, 1, 2);
    expect(p).toContain("Do not translate");
    expect(p).not.toMatch(/\p{Script=Hiragana}|\p{Script=Katakana}/u);
  });

  it("takes notes on Japanese without translating them", () => {
    expect(condensePrompt(japanese, 1, 2)).toContain("翻訳しない");
  });

  it("keeps what a talk is made of, not only a meeting's decisions", () => {
    for (const p of [condensePrompt(english, 1, 2), condensePrompt(japanese, 1, 2)]) {
      expect(p).toMatch(/reasons or evidence|理由・根拠/);
      expect(p).toMatch(/question with its answer|質問とその答え/);
    }
  });

  it("shows the format the notes are for, when there is one", () => {
    const format = ["# 講演者", "# 報告本文", "# 質疑"].join("\n");
    expect(condensePrompt(japanese, 1, 2, format)).toContain(format);
    expect(condensePrompt(english, 1, 2, format)).toContain(format);
    expect(condensePrompt(japanese, 1, 2)).not.toContain("見出し構成");
  });
});

describe("sanitizeSummary", () => {
  it("strips a full <think> block", () => {
    expect(sanitizeSummary("<think>reasoning here</think>\n## 会議概要\n- done")).toBe(
      "## 会議概要\n- done",
    );
  });

  it("keeps only the text after a dangling </think>", () => {
    expect(sanitizeSummary("leaked reasoning</think>## 会議概要")).toBe("## 会議概要");
  });

  it("unwraps a fenced markdown body", () => {
    expect(sanitizeSummary("```markdown\n## 会議概要\n- a\n```")).toBe("## 会議概要\n- a");
  });

  it("removes stray fences at the edges", () => {
    expect(sanitizeSummary("```\n## 会議概要")).toBe("## 会議概要");
  });

  it("leaves clean output untouched", () => {
    const clean = "## 会議概要\n- decided X";
    expect(sanitizeSummary(clean)).toBe(clean);
  });
});
