# @guideframe/core

Framework-agnostic layout grid, rulers and guides overlay for the browser. Zero
dependencies, no framework required — works with Svelte, Vue, Astro, plain
JavaScript, or anything else that can run a function on mount.

React users should install [`@guideframe/react`](../react) instead, which wraps
this package.

## Install

```bash
npm install @guideframe/core
```

## Usage

```ts
import { createGuideframe } from "@guideframe/core";

const guideframe = createGuideframe({
  columns: { desktop: 12, tablet: 8, mobile: 4 },
  rulers: true,
  snap: { elements: true, columns: true, guides: true, threshold: 6 },
});

// later
guideframe.destroy();
```

`createGuideframe` mounts its own DOM inside a shadow root on `<body>`, so it
cannot be affected by (or affect) your application's CSS. It returns a no-op
instance when there is no DOM (SSR) or when `NODE_ENV === "production"`, unless
`forceVisibleInProduction` is set.

### Svelte

```svelte
<script lang="ts">
  import { onMount } from "svelte";
  import { createGuideframe } from "@guideframe/core";

  onMount(() => {
    const guideframe = createGuideframe({ rulers: true });
    return () => guideframe.destroy();
  });
</script>
```

### Vue

```ts
import { onMounted, onUnmounted } from "vue";
import { createGuideframe, type GuideframeInstance } from "@guideframe/core";

let guideframe: GuideframeInstance | undefined;
onMounted(() => {
  guideframe = createGuideframe({ rulers: true });
});
onUnmounted(() => guideframe?.destroy());
```

## Rulers and guides

With `rulers: true`, a ruler is drawn along the top and left edges. The
interaction model matches Figma:

| Action | Result |
| --- | --- |
| Drag off a ruler | Creates a guide and starts dragging it |
| Click a guide | Selects it |
| Drag a guide | Moves it |
| <kbd>Shift</kbd>-click a guide | Adds or removes it from the selection |
| <kbd>Shift</kbd>-drag across the page | Selects every intersecting unlocked guide |
| Arrow key | Nudges selected unlocked guides on that axis by 1px |
| <kbd>Shift</kbd> + Arrow key | Nudges selected unlocked guides on that axis by 10px |
| <kbd>Backspace</kbd> / <kbd>Delete</kbd> | Deletes the selected guide |
| Drop a guide on a ruler | Deletes it |
| <kbd>Alt</kbd>/<kbd>Option</kbd>-drag a guide | Duplicates it and drags the copy |
| Hold <kbd>⌘</kbd>/<kbd>Ctrl</kbd> while dragging | Ignores snapping |
| <kbd>Esc</kbd> while dragging | Cancels the drag, restoring the guide's position |
| <kbd>Esc</kbd> with a guide selected | Deselects it |
| Click the ruler corner | Clears every guide on the route |

The floating panel’s compact **Clear…** menu can remove selected guides,
horizontal guides, vertical guides, or all guides. Every clear action can be
restored with <kbd>Shift</kbd>+<kbd>Z</kbd>. Locked guides remain protected by
**Selected guides**; the explicit axis and all-guide actions clear their full
requested scope.

Repeated arrow presses within the same nudge sequence share one undo step.
Horizontal arrow keys move vertical guides, vertical arrow keys move horizontal
guides, and locked guides remain stationary.

Selected guides are highlighted and show small handles. Selection is cleared by
pressing <kbd>Esc</kbd> or clicking anywhere off the guides. Locked guides can be
selected directly, but cannot be marquee-selected, moved or deleted.

<kbd>Backspace</kbd>/<kbd>Delete</kbd> and <kbd>Esc</kbd> keep working even with
`shortcut: false`, because they only act on a guide you have directly selected.

### Keyboard shortcuts

| Shortcut | Action |
| --- | --- |
| <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>G</kbd> | Toggle the overlay |
| <kbd>⌘</kbd>/<kbd>Ctrl</kbd> + <kbd>Shift</kbd> + <kbd>G</kbd> | Toggle the floating control panel |
| <kbd>Shift</kbd> + <kbd>Z</kbd> | Undo the latest completed guide change |
| <kbd>Shift</kbd> + <kbd>R</kbd> | Toggle the rulers |
| <kbd>Shift</kbd> + <kbd>L</kbd> | Lock/unlock every guide |
| <kbd>Shift</kbd> + <kbd>M</kbd> | Toggle the geometry inspector |

All shortcuts are disabled with `shortcut: false`, and are ignored while typing
in an input, textarea, contenteditable, or while an IME is composing.

The grid and the rulers are independent layers. <kbd>Shift</kbd>+<kbd>R</kbd>
brings the rulers up even when the grid is hidden, and toggling the overlay off
takes both with it.

### Snapping

While dragging, guides snap to the nearest of:

1. box edges and centre of the DOM element under the pointer,
2. column and gutter boundaries of the rendered grid,
3. other guides.

Element edges win ties, and the readout names what was snapped to (for example
`section.feature left`). This is the part Figma cannot do — the guides snap to
your real rendered DOM, not to design-file objects.

### Geometry inspector

