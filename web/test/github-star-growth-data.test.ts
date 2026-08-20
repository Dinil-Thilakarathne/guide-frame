import { describe, expect, it } from "vitest";
import { buildStarGrowthSeries } from "../lib/github-star-growth-data";

describe("buildStarGrowthSeries", () => {
  it("builds a cumulative series and fills dates without new stars", () => {
    const result = buildStarGrowthSeries({
      days: 4,
      end: new Date("2026-08-03T15:00:00.000Z"),
      starredAt: [
        "2026-07-20T12:00:00.000Z",
        "2026-08-01T01:00:00.000Z",
        "2026-08-01T22:00:00.000Z",
        "2026-08-03T08:00:00.000Z",
      ],
    });

    expect(result).toEqual({
      data: [
        { date: "2026-07-31", value: 1 },
        { date: "2026-08-01", value: 3 },
        { date: "2026-08-02", value: 3 },
        { date: "2026-08-03", value: 4 },
      ],
      endDate: "2026-08-03",
      growth: 3,
      startDate: "2026-07-31",
    });
  });

  it("excludes future timestamps from the growth count", () => {
    const result = buildStarGrowthSeries({
      days: 1,
      end: new Date("2026-08-03T00:00:00.000Z"),
      starredAt: ["2026-08-03T10:00:00.000Z", "2026-08-04T10:00:00.000Z"],
    });

    expect(result.growth).toBe(1);
    expect(result.data).toEqual([{ date: "2026-08-03", value: 1 }]);
  });

  it("rejects invalid date ranges", () => {
    expect(() => buildStarGrowthSeries({ days: 0, starredAt: [] })).toThrow(
      "Star growth range must contain at least one day.",
    );
  });
});
