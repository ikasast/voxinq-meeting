import { describe, expect, it } from "vitest";
import {
  buildSummarySystemPrompt,
  DEFAULT_MINUTES_INSTRUCTIONS,
  DEFAULT_SUMMARY_FORMAT,
  usesBuiltInInstructions,
} from "../lib/minutes-prompt";

describe("buildSummarySystemPrompt", () => {
  it("uses the default format when none is given", () => {
    const p = buildSummarySystemPrompt(null, {});
    expect(p).toContain(DEFAULT_SUMMARY_FORMAT);
  });

  it("uses a custom format instead of the default", () => {
    const p = buildSummarySystemPrompt(null, { format: "## まとめ\n- 一言で" });
    expect(p).toContain("## まとめ");
    expect(p).not.toContain(DEFAULT_SUMMARY_FORMAT);
  });

  it("falls back to the default format for a whitespace-only custom format", () => {
    const p = buildSummarySystemPrompt(null, { format: "   " });
    expect(p).toContain(DEFAULT_SUMMARY_FORMAT);
  });

  it("pins the output language", () => {
    expect(buildSummarySystemPrompt(null, { language: "en" })).toContain("英語");
    expect(buildSummarySystemPrompt(null, {})).toContain("必ず日本語で");
  });

  it("includes the meeting description when provided", () => {
    const p = buildSummarySystemPrompt("四半期レビュー");
    expect(p).toContain("四半期レビュー");
  });

  it("forbids speaker prefixes for single-speaker logs", () => {
    const p = buildSummarySystemPrompt(null, { multiSpeaker: false });
    expect(p).toContain("話者名は一切書かない");
  });

  it("asks for the fullest minutes with the built-in instructions, as the old Detailed level did", () => {
    const p = buildSummarySystemPrompt(null, {});
    expect(p).toContain("## 詳しさ");
    expect(p).toContain("取りこぼさず");
  });

  it("keeps the fullest minutes for an unedited copy of the built-in instructions", () => {
    // New templates start with a copy, and the meeting template most people have is one.
    const copy = DEFAULT_MINUTES_INSTRUCTIONS.replace(/\n/g, "\r\n  ") + "\n";
    expect(buildSummarySystemPrompt(null, { instructions: copy })).toContain("## 詳しさ");
  });

  it("leaves how detailed to a template that writes its own instructions", () => {
    // A lecture report asks for a few paragraphs; "many bullets, topic by topic" beside that
    // pulled a small model back to fragments.
    const p = buildSummarySystemPrompt(null, { instructions: "- 段落の文章で700字程度にまとめる。" });
    expect(p).not.toContain("## 詳しさ");
    expect(p).not.toContain("箇条書きで丁寧に");
  });

  it("does not call every recording a meeting", () => {
    expect(buildSummarySystemPrompt(null, {})).toContain("会議や講演の記録をまとめる担当者");
  });
});

describe("usesBuiltInInstructions", () => {
  it("is true for none and for an unedited copy, false for anything else", () => {
    expect(usesBuiltInInstructions(undefined)).toBe(true);
    expect(usesBuiltInInstructions("  ")).toBe(true);
    expect(usesBuiltInInstructions(DEFAULT_MINUTES_INSTRUCTIONS)).toBe(true);
    expect(usesBuiltInInstructions(DEFAULT_MINUTES_INSTRUCTIONS + "\n- 敬体で書く。")).toBe(false);
  });
});

describe("a template's writing instructions", () => {
  it("replace the built-in ones when given", () => {
    const p = buildSummarySystemPrompt(null, { instructions: "- 敬体で書く。" });
    expect(p).toContain("- 敬体で書く。");
    expect(p).not.toContain(DEFAULT_MINUTES_INSTRUCTIONS);
  });

  it("fall back to the built-in ones when empty", () => {
    expect(buildSummarySystemPrompt(null, { instructions: "  " })).toContain(DEFAULT_MINUTES_INSTRUCTIONS);
    expect(buildSummarySystemPrompt(null, {})).toContain(DEFAULT_MINUTES_INSTRUCTIONS);
  });

  it("cannot remove the rules that keep minutes honest and readable", () => {
    // Whatever a template says, these stay: they are outside the part it replaces.
    const p = buildSummarySystemPrompt(null, { instructions: "- 自由に書く。" });
    expect(p).toContain("議事録の情報源は発言ログだけ");
    expect(p).toContain("読み取れない推測や補足を書き足さない");
    expect(p).toContain("必ず日本語で");
    expect(p).toContain("出力の1行目から議事録本体");
    expect(p).toContain("コードフェンスで囲まない");
  });
});