Enable **Geometry inspector** in the floating panel or press
<kbd>Shift</kbd>+<kbd>M</kbd>. Hover an element to see its rendered dimensions and
padding. Click to pin it, then hover another element to compare horizontal and
vertical gaps plus left/top alignment deltas. Hold <kbd>Option</kbd> or
<kbd>Alt</kbd> to reveal padding and margin bounds plus edge-to-edge measurement
lines between the pinned and hovered elements. When the pinned element is a flex
or grid container, this view outlines its direct children and rendered gaps.
Add <kbd>Shift</kbd> while holding <kbd>Option</kbd>/<kbd>Alt</kbd> for advanced
diagnostics: resolved grid tracks, flex axes, consistency audits, overflow, box
sizing, borders, hierarchy, and responsive snapshot deltas.

With an element pinned, use the arrow keys to move to its parent, first child, or
adjacent siblings. <kbd>Shift</kbd>+<kbd>S</kbd> captures its current geometry for
comparison after resizing. <kbd>Shift</kbd>+<kbd>C</kbd> copies a JSON diagnostic,
and <kbd>Shift</kbd>+<kbd>E</kbd> exports it. Press <kbd>Esc</kbd> to clear the pinned
element, then press it again to exit. While inspection is active,
GuideFrame pauses page clicks and pointer activation so inspecting a button or
link cannot trigger it; scrolling and hover inspection remain available.

The built-in toolbar stays at the bottom right. Use **Annotate** to enter
selection mode; clicking an element opens its composer beside the target. The
toolbar also toggles the grid, rulers, guides, and geometry inspector, and opens
the control panel from **More**. Use the
arrow at its right edge to collapse it to a single button; the choice is
remembered in this browser. Set `toolbar: false` to hide it. The composer freezes its
target, optional comparison target, geometry, and viewport evidence. Saved
issues stay in this browser's localStorage, scoped to the current pathname.
Open **Issues** to review or remove notes individually, or use **Remove all**
in the review footer to clear them after confirmation. Choose **Copy** for a Markdown
handoff. Target labels prefer IDs and stable data attributes, then a meaningful
class. The handoff also includes a unique CSS selector. In React,
`@guideframe/react` adds the nearest
component ancestry when React development metadata is available. A source
location is included only when the renderer or a development transform exposes
one. GuideFrame does not capture visible text, form values, or page HTML.

### Persistence

Guides are stored in `localStorage`, namespaced by `location.pathname`, so the
guides you draw on `/pricing` don't appear on `/blog`. Pass `guides` +
`onGuidesChange` to control them yourself instead, in which case nothing is
persisted.

## Scoping to a container

```ts
createGuideframe({ container: document.querySelector("#preview"), rulers: true });
```

A scoped overlay implies `position: "absolute"` and stores guide positions
relative to the container, so guides stay pinned to the component even when it
moves elsewhere on the page. A page-level (`fixed`) overlay stores guides in
document coordinates instead, so they stay pinned to the page while scrolling.

The container must be positioned (`relative`, `absolute` or `sticky`).

## Options

| Option | Default | Notes |
| --- | --- | --- |
| `columns` | `{ desktop: 12, tablet: 8, mobile: 4 }` | Number or per-breakpoint |
| `gutter` | `{ desktop: 24, tablet: 24, mobile: 16 }` | Number or per-breakpoint |
| `margin` | `{ desktop: 24, tablet: 24, mobile: 16 }` | Number or per-breakpoint |
| `maxWidth` | `1280` | Number of px, a percentage, or `"none"` |
| `breakpoints` | `{ tablet: 768, desktop: 1024 }` | Matched against `documentElement.clientWidth` |
| `activeBreakpoint` | — | Force a breakpoint, ignoring width |
| `color` | `rgb(255 0 84)` | Column colour |
| `opacity` | `0.12` | Column opacity |
| `rulers` | `false` | `true` or `{ size, step }` |
| `guides` / `defaultGuides` | `[]` | Controlled / initial guides |
| `snap` | enabled | `false` or `{ elements, columns, guides, threshold }` |
| `panel` | `true` | Enable the compact floating control panel |
| `toolbar` | `true` | Show the built-in floating control toolbar |
| `issueToolbarPosition` | `{ right: 16, bottom: 16 }` | Position the toolbar from the viewport edges |
| `getElementContext` | — | Resolve component ancestry or source metadata for an element |
| `visible` / `defaultVisible` | `true` | Controlled / initial visibility |
| `container` | — | Scope the overlay to an element |
| `position` | `"fixed"` | `"fixed"` or `"absolute"` |
| `zIndex` | `2147483647` | |
| `storageKey` | `guideframe:visible` | |
| `guidesStorageKey` | `guideframe:guides` | Namespaced by pathname |
| `shortcut` | `true` | |
| `forceVisibleInProduction` | `false` | |

## Instance API

```ts
type GuideframeInstance = {
  update(options: GuideframeOptions): void;
  destroy(): void;
  setVisible(visible: boolean): void;
  isVisible(): boolean;
  setRulersVisible(visible: boolean): void;
  setGuidesVisible(visible: boolean): void;
  setInspectorEnabled(enabled: boolean): void;
  setAnnotationEnabled(enabled: boolean): void;
  setSnapOptions(options: Partial<Pick<SnapOptions, "elements" | "columns" | "guides">>): void;
  registerInteractiveElement(element: Element): () => void;
  getGuides(): Guide[];
  setGuides(guides: Guide[]): void;
  clearGuides(): void;
};
```
