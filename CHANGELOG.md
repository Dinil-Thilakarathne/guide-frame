# Changelog

All notable changes to GuideFrame are documented in this file.

The format follows [Keep a Changelog](https://keepachangelog.com/en/1.1.0/), and the project uses
[Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [Unreleased]

## [0.4.0] - 2026-12-24

### Added

- Open-source contribution, security, community, CI, and AI-agent guidance.
- Root formatting and linting standards.
- Collapse the built-in toolbar to a single button, remembered between visits.

## [0.3.0] - 2026-11-06

### Added

- Minimal built-in toolbar for grid, rulers, guides, geometry inspection, and annotations.
- Annotation handoffs with unique DOM selectors and best-effort React component ancestry.
- Review notes can be removed individually or cleared together with inline confirmation.
- Optional element context and source metadata for framework adapters and development transforms.

### Changed

- Element labels no longer rely on utility classes such as `flex` or `mx-auto` as the only target identity.
- The React adapter resolves component names from development Fiber metadata and accepts custom element context and source metadata.

## [0.2.0-beta.5] - Unreleased

### Added

- Option/Alt-drag guide duplication.
- Shift-drag marquee selection and Shift-click additive selection.
- Batch deletion and a compact Clear menu for selected, horizontal, vertical, or all guides.
- Shift+Z guide-history undo.
- Keyboard nudging for selected guides with grouped undo behavior.
- Full-screen Vite interaction test surface.

### Changed

- Command/Ctrl-drag now temporarily bypasses snapping.
- Guide selection supports multiple unlocked guides while preserving locked-guide protection.

[Unreleased]: https://github.com/Dinil-Thilakarathne/guide-frame/compare/v0.2.0-beta.4...HEAD
[0.2.0-beta.5]: https://github.com/Dinil-Thilakarathne/guide-frame/compare/v0.2.0-beta.4...v0.2.0-beta.5

