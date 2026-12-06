// LLM provider abstraction. Entry point for minutes generation.
// Default is Ollama (on-prem). Swap to an external API with LLM_PROVIDER=anthropic|openai.

import {
  getLlmConfig,
  getSummaryFormat,
  getSummaryLanguage,
} from "../settings";
import { buildSummarySystemPrompt, DEFAULT_SUMMARY_FORMAT, type MeetingFacts } from "../minutes-prompt";
import { type SpeakerNames, nameOf } from "../speakers";
import { anthropicProvider } from "./anthropic";
import { ollamaProvider } from "./ollama";
import { openaiProvider } from "./openai";
import { CONTEXT_BUDGET, estTokens, ollamaContextBudget } from "./context";
import type { ChatProvider, ChatUsage, LlmConfig, LlmProviderName } from "./types";

// Budgets live in provider.ts; see the note there on why the Ollama one is a VRAM figure.

// Output token budget by verbosity level.
// Room for the fullest minutes (lib/minutes-prompt.ts asks for them): what "Detailed" had when
// the length could still be chosen.
const MINUTES_MAX_TOKENS = 8192;


/** One line of a transcript, as much of it as a prompt needs. */
export type PromptLine = {
  speakerType: string;
  text: string;
  createdAt: Date | string;
};

function providerFor(name: LlmProviderName): ChatProvider {
  switch (name) {
    case "anthropic":
      return anthropicProvider;
    case "openai":
      return openaiProvider;
    case "ollama":
    default:
      return ollamaProvider;
  }
}

/**
 * The transcript as a prompt sees it: "Speaker: text" lines, or bare lines where only one
 * speaker was ever distinguished — the same name on every line says nothing, and it leaks into
 * the minutes as clutter.
 *
 * Exported because the minutes are no longer the only thing written from a transcript — a
 * question can be asked of one too, and it has to read the same meeting the minutes did.
 */
export function conversationText(lines: PromptLine[], names: SpeakerNames = {}): string {
  const separated = new Set(lines.map((line) => line.speakerType)).size > 1;
  return lines
    .map((line) => (separated ? `${nameOf(line.speakerType, names)}: ${line.text}` : line.text))
    .join("\n");
}

// Append the shared business background (if set) as reference-only material at the END
// of the system prompt. It must NOT become minutes content: with the background at the
// top and framed as "premise", small models tend to summarize the background document
// instead of the actual transcript. Placing it last and framing it as a glossary, with a
// hard "do not include anything not in the transcript" guard, prevents that leak.
function withBackground(system: string, background: string): string {
  const bg = background.trim();
  if (!bg) return system;
  return `${system}

## 参考情報: 用語・組織・事業の背景知識（議事録の内容ではない）
以下は、発言ログに出てくる略語・固有名詞・組織名などを正しく解釈するためだけの参考資料です。
**議事録に書いてよいのは、下の発言ログで実際に話された事項だけ。** この参考情報に書かれていても、
発言ログで触れられていない事業名・組織・人物・数値・決定事項・TODO は議事録に一切含めないこと。
参考情報そのものを要約・列挙してはいけません。
"""
${bg}
"""`;
}

// The glossary, as the spelling to use. Reference only, like the background: a term that is
// listed but never came up in the meeting must not appear in its minutes.
function withGlossary(system: string, glossary: string): string {
  const terms = glossary.trim();
  if (!terms) return system;
  return `${system}

## 参考情報: 用語集（正しい表記）
以下は、この会議に出てきうる固有名詞・略語の正しい表記です。発言ログに音の近い語があれば、この表記で書いてください。
**ここにある語でも、発言ログに出てこないものは議事録に書かないこと。**
"""
${terms}
"""`;
}

