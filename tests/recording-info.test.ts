import { readFileSync } from "node:fs";
import { join } from "node:path";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { ASK_AGAIN_MS, fetchRecordingInfo } from "@/lib/recording-info";

const answer = (status: number, body: unknown = {}) => new Response(JSON.stringify(body), { status });

describe("asking whether a meeting has a recording", () => {
  const ask = vi.fn<() => Promise<Response>>();
  beforeEach(() => {
    vi.useFakeTimers();
    ask.mockReset();
    vi.stubGlobal("fetch", ask);
  });
  afterEach(() => {
    vi.useRealTimers();
    vi.unstubAllGlobals();
  });

  it("asks again while the service is still saving the recording", async () => {
    ask.mockResolvedValueOnce(answer(502)).mockRejectedValueOnce(new Error("timeout"));
    ask.mockResolvedValueOnce(answer(200, { exists: true, durationSec: 60 }));
    const got = fetchRecordingInfo("m", new AbortController().signal);
    await vi.runAllTimersAsync();
    expect(await got).toEqual({ exists: true, durationSec: 60 });
    expect(ask).toHaveBeenCalledTimes(3);
  });

  it("keeps asking for longer than the minute the service may hold its answer", () => {
    expect(ASK_AGAIN_MS.reduce((a, b) => a + b, 0)).toBeGreaterThan(60_000);
  });

  it("takes an answer of no recording, and a refusal, as answers", async () => {
    ask.mockResolvedValueOnce(answer(200, { exists: false }));
    expect(await fetchRecordingInfo("m", new AbortController().signal)).toEqual({ exists: false });
    ask.mockResolvedValueOnce(answer(404));
    expect(await fetchRecordingInfo("m", new AbortController().signal)).toBeNull();
    expect(ask).toHaveBeenCalledTimes(2);
  });

  it("gives up in the end, and at once when the page is left", async () => {
    ask.mockImplementation(async () => answer(502));
    const got = fetchRecordingInfo("m", new AbortController().signal);
    await vi.runAllTimersAsync();
    expect(await got).toBeNull();
    expect(ask).toHaveBeenCalledTimes(ASK_AGAIN_MS.length + 1);

    ask.mockClear();
    const left = new AbortController();
    const dropped = fetchRecordingInfo("m", left.signal);
    left.abort();
    await vi.runAllTimersAsync();
    expect(await dropped).toBeNull();
    expect(ask).toHaveBeenCalledTimes(1);
  });
});

describe("the transcript of a meeting that ends on this page", () => {
  const list = readFileSync(join(__dirname, "..", "app/[id]/transcript-list.tsx"), "utf8");

  it("asks about the recording again at the end, not only when the page opened", () => {
    const asked = list.slice(list.indexOf("void fetchRecordingInfo<RecordingInfo>"));
    expect(asked.slice(0, 300)).toContain("}, [meetingId, endedAt]);");
  });

  it("follows the page when it is drawn with another end, without losing an answer it has", () => {
    expect(list).toContain("if (meetingEndedAt !== drawnEnd) {");
    expect(list).toContain("if (meetingEndedAt !== endedAt) {");
  });
});
