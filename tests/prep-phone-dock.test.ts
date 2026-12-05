import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";

// On a phone, the questions are a tab of their own and come after the transcript's column. The
// room for the recording dock was only at the foot of that column, so on the questions tab it sat
// above them, and the dock covered the answered questions and the summary at the bottom with no
// way to scroll them out from under it.

const body = readFileSync(join(__dirname, "..", "app/[id]/meeting-body.tsx"), "utf8");

describe("the questions on a phone while recording", () => {
  it("keep room of their own below them for the dock", () => {
    expect(body).toContain('${dockRoom ? "max-lg:pb-28" : ""}');
  });

  it("are not pushed down by the transcript's room for it", () => {
    expect(body).toContain('className={`h-28 ${side && tab === "prep" ? "max-lg:hidden" : ""}`}');
  });

  it("leave no room for a dock that an outside reader does not have", () => {
    expect(body).toContain("const dockRoom = !prepStart.ended && !prepStart.readOnly;");
  });
});
