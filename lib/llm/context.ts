// How much a single pass can hold, per provider.
//
// Its own module, importing nothing, because both the provider implementations and the code
// that decides whether to condense a transcript need these numbers -- and putting them beside
// `providerFor` made ollama.ts import provider.ts while provider.ts imported ollama.ts. That
// cycle happens to work today only because nothing reads across it at module load.

import type { LlmProviderName } from "./types";

/**
 * Usable context window in tokens: what one pass can hold before a transcript has to be
 * condensed first (map-reduce).
 *
 * Defined once. It used to be declared identically in two files and hardcoded a third time as
 * the `num_ctx` Ollama is actually sent, so raising one silently left the others disagreeing --
 * and the threshold for condensing no longer matched what the model could hold.
 *
 * The Ollama figure is a **VRAM** budget, not a model limit: qwen3:8b accepts 40k, but asking
 * for more than the card can hold makes Ollama spill to the CPU, where generation goes from
 * minutes to tens of minutes. 24576 is what fits beside a 7B model on 8 GB.
 */
export const CONTEXT_BUDGET: Record<LlmProviderName, number> = {
  ollama: 24576,
  anthropic: 180000,
  openai: 120000,
};

/**
 * The Ollama budget in force, honouring `ollamaNumCtx` from settings when it is set.
 *
 * A setting rather than detection. There is no reliable way to read the *usable* VRAM across
 * NVIDIA, AMD, Apple silicon and CPU-only hosts, and being wrong is silent and slow — a model
 * that spilled to the CPU still answers, just many times later. Someone with a bigger card
 * knows what they have.
 */
export function ollamaContextBudget(override?: number): number {
  return typeof override === "number" && override >= 2048 ? override : CONTEXT_BUDGET.ollama;
}

// Kana, kanji, hangul and full-width forms: about one token per 1.8 characters.
const WIDE =
  /[\u1100-\u11ff\u2e80-\u9fff\uac00-\ud7af\uf900-\ufaff\ufe30-\ufe4f\uff00-\uffef\u{20000}-\u{3134f}]/u;

/**
 * Rough token count, by script.
 *
 * Japanese runs at about 1.8 characters a token; English and other Latin-script text at about
 * 4. Counting everything at 1.8 read an English transcript as twice its size, so an hour-long
 * talk in English was split and condensed before the minutes saw it, losing detail that would
 * have fitted. Latin is counted at 3.5 rather than 4: an estimate that runs short decides that
 * a transcript fits when it does not, and the end is cut off instead of condensed.
 */
export function estTokens(s: string): number {
  let wide = 0;
  let narrow = 0;
  for (const ch of s) {
    if (WIDE.test(ch)) wide++;
    else narrow++;
  }
  return Math.ceil(wide / 1.8 + narrow / 3.5);
}
