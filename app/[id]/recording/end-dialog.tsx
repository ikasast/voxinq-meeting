"use client";

import { PeopleIcon } from "../../icons";
import { useEffect, useState } from "react";
import { useT } from "@/app/locale-provider";
import { useBackGuard } from "@/app/use-back-guard";

// Ending a meeting with speaker separation asks how many people spoke first, which is what
// decides whether two voices are kept apart or merged. Reached from the stop sheet
// (stop-sheet.tsx). Ending with minutes used to be asked here too; minutes are now written from
// the meeting page once the speakers have been checked.

export type EndChoice = {
  protect: boolean;
  /** Undefined: worked out from the participants, as the meeting page does. */
  speakers?: number;
};

const MAX_SPEAKERS = 10;

export function EndDialog({
  title,
  onCancel,
  onConfirm,
}: {
  title: string;
  onCancel: () => void;
  onConfirm: (choice: EndChoice) => void;
}) {
  const t = useT();
  const [protect, setProtect] = useState(false);
  const [speakers, setSpeakers] = useState("");

  // Back cancels, like Escape — without it, Back went past the dialog to the recording.
  useBackGuard(true, onCancel);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") onCancel();
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [onCancel]);

  const confirm = () =>
    onConfirm({
      protect,
      ...(speakers ? { speakers: Number(speakers) } : {}),
    });

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 p-4" onClick={onCancel}>
      <div
        role="dialog"
        aria-modal="true"
        className="card max-h-[90vh] w-full max-w-md overflow-y-auto p-5"
        onClick={(e) => e.stopPropagation()}
      >
        <h2 className="section-title text-base font-semibold text-[var(--text-strong)]">{title}</h2>
        <p className="mt-2 text-sm text-[var(--text-secondary)]">
          {t(
            "End the meeting and start speaker diarization. Speakers are assigned automatically on the meeting page (enrolled voices get their names); generate minutes afterwards.",
          )}
        </p>

        <div className="mt-4">
          <label htmlFor="end-speakers" className="label">
            {t("Number of speakers")}
          </label>
          <select
            id="end-speakers"
            value={speakers}
            onChange={(e) => setSpeakers(e.target.value)}
            className="input mt-1"
          >
            <option value="">{t("Automatic (from the participants)")}</option>
            {Array.from({ length: MAX_SPEAKERS }, (_, i) => i + 1).map((n) => (
              <option key={n} value={String(n)}>
                {t(n === 1 ? "1 person" : "{n} people", { n })}
              </option>
            ))}
          </select>
        </div>

        <label className="mt-4 flex items-start gap-2 text-sm text-[var(--text-secondary)]">
          <input
            type="checkbox"
            checked={protect}
            onChange={(e) => setProtect(e.target.checked)}
            className="mt-0.5 accent-[var(--accent)]"
          />
          {t("Protect the recording (otherwise auto-deleted after 7 days; used for diarization / re-transcription)")}
        </label>

        <div className="mt-5 flex justify-end gap-2">
          <button type="button" className="btn-soft" onClick={onCancel}>
            {t("Cancel")}
          </button>
          <button type="button" autoFocus onClick={confirm} className="btn-ink">
            <PeopleIcon />
            {t("Diarize")}
          </button>
        </div>
      </div>
    </div>
  );
}
