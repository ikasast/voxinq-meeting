"use client";

import { useEffect, useState } from "react";
import { useT } from "@/app/locale-provider";
import { useBackGuard } from "@/app/use-back-guard";

// What Stop in the recording dock asks: how to end the meeting.
//
// Most meetings end with the transcript and nothing else. Minutes come later, once the speakers
// have been checked, from the meeting page or from the list in bulk; writing them straight from
// a meeting that has just ended gave minutes that were worse than the transcript. So ending with
// the transcript is the one large button, speaker separation is a quieter way on, and discarding
// a meeting started by mistake is last and asks again.
//
// A sheet from the bottom on a phone, where the thumb already is from pressing Stop; a card in
// the middle on a wide screen.

export function StopSheet({
  title,
  busy,
  canDiarize,
  onCancel,
  onEnd,
  onDiarize,
  onDiscard,
}: {
  title: string;
  busy: boolean;
  /** Undefined: speaker separation is switched off, so the way is not offered at all. */
  canDiarize: boolean | undefined;
  onCancel: () => void;
  onEnd: (protect: boolean) => void;
  onDiarize: () => void;
  onDiscard: () => void;
}) {
  const t = useT();
  const [protect, setProtect] = useState(false);

  // Back cancels, like Escape: without it, Back went past the sheet to the recording.
  useBackGuard(true, onCancel);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center sm:p-4"
      onClick={onCancel}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="stop-sheet-title"
        className="card w-full rounded-b-none p-5 sm:max-w-sm sm:rounded-b-xl"
        style={{ paddingBottom: "max(1.25rem, env(safe-area-inset-bottom))" }}
        onClick={(e) => e.stopPropagation()}
      >
        <h2 id="stop-sheet-title" className="text-base font-semibold text-[var(--text-strong)]">
          {t("End the meeting")}
        </h2>
        <p className="mt-0.5 truncate text-sm text-[var(--text-secondary)]">{title}</p>

        <label className="mt-4 flex items-start gap-2 text-sm text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={protect}
            onChange={(e) => setProtect(e.target.checked)}
            className="mt-0.5 accent-[var(--accent)]"
          />
          {t("Protect the recording (otherwise auto-deleted after 7 days; used for diarization / re-transcription)")}
        </label>

        <button
          type="button"
          autoFocus
          disabled={busy}
          onClick={() => onEnd(protect)}
          className="btn-ink mt-4 w-full justify-center !py-2.5"
        >
          {busy ? t("Ending…") : t("End and keep the transcript")}
        </button>

        <div className="mt-2 flex flex-col">
          {canDiarize !== undefined ? (
            <button
              type="button"
              disabled={busy || !canDiarize}
              onClick={onDiarize}
              title={t("End the meeting and assign speakers automatically; generate minutes after reviewing them")}
              className="flex items-center justify-between rounded-md px-2 py-2.5 text-left text-sm text-[var(--foreground)] hover:bg-[var(--hover-surface)] disabled:opacity-50"
            >
              {t("End and diarize")}
              <span aria-hidden className="text-[var(--text-muted)]">
                ›
              </span>
            </button>
          ) : null}
          <button
            type="button"
            disabled={busy}
            onClick={onDiscard}
            title={t("For a meeting started by mistake: moves it to the trash instead of keeping it")}
            className="rounded-md px-2 py-2.5 text-left text-sm text-[var(--error)] hover:bg-[var(--hover-surface)] disabled:opacity-50"
          >
            {t("End without saving")}
          </button>
        </div>

        <p className="mt-2 text-xs text-[var(--text-muted)]">
          {t("While the recording is kept, Resume recording on the meeting page records more of it.")}
        </p>

        <button type="button" onClick={onCancel} className="btn-soft mt-4 w-full justify-center">
          {t("Cancel")}
        </button>
      </div>
    </div>
  );
}
