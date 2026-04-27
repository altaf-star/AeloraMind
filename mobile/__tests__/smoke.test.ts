import { theme, moodPalette } from "../src/theme/colors";

describe("theme", () => {
  it("exposes a primary brand color", () => {
    expect(theme.primary).toMatch(/^#[0-9A-Fa-f]{6}$/);
  });

  it("has 5 mood swatches in increasing order", () => {
    expect(moodPalette).toHaveLength(5);
    expect(moodPalette.map((m) => m.score)).toEqual([1, 2, 3, 4, 5]);
  });
});
