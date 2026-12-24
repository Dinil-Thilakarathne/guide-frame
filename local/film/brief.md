# Film brief

**Status:** 4 motion and sound <!-- 1 brief | 2 scenes (needs approval) | 3 stills (needs approval) | 4 motion and sound | 5 master | done -->

- **One sentence:** Stop guessing at spacing: GuideFrame measures the page you are actually running. (proposed)
- **Audience and where it will be posted:** Design engineers and front-end developers; X and LinkedIn. (proposed)
- **Length and format:** 45s, 16:9 (proposed)
- **Features to show (max 3):** grid and snapping guides; measuring a gap; annotate and copy the handoff
- **Look:** Geist, off-white page, near-black toolbar and rulers, pink columns, blue guides, as in packages/core/src/styles.ts and web/app/globals.css

## Scenes

| # | Time | What happens | Cause of the next scene | Camera | Caption | Sound |
|---|---|---|---|---|---|---|
| 1 | 0-4.5 | Extreme close-up of the gap between two cards. A line types beside it. | The question needs a real answer | Slow push in | "That's 24px. Right?" | Soft keys, room tone |
| 2 | 4.5-12 | Pull back: it is a full running page. Cmd+G is pressed, rulers slide in, 12 columns sweep down. The third card misses its column. | The card is visibly off | Fast pull back, then settle | "Layout grids for your running app." | Key press, whoosh, 12 light ticks |
| 3 | 12-19 | Cursor drags a guide off the ruler. It snaps to the card edge, 8px from the column. | Off, but by how much? | Follows the cursor | "Guides snap to real elements." | Slide, snap click |
| 4 | 19-26 | Inspector on. Click one card to pin it, point at the next. The gap reads 16. Beat drops out. | The number answers scene 1 | Push into the same gap as scene 1 | "Not 24. 16." | Quiet, then one hit |
| 5 | 26-34 | Annotate: click the card, type "Make this gap 24px", save, Copy. The note unfolds into its Markdown handoff. | Handoff leaves the page | Pulls right with the note | "Leave a note. Copy the handoff." | Keys, pop, copy click |
| 6 | 34-39.5 | Back on the page the card slides 8px. The label counts 16 to 24 and the edge lands on the column. | Aligned guides stay on screen | Settles square and level | "For a teammate, or your coding agent." | Rising slide, chime |
| 7 | 39.5-45 | Page falls away. Two guides remain and cross to frame the name. | End | Almost still | "GuideFrame" / npm install @guideframe/react / guideframe.dinil.app | Boom, long chord |

## Claims and assets

| Item | Source (file or user) | OK to publish? |
|---|---|---|
| Grids, rulers, snapping guides on the running page | README.md, "What it does" | Yes, public repo |
| Gap comparison between pinned and hovered elements | README.md, packages/core/src/index.ts | Yes |
| Annotations with selector, size, viewport; copied as Markdown | CHANGELOG.md 0.3.0, packages/core/src/issues.ts | Yes, published in 0.3.0 |
| Cmd+G shortcut | README.md | Yes |
| Install command | npm, 0.3.0 is `latest` | Yes |
| Sample page "Field Notes" and its text | Made up | Yes, user approved 2026-12-24 |
| Geist font | Google Fonts, already used in web/app/layout.tsx | Yes, SIL Open Font License |

## Decisions and feedback

- 2026-12-24, user: Geist only; site address is guideframe.dinil.app. Scene list, 45s 16:9 format and Field Notes sample page approved. Stills approved 2026-12-24.
- Collapsible toolbar is left out: it is not in the published 0.3.0.
- 2026-12-24: full preview rendered (film-preview.mp4), all checks pass. Waiting for the user to watch and listen before the 4K master.
- 2026-12-24, user: approved a longer version with more use cases, interaction and motion. 45s version kept in v1/. New scene list, 60s, 16:9:
  1 (0-4) gap close-up; 2 (4-10) Cmd+G, columns sweep; 3 (10-17) browser edge dragged, 12/8/4 columns, "Every breakpoint. Same grid."; 4 (17-22) guide snaps; 5 (22-29) Option-drag duplicate, Shift-drag select, arrow nudge, Shift+Z, "Duplicate. Nudge. Undo."; 6 (29-35) "Not 24. 16."; 7 (35-41) card row pinned, Option held, layers lift in 3D then land flat, "See what's holding it together."; 8 (41-48) note and handoff; 9 (48-54) card slides 16 to 24, grid pulses; 10 (54-60) name.
  The 3D lift in 7 is a film effect; the scene must end on the real flat view.
- 2026-12-24: 60s stills built (24 frames, sheet.jpg), order check passes. Waiting for user approval of stills.
- 2026-12-24, user: 60s stills approved.
- 2026-12-24: 60s preview rendered (film-preview.mp4), all checks pass. Waiting for the user to watch and listen before the 4K master.
- 2026-12-24, user: package managers roll on the install command; film is now 61.5s. A grain-free copy (AV1 WebM and H.264 MP4) is on the landing page in web/public/film. 4K master not rendered yet.
- Fonts are not in git. Before rendering, copy geist-latin.woff2 and geist-mono-latin.woff2 from web/node_modules/next/dist/next-devtools/server/font/ into media/.