// For meetings in a recurring series: append the previous meeting's minutes as
// reference-only context, framed the same way as the business background so small
// models do not copy it into the new minutes. Helps the model interpret follow-up
// topics ("the issue from last time", carried-over TODOs) correctly.
const PREV_MINUTES_MAX_CHARS = 6000;
function withPreviousMinutes(
  system: string,
  prev: { title: string; date: string; text: string } | undefined,
): string {
  if (!prev?.text.trim()) return system;
  let text = prev.text.trim();
  if (text.length > PREV_MINUTES_MAX_CHARS) {
    text = `${text.slice(0, PREV_MINUTES_MAX_CHARS)}\n…（以下略）`;
  }
  return `${system}

## 参考情報: 同じシリーズの前回の議事録（今回の議事録の内容ではない）
以下は前回（${prev.date}「${prev.title}」）の議事録です。「前回の続き」「先週の件」のような発言を
正しく解釈するためだけに使ってください。**今回の議事録に書いてよいのは、今回の発言ログで実際に
話された事項だけ。** 前回の議事録にしか無い決定事項・TODO・数値を今回の議事録に書き写さないこと。
"""
${text}
"""`;
}

// Clean up LLM output. Small models sometimes wrap everything in ``` against instructions,
// or add a preamble/postamble like "以下は〜です：", so strip those.
export function sanitizeSummary(text: string): string {
  let t = text.trim();
  // Strip reasoning blocks some models emit: full <think>...</think>, or a dangling
  // opener/closer (keep the text after a lone </think>, drop everything before it).
  t = t.replace(/<think>[\s\S]*?<\/think>/gi, "").trim();
  if (/<\/think>/i.test(t)) t = t.replace(/^[\s\S]*?<\/think>/i, "").trim();
  t = t.replace(/^<think>/i, "").trim();
  // If wrapped/containing ```markdown ... ```, treat the first fenced block as the body.
  const fenced = t.match(/```(?:markdown|md)?[ \t]*\r?\n([\s\S]*?)\r?\n```/i);
  if (fenced) {
    t = fenced[1].trim();
  } else {
    // Remove stray bare fence markers left at the start/end.
    t = t
      .replace(/^```(?:markdown|md)?[ \t]*\r?\n?/i, "")
      .replace(/\r?\n?```[ \t]*$/i, "")
      .trim();
  }
  return t;
}

/**
 * Whether a stretch of transcript is in a Latin-script language (English, mostly), by counting
 * letters. Its notes are then asked for in English, with the prompt itself in English: a small
 * model told in Japanese to "keep the transcript's language" writes Japanese anyway.
 */
export function isLatinScript(text: string): boolean {
  const latin = (text.match(/[A-Za-z\u00c0-\u024f]/g) ?? []).length;
  const wide = (text.match(/[\p{Script=Hiragana}\p{Script=Katakana}\p{Script=Han}\p{Script=Hangul}]/gu) ?? []).length;
  return latin > 4 * wide;
}

// Room for one chunk's notes. 1500 squeezed a quarter of an hour into a dozen lines, and what a
// lecture is made of -- why, how, what came out of it -- went first.
const NOTES_MAX_TOKENS = 2500;

/**
 * The note-taking prompt for one chunk (the "map" step).
 *
 * The notes stay in the transcript's language. Translating while condensing made two lossy
 * steps one, and an English talk came out as Japanese fragments before the minutes were even
 * written; the final pass translates once, from the notes, into the minutes' language.
 *
 * `aim` is the format the final pass will follow, so the notes keep what its headings need: a
 * lecture's argument and its questions, not only a meeting's decisions and to-dos.
 */
export function condensePrompt(text: string, part: number, total: number, aim?: string): string {
  const format = aim?.trim();
  if (isLatinScript(text)) {
    return [
      `You take notes for someone who will write up a long recording. Below is part ${part} of ${total} of its transcript, made by speech recognition. Take thorough notes on this part.`,
      "- Write the notes in the same language as the transcript. Do not translate.",
      "- Bullet points, in the order things were said, so the line of argument can be followed: claims and the reasons or evidence for them, methods and how things work, results, decisions, open issues and to-dos, and each question with its answer.",
      "- Keep a number only with what it measures and its unit. Leave out a number when that is unclear.",
      "- Keep names, technical terms and who is responsible for what. Fix words that are plainly speech-recognition errors from the context.",
      "- Do not over-summarize. No preamble and no headings, bullet points only. Nothing that is not in this part.",
      format
        ? `\nThe write-up will follow the structure below. Keep the material its headings need (take notes; do not write in this structure).\n"""\n${format}\n"""`
        : "",
    ]
      .filter(Boolean)
      .join("\n");
  }
  return [
    `あなたは記録作成の補助です。以下は、音声認識で書き起こした長い発言ログの一部（パート${part}/${total}）です。あとで全体から記録をまとめるため、この部分の内容を漏れなくメモにしてください。`,
    "- メモは発言ログと同じ言語で書く（翻訳しない）。",
    "- 話の流れが追えるよう、話された順に箇条書きにする。主張とその理由・根拠、説明された手法や仕組み、結果、決定事項・課題・TODO、質問とその答えを残す。",
    "- 数値は、何の値か（対象と単位）が分かる形で残す。それが分からない数値は書かない。",
    "- 固有名詞・専門用語・担当者は落とさない。明らかな音声認識の誤りは文脈から直してよい。",
    "- 要約しすぎない。前置き・見出しは不要、箇条書きのみ。この部分に無い事項は書かない。",
    format
      ? `\n最終的な記録は次の見出し構成で書かれます。各見出しに必要な材料が残るようにメモしてください（この構成で書くのではなく、材料を残す）。\n"""\n${format}\n"""`
      : "",
  ]
    .filter(Boolean)
    .join("\n");
}

