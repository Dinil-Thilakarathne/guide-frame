export type GuideframeIssue = {
  schemaVersion: 1;
  id: string;
  createdAt: string;
  request: string;
  target: string;
  targetSelector?: string;
  targetFramework?: string;
  targetComponents?: string[];
  targetSource?: string;
  comparison?: string;
  comparisonSelector?: string;
  comparisonFramework?: string;
  comparisonComponents?: string[];
  comparisonSource?: string;
  evidence?: string;
  viewport: string;
};

export function formatIssueHandoff(pathname: string, issues: GuideframeIssue[]) {
  const sections = issues.map((issue, index) => {
    const lines = [
      `## GF-${String(index + 1).padStart(3, "0")} · ${issue.id}`,
      `Request: ${issue.request.replace(/\s+/g, " ").trim()}`,
      `Target: ${issue.target}`,
    ];
    if (issue.targetSelector) lines.push(`Selector: ${issue.targetSelector}`);
    if (issue.targetComponents?.length) {
      lines.push(`${issue.targetFramework ?? "Components"}: ${issue.targetComponents.join(" > ")}`);
    }
    if (issue.targetSource) lines.push(`Source: ${issue.targetSource}`);
    if (issue.comparison) {
      lines.push(`Comparison: ${issue.comparison}`);
      if (issue.comparisonSelector) lines.push(`Comparison selector: ${issue.comparisonSelector}`);
      if (issue.comparisonComponents?.length) {
        lines.push(
          `Comparison ${issue.comparisonFramework ?? "Components"}: ${issue.comparisonComponents.join(" > ")}`,
        );
      }
      if (issue.comparisonSource) lines.push(`Comparison source: ${issue.comparisonSource}`);
    }
    if (issue.evidence) lines.push(`Observed: ${issue.evidence}`);
    lines.push(`Viewport: ${issue.viewport}`);
    return lines.join("\n");
  });

  return [
    `# GuideFrame review: ${pathname}`,
    "",
    ...sections.flatMap((section) => [section, ""]),
    "Verify each change in the running UI at the recorded viewport.",
  ].join("\n");
}
