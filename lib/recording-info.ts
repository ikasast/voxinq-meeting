// Asking whether a meeting has a recording, from the meeting's page.

/**
 * Waits before asking again when there was no answer. Right after a long meeting the service
 * holds its answer until the last session is in the file, up to a minute, and the route gives up
 * on it after six seconds: asked once, the page went without until it was reloaded.
 */
export const ASK_AGAIN_MS = [2_000, 5_000, 10_000, 20_000, 30_000];

/** What the service says about the recording, or null when it never answered or `signal` ended it. */
export async function fetchRecordingInfo<T extends { exists: boolean }>(
  meetingId: string,
  signal: AbortSignal,
): Promise<T | null> {
  for (let i = 0; !signal.aborted; i++) {
    const res = await fetch(`/api/meetings/${meetingId}/recording`, {
      signal: AbortSignal.timeout(8000),
      cache: "no-store",
    }).catch(() => null);
    if (signal.aborted) return null;
    if (res?.ok) return (await res.json().catch(() => null)) as T | null;
    // A refusal (not this reader's meeting) stays one; only silence is worth asking again.
    if ((res && res.status < 500) || i >= ASK_AGAIN_MS.length) return null;
    await new Promise((resolve) => setTimeout(resolve, ASK_AGAIN_MS[i]));
  }
  return null;
}