// Condense a chunk of transcript into faithful bullet notes (the "map" step).
// Used only when the full transcript does not fit the model context.
async function condenseChunk(
  provider: ChatProvider,
  cfg: LlmConfig,
  text: string,
  part: number,
  total: number,
  aim: string | undefined,
  signal?: AbortSignal,
): Promise<string> {
  const notes = await provider.chat(
    { system: condensePrompt(text, part, total, aim), user: text, maxTokens: NOTES_MAX_TOKENS },
    cfg,
    signal,
  );
  return sanitizeSummary(notes);
}

// Map-reduce condensation so long meetings are never truncated: split the transcript into
// chunks that fit the context, note each, then (recursively) condense the combined notes
// until they fit. Returns text to feed the final minutes pass in place of the transcript.
// Split a transcript into line-aligned chunks that fit the per-chunk token budget.
// Pure and exported for tests: chunks must cover every line, in order, with no loss.
export function splitForCondense(conversation: string, avail: number): string[] {
  const lines = conversation.split("\n");
  // Room for the note prompt and the notes. This was avail - 1200 when notes were capped at 1500
  // tokens; the larger notes come out of the chunk, so a call asks for no more than it did.
  const chunkBudget = Math.max(1024, avail - 1200 - (NOTES_MAX_TOKENS - 1500));
  const chunks: string[] = [];
  let cur: string[] = [];
  let curTok = 0;
  for (const line of lines) {
    const t = estTokens(line) + 1;
    if (curTok + t > chunkBudget && cur.length) {
      chunks.push(cur.join("\n"));
      cur = [];
      curTok = 0;
    }
    cur.push(line);
    curTok += t;
  }
  if (cur.length) chunks.push(cur.join("\n"));
  return chunks;
}

export async function condenseTranscript(
  provider: ChatProvider,
  cfg: LlmConfig,
  conversation: string,
  avail: number,
  signal?: AbortSignal,
  /** The format the result is condensed for, when it is for minutes (see condensePrompt). */
  aim?: string,
): Promise<string> {
  const chunks = splitForCondense(conversation, avail);
  const notes: string[] = [];
  for (let i = 0; i < chunks.length; i++) {
    notes.push(
      `# パート${i + 1}\n${await condenseChunk(provider, cfg, chunks[i], i + 1, chunks.length, aim, signal)}`,
    );
  }
  const combined = notes.join("\n\n");
  // If even the combined notes overflow (very long meeting), condense once more.
  return estTokens(combined) > avail
    ? condenseTranscript(provider, cfg, combined, avail, signal, aim)
    : combined;
}

