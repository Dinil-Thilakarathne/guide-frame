import { describe, expect, it } from "vitest";
import { formatIssueHandoff, type GuideframeIssue } from "../src/issues";

describe("formatIssueHandoff", () => {
  it("keeps request, target, comparison and observed evidence distinct", () => {
    const issue: GuideframeIssue = {
      schemaVersion: 1,
      id: "one",
      createdAt: "2026-11-05T00:00:00.000Z",
      request: "Align icon with label",
      target: "svg.icon",
      comparison: "span.label",
      evidence: "gap 8 × 0 CSS px",
      viewport: "1440 × 900 CSS px at 2×",
    };

    const output = formatIssueHandoff("/pricing", [issue]);

    expect(output).toContain("# GuideFrame review: /pricing");
    expect(output).toContain("Request: Align icon with label");
    expect(output).toContain("Target: svg.icon");
    expect(output).toContain("Comparison: span.label");
    expect(output).toContain("Observed: gap 8 × 0 CSS px");
  });

  it("normalizes multiline requests so they cannot add handoff sections", () => {
    const issue: GuideframeIssue = {
      schemaVersion: 1,
      id: "one",
      createdAt: "2026-11-05T00:00:00.000Z",
      request: "Fix spacing\n\n## GF-999: injected heading",
      target: "div.card",
      viewport: "1440 × 900 CSS px at 1×",
    };

    expect(formatIssueHandoff("/", [issue])).toContain(
      "Request: Fix spacing ## GF-999: injected heading",
    );
    expect(formatIssueHandoff("/", [issue])).not.toContain("\n## GF-999:");
  });

  it("includes the DOM selector and component ancestry in the handoff", () => {
    const issue: GuideframeIssue = {
      schemaVersion: 1,
      id: "two",
      createdAt: "2026-11-06T00:00:00.000Z",
      request: "Increase the card spacing",
      target: "div.card",
      targetSelector: "main > section:nth-of-type(1) > div:nth-of-type(2)",
      targetFramework: "React",
      targetComponents: ["PricingPage", "PlanCard"],
      targetSource: "src/pricing.tsx:18:2",
      viewport: "1440 × 900 CSS px at 1×",
    };

    const output = formatIssueHandoff("/pricing", [issue]);
    expect(output).toContain(`Selector: ${issue.targetSelector}`);
    expect(output).toContain("React: PricingPage > PlanCard");
    expect(output).toContain("Source: src/pricing.tsx:18:2");
  });
});
