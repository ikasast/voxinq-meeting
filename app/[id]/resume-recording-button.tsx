"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { useT } from "@/app/locale-provider";
import { fetchRecordingInfo } from "@/lib/recording-info";

// "Resume recording" for an ended meeting — shown only when the recording (WAV) is still kept.
// Resuming appends a new session to the existing recording (STT appends the WAV and offsets
// the new utterance times; new lines are added after the existing transcript). Without a kept
// recording there would be no audio to re-transcribe the whole meeting from, so we don't offer
// it (the recording auto-deletes after the retention period unless protected).
export function ResumeRecordingButton({ meetingId }: { meetingId: string }) {
  const [exists, setExists] = useState(false);
  const t = useT();

  useEffect(() => {
    const gone = new AbortController();
    // No answer (STT unreachable, e.g. external access) — just don't offer resume.
    void fetchRecordingInfo(meetingId, gone.signal).then((d) => {
      if (!gone.signal.aborted && d?.exists) setExists(true);
    });
    return () => gone.abort();
  }, [meetingId]);

  if (!exists) return null;
  return (
    <Link
      href={`/${meetingId}?autostart=1&resume=1`}
      // Ending comes back here by replacing the recording screen; one entry, not two.
      replace
      className="btn-ink !px-4 !py-1.5"
      title={t("Continue recording — appends to the existing recording and transcript")}
    >
      {t("Resume recording")}
    </Link>
  );
}
