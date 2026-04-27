import { detectCrisisKeyword } from "../src/utils/crisisKeywords";

describe("detectCrisisKeyword", () => {
  it("matches obvious crisis phrases case-insensitively", () => {
    expect(detectCrisisKeyword("I want to die today").matched).toBe(true);
    expect(detectCrisisKeyword("KILL MYSELF").matched).toBe(true);
    expect(detectCrisisKeyword("Feeling hopeless").matched).toBe(true);
  });

  it("does not flag everyday language", () => {
    expect(detectCrisisKeyword("I had a tough day at work").matched).toBe(false);
    expect(detectCrisisKeyword("That movie was killer").matched).toBe(false);
  });

  it("returns the matched term", () => {
    const r = detectCrisisKeyword("I just want to kill myself");
    expect(r.matched).toBe(true);
    expect(r.term).toBe("kill myself");
  });
});