export async function writeMinutes(
  transcripts: PromptLine[],
  opts?: {
    description?: string | null;
    /** The series' shared background, read as standing context rather than as today's agenda. */
    seriesBackground?: string | null;
    speakerLabels?: SpeakerNames;
    // Per-generation overrides (e.g. from the "Regenerate with options" panel).
    // They apply to this run only and are NOT persisted to settings.
    provider?: string;
    // Minutes format override (e.g. the meeting's series format). Wins over the saved setting.
    format?: string;
    /** How to write, from the template. Absent uses the built-in instructions. */
    instructions?: string;
    // Previous meeting's minutes when this meeting belongs to a series (reference-only).
    previousMinutes?: { title: string; date: string; text: string };
    /** The meeting's name, time and participants, where the run chose to give them. */
    meeting?: MeetingFacts;
    /** Settings' business background (reference only), where chosen. */
    background?: string;
    /** The glossary, as spelling to follow (reference only), where chosen. */
    glossary?: string;
    // Filled in with what the calls cost, for the job's record. Condensing counts too.
    usage?: ChatUsage;
  },
  // Abort the whole generation (all LLM calls) — used to free the GPU for a recording.
  signal?: AbortSignal,
): Promise<string> {
  const multiSpeaker = new Set(transcripts.map((t) => t.speakerType)).size > 1;
  const conversation = conversationText(transcripts, opts?.speakerLabels ?? {});

  const [cfg, savedFormat, language] = await Promise.all([
    getLlmConfig(),
    getSummaryFormat(),
    getSummaryLanguage(),
  ]);
  // Format priority: per-run override (series format) > saved setting > built-in default.
  const format = opts?.format?.trim() || savedFormat;

  // Provider override for this run only. Each provider still uses the model configured for
  // it in settings (cfg from getLlmConfig is a fresh object, so mutating it is local).
  if (
    opts?.provider &&
    (["ollama", "anthropic", "openai"] as const).includes(opts.provider as LlmProviderName)
  ) {
    cfg.provider = opts.provider as LlmProviderName;
  }

  if (opts?.usage) cfg.usage = opts.usage;
  const provider = providerFor(cfg.provider);
  const maxTokens = MINUTES_MAX_TOKENS;

  // Use the user-specified format if any, otherwise the default, inside the prompt.
  const effectiveFormat = format?.trim() || DEFAULT_SUMMARY_FORMAT;
  // Each piece of context is here only because the run chose it (lib/minutes-context.ts).
  const system = withGlossary(
    withBackground(
      withPreviousMinutes(
        buildSummarySystemPrompt(opts?.description, {
          multiSpeaker,
          language,
          format,
          seriesBackground: opts?.seriesBackground,
          instructions: opts?.instructions,
          meeting: opts?.meeting,
        }),
        opts?.previousMinutes,
      ),
      opts?.background ?? "",
    ),
    opts?.glossary ?? "",
  );

  // If the transcript is too long for the model context, condense it first (map-reduce)
  // so the latter half of a long meeting is not silently dropped from the prompt.
  const budget =
    cfg.provider === "ollama"
      ? ollamaContextBudget(cfg.ollamaNumCtx)
      : (CONTEXT_BUDGET[cfg.provider] ?? CONTEXT_BUDGET.ollama);
  const reserve = estTokens(system) + maxTokens + 1024;
  const avail = Math.max(2048, budget - reserve);
  let source = conversation;
  let condensed = false;
  if (estTokens(conversation) > avail) {
    source = await condenseTranscript(provider, cfg, conversation, avail, signal, effectiveFormat);
    condensed = true;
  }

  // Use the format's first heading as a prefill so small models cannot rename headings
  // on their own (only effective on the supporting provider = ollama; others ignore it).
  const firstHeading = effectiveFormat
    .split(/\r?\n/)
    .map((l) => l.trim())
    .find((l) => l.startsWith("#"));
  const prefill = firstHeading ? `${firstHeading}\n` : undefined;

  // When condensed, the source is bullet notes extracted from the whole meeting rather than
  // the raw log, but the instruction is the same: base the minutes only on this material. The
  // notes are in the transcript's language (condensePrompt); the system prompt pins the output.
  const sourceLabel = condensed
    ? "以下は、長い発言ログ全体から抽出した要点メモ（全体をカバー。発言ログの言語のまま）です。"
    : "以下は、この会議で話されたことの書き起こし全文です。";
  const raw = await provider.chat(
    {
      system,
      user: `${sourceLabel}この内容だけを情報源として議事録を作成してください。\n\n${source}\n\n上の内容に実際に出てきた事項だけをもとに、議事録を Markdown で出力してください。ここに無い事業名・組織・人物・数値・決定事項・TODO（用語集や業務背景にしか無いもの）は書かないこと。`,
      maxTokens,
      prefill,
    },
    cfg,
    signal,
  );
  return sanitizeSummary(raw);
}
