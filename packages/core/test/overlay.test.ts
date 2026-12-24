import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { createGuideframe } from "../src";
import { ROOT_ATTRIBUTE } from "../src/env";

function root() {
  return document.querySelector(`[${ROOT_ATTRIBUTE}]`) as HTMLElement | null;
}

function shadow() {
  return root()?.shadowRoot ?? null;
}

function flush() {
  // The overlay batches work into an animation frame.
  return new Promise((resolve) => setTimeout(resolve, 0));
}

beforeEach(() => {
  vi.stubGlobal(
    "requestAnimationFrame",
    (cb: FrameRequestCallback) => setTimeout(() => cb(0), 0) as unknown as number,
  );
  vi.stubGlobal("cancelAnimationFrame", (id: number) => clearTimeout(id));
  Object.defineProperty(document.documentElement, "clientWidth", {
    configurable: true,
    value: 1440,
  });
});

afterEach(() => {
  document.querySelectorAll(`[${ROOT_ATTRIBUTE}]`).forEach((node) => {
    node.remove();
  });
  document.body.innerHTML = "";
  localStorage.clear();
  vi.unstubAllGlobals();
  vi.restoreAllMocks();
});

describe("createGuideframe", () => {
  it("shows the packaged control toolbar and wires its primary controls", () => {
    const instance = createGuideframe();
    const toolbar = shadow()?.querySelector<HTMLElement>(".gf-issue-toolbar");
    expect(toolbar?.classList).not.toContain("gf-hidden");
    expect(toolbar?.querySelectorAll("button .gf-issue-icon").length).toBe(
      toolbar?.querySelectorAll("button").length,
    );
    expect(toolbar?.querySelectorAll(".gf-issue-divider")).toHaveLength(2);
    expect(toolbar?.querySelector(".gf-issue-inspector")?.nextElementSibling?.className).toBe(
      "gf-issue-divider",
    );
    expect(toolbar?.querySelector(".gf-issue-copy")?.nextElementSibling?.className).toBe(
      "gf-issue-divider",
    );

    const grid = shadow()?.querySelector<HTMLButtonElement>(".gf-issue-grid");
    expect(instance.isVisible()).toBe(true);
    grid?.click();
    expect(instance.isVisible()).toBe(false);
    grid?.click();
    expect(instance.isVisible()).toBe(true);

    shadow()?.querySelector<HTMLButtonElement>(".gf-issue-more")?.click();
    expect(shadow()?.querySelector(".gf-panel")?.classList).not.toContain("gf-hidden");
    instance.destroy();
  });

  it("collapses the toolbar and restores the choice on the next mount", () => {
    let instance = createGuideframe();
    const toolbar = () => shadow()?.querySelector(".gf-issue-toolbar");
    const toggle = () => shadow()?.querySelector<HTMLButtonElement>(".gf-issue-collapse");
    expect(toggle()?.getAttribute("aria-expanded")).toBe("true");

    toggle()?.click();
    expect(toolbar()?.classList).toContain("gf-issue-toolbar-collapsed");
    expect(toggle()?.getAttribute("aria-label")).toBe("Expand toolbar");
    expect(toggle()?.getAttribute("aria-expanded")).toBe("false");
    instance.destroy();

    instance = createGuideframe();
    expect(toolbar()?.classList).toContain("gf-issue-toolbar-collapsed");
    toggle()?.click();
    expect(toolbar()?.classList).not.toContain("gf-issue-toolbar-collapsed");
    instance.destroy();
  });

  it("marks active modes and keeps focus reachable while the toolbar is collapsed", async () => {
    const target = document.createElement("button");
    document.body.append(target);
    const instance = createGuideframe();
    const toggle = shadow()?.querySelector<HTMLButtonElement>(".gf-issue-collapse");
    toggle?.click();
    expect(toggle?.classList).not.toContain("gf-issue-collapse-active");

    instance.setAnnotationEnabled(true);
    await flush();
    expect(toggle?.classList).toContain("gf-issue-collapse-active");

    target.dispatchEvent(new MouseEvent("click", { bubbles: true, composed: true }));
    shadow()?.querySelector<HTMLButtonElement>(".gf-issue-close")?.click();
    expect(shadow()?.activeElement).toBe(toggle);

    instance.setAnnotationEnabled(false);
    await flush();
    expect(toggle?.classList).not.toContain("gf-issue-collapse-active");
    instance.destroy();
  });

  it("mounts an isolated shadow root on the body", () => {
    const instance = createGuideframe();
    expect(root()).not.toBeNull();
    expect(shadow()).not.toBeNull();
    expect(shadow()?.querySelectorAll(".gf-column")).toHaveLength(12);
    instance.destroy();
  });

  it("removes everything on destroy", () => {
    const instance = createGuideframe();
    instance.destroy();
    expect(root()).toBeNull();
  });

  it("is safe to destroy twice", () => {
    const instance = createGuideframe();
    instance.destroy();
    expect(() => instance.destroy()).not.toThrow();
  });

  it("cleans up a root left behind by a hot reload", () => {
    const stale = document.createElement("div");
    stale.setAttribute(ROOT_ATTRIBUTE, "");
    document.body.append(stale);

    const instance = createGuideframe();
    expect(document.querySelectorAll(`[${ROOT_ATTRIBUTE}]`)).toHaveLength(1);
    instance.destroy();
  });

  it("does not remove a root belonging to a live instance", () => {
    const first = createGuideframe();
    const second = createGuideframe();
    expect(document.querySelectorAll(`[${ROOT_ATTRIBUTE}]`)).toHaveLength(2);
    first.destroy();
    second.destroy();
  });

  it("renders the responsive column count for the active breakpoint", () => {
    const instance = createGuideframe({ activeBreakpoint: "mobile" });
    expect(shadow()?.querySelectorAll(".gf-column")).toHaveLength(4);
    instance.destroy();
  });

  it("uses documentElement.clientWidth so it agrees with CSS media queries", () => {
    Object.defineProperty(document.documentElement, "clientWidth", {
      configurable: true,
      value: 800,
    });
    const instance = createGuideframe();
    expect(shadow()?.querySelectorAll(".gf-column")).toHaveLength(8);
    instance.destroy();
  });

  it("restores persisted visibility", () => {
    localStorage.setItem("guideframe:visible", "false");
    const instance = createGuideframe();
    expect(instance.isVisible()).toBe(false);
    instance.destroy();
  });

  it("ignores persisted visibility when controlled", () => {
    localStorage.setItem("guideframe:visible", "false");
    const instance = createGuideframe({ visible: true });
    expect(instance.isVisible()).toBe(true);
    instance.destroy();
  });

  it("does not write storage in controlled mode", () => {
    const instance = createGuideframe({ visible: true });
    instance.setVisible(false);
    expect(localStorage.getItem("guideframe:visible")).toBeNull();
    expect(instance.isVisible()).toBe(true);
    instance.destroy();
  });

  it("still reports visibility changes to the host in controlled mode", () => {
    const onVisibleChange = vi.fn();
    const instance = createGuideframe({ visible: true, onVisibleChange });
    instance.setVisible(false);
    expect(onVisibleChange).toHaveBeenCalledWith(false);
    instance.destroy();
  });

  it("toggles with mod+g and ignores editable targets", async () => {
    Object.defineProperty(navigator, "platform", {
      configurable: true,
      value: "MacIntel",
    });
    const instance = createGuideframe();
    expect(instance.isVisible()).toBe(true);

    const input = document.createElement("input");
    document.body.append(input);
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "g", metaKey: true, bubbles: true }));
    expect(instance.isVisible()).toBe(true);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g", metaKey: true }));
    expect(instance.isVisible()).toBe(false);
    await flush();
    instance.destroy();
  });

  it("ignores keystrokes while an IME is composing", () => {
    const instance = createGuideframe();
    window.dispatchEvent(
      new KeyboardEvent("keydown", { key: "g", metaKey: true, isComposing: true }),
    );
    expect(instance.isVisible()).toBe(true);
    instance.destroy();
  });

  it("honours shortcut: false", () => {
    const instance = createGuideframe({ shortcut: false });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g", ctrlKey: true }));
    expect(instance.isVisible()).toBe(true);
    instance.destroy();
  });

  it("stops responding to shortcuts after destroy", () => {
    const onVisibleChange = vi.fn();
    const instance = createGuideframe({ onVisibleChange });
    instance.destroy();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g", ctrlKey: true }));
    expect(onVisibleChange).not.toHaveBeenCalled();
  });

  it("renders rulers only when enabled", async () => {
    const off = createGuideframe();
    expect(shadow()?.querySelector(".gf-ruler-x")?.classList.contains("gf-hidden")).toBe(true);
    off.destroy();

    const on = createGuideframe({ rulers: true });
    await flush();
    expect(shadow()?.querySelector(".gf-ruler-x")?.classList.contains("gf-hidden")).toBe(false);
    expect(shadow()?.querySelectorAll(".gf-tick").length).toBeGreaterThan(0);
    on.destroy();
  });

  it("renders guides passed in as defaults", () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "a", axis: "x", position: 200 },
        { id: "b", axis: "y", position: 80 },
      ],
    });
    expect(shadow()?.querySelectorAll(".gf-guide")).toHaveLength(2);
    expect((shadow()?.querySelector(".gf-guide-x") as HTMLElement).style.left).toBe("200px");
    instance.destroy();
  });

  it("marks locked guides so they cannot be grabbed", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 200, locked: true }],
    });
    expect(shadow()?.querySelector(".gf-guide")?.classList.contains("gf-guide-locked")).toBe(true);
    instance.destroy();
  });

  it("persists guides per route and reloads them", () => {
    const first = createGuideframe();
    first.setGuides([{ id: "a", axis: "x", position: 333 }]);
    first.destroy();

    const second = createGuideframe();
    expect(second.getGuides()).toHaveLength(1);
    expect(second.getGuides()[0].position).toBe(333);
    second.destroy();
  });

  it("selects a guide on pointerdown and deletes it with Backspace", () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "a", axis: "x", position: 100 },
        { id: "b", axis: "x", position: 200 },
      ],
    });

    const hit = shadow()?.querySelector('[data-guide-id="a"] .gf-guide-hit') as HTMLElement;
    hit.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 1 }));
    expect(
      shadow()?.querySelector('[data-guide-id="a"]')?.classList.contains("gf-guide-selected"),
    ).toBe(true);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace" }));
    expect(instance.getGuides().map((guide) => guide.id)).toEqual(["b"]);
    instance.destroy();
  });

  it("Escape mid-drag restores an existing guide instead of deleting it", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 100 }],
    });

    const hit = shadow()?.querySelector(".gf-guide-hit") as HTMLElement;
    hit.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 20, clientX: 100 }),
    );
    window.dispatchEvent(
      new PointerEvent("pointermove", { pointerId: 20, clientX: 300, bubbles: true }),
    );
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

    expect(instance.getGuides()).toHaveLength(1);
    expect(instance.getGuides()[0].position).toBe(100);
    instance.destroy();
  });

  it("Option-drag duplicates a guide and moves the copy", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 100 }],
    });

    const hit = shadow()?.querySelector('[data-guide-id="a"] .gf-guide-hit') as HTMLElement;
    hit.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 21,
        clientX: 100,
        altKey: true,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointermove", { pointerId: 21, clientX: 300, bubbles: true }),
    );
    window.dispatchEvent(
      new PointerEvent("pointerup", { pointerId: 21, clientX: 300, bubbles: true }),
    );

    expect(instance.getGuides()).toHaveLength(2);
    expect(instance.getGuides().find((guide) => guide.id === "a")?.position).toBe(100);
    expect(instance.getGuides().find((guide) => guide.id !== "a")?.position).toBe(300);
    instance.destroy();
  });

  it("Escape discards an Option-dragged duplicate", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 100 }],
    });

    const hit = shadow()?.querySelector('[data-guide-id="a"] .gf-guide-hit') as HTMLElement;
    hit.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 22,
        clientX: 100,
        altKey: true,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointermove", { pointerId: 22, clientX: 300, bubbles: true }),
    );
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));

    expect(instance.getGuides()).toEqual([{ id: "a", axis: "x", position: 100 }]);
    instance.destroy();
  });

  it("does not duplicate on an Option-click without a drag", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 100 }],
    });

    const hit = shadow()?.querySelector('[data-guide-id="a"] .gf-guide-hit') as HTMLElement;
    hit.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 24,
        clientX: 100,
        altKey: true,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointerup", { pointerId: 24, clientX: 100, bubbles: true }),
    );

    expect(instance.getGuides()).toEqual([{ id: "a", axis: "x", position: 100 }]);
    instance.destroy();
  });

  it("Command or Ctrl temporarily bypasses guide snapping", () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "a", axis: "x", position: 100 },
        { id: "b", axis: "x", position: 200 },
      ],
    });

    const hit = shadow()?.querySelector('[data-guide-id="a"] .gf-guide-hit') as HTMLElement;
    hit.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 23, clientX: 100 }),
    );
    window.dispatchEvent(
      new PointerEvent("pointermove", {
        pointerId: 23,
        clientX: 196,
        bubbles: true,
        metaKey: true,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointerup", { pointerId: 23, clientX: 196, bubbles: true }),
    );

    expect(instance.getGuides().find((guide) => guide.id === "a")?.position).toBe(196);
    instance.destroy();
  });

  it("deletes the selected guide with Delete too", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "y", position: 40 }],
    });
    const hit = shadow()?.querySelector(".gf-guide-hit") as HTMLElement;
    hit.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 2 }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete" }));
    expect(instance.getGuides()).toEqual([]);
    instance.destroy();
  });

  it("Shift-drag selects intersecting unlocked guides for batch deletion", () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "inside-x", axis: "x", position: 100 },
        { id: "outside-x", axis: "x", position: 300 },
        { id: "inside-y", axis: "y", position: 150 },
        { id: "locked", axis: "x", position: 120, locked: true },
      ],
    });

    document.body.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 25,
        clientX: 50,
        clientY: 50,
        shiftKey: true,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        pointerId: 25,
        clientX: 200,
        clientY: 200,
        shiftKey: true,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointerup", {
        bubbles: true,
        pointerId: 25,
        clientX: 200,
        clientY: 200,
        shiftKey: true,
      }),
    );

    expect(shadow()?.querySelectorAll(".gf-guide-selected")).toHaveLength(2);
    expect(shadow()?.querySelector(".gf-selection-status")?.textContent).toBe("2 guides selected");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace" }));
    expect(instance.getGuides().map((guide) => guide.id)).toEqual(["outside-x", "locked"]);
    instance.destroy();
  });

  it("Shift-click adds and removes guides from the selection", () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "a", axis: "x", position: 100 },
        { id: "b", axis: "x", position: 200 },
      ],
    });

    const hit = (id: string) =>
      shadow()?.querySelector(`[data-guide-id="${id}"] .gf-guide-hit`) as HTMLElement;
    hit("a").dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 26 }),
    );
    window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 26 }));
    hit("b").dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 27,
        shiftKey: true,
      }),
    );
    expect(shadow()?.querySelectorAll(".gf-guide-selected")).toHaveLength(2);

    hit("a").dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 28,
        shiftKey: true,
      }),
    );
    expect(shadow()?.querySelectorAll(".gf-guide-selected")).toHaveLength(1);
    expect(
      shadow()?.querySelector('[data-guide-id="b"]')?.classList.contains("gf-guide-selected"),
    ).toBe(true);
    instance.destroy();
  });

  it("undoes a completed guide move", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 100 }],
    });

    const hit = shadow()?.querySelector('[data-guide-id="a"] .gf-guide-hit') as HTMLElement;
    hit.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 29, clientX: 100 }),
    );
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, pointerId: 29, clientX: 300 }),
    );
    window.dispatchEvent(
      new PointerEvent("pointerup", { bubbles: true, pointerId: 29, clientX: 300 }),
    );
    expect(instance.getGuides()[0].position).toBe(300);

    const nativeUndo = new KeyboardEvent("keydown", {
      key: "z",
      ctrlKey: true,
      cancelable: true,
    });
    window.dispatchEvent(nativeUndo);
    expect(nativeUndo.defaultPrevented).toBe(false);
    expect(instance.getGuides()[0].position).toBe(300);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "z", shiftKey: true }));
    expect(instance.getGuides()[0].position).toBe(100);
    instance.destroy();
  });

  it("undoes batch deletion in one step", () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "a", axis: "x", position: 100 },
        { id: "b", axis: "x", position: 150 },
        { id: "c", axis: "x", position: 300 },
      ],
    });

    document.body.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 30,
        clientX: 50,
        clientY: 50,
        shiftKey: true,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointermove", {
        bubbles: true,
        pointerId: 30,
        clientX: 200,
        clientY: 200,
        shiftKey: true,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointerup", {
        bubbles: true,
        pointerId: 30,
        clientX: 200,
        clientY: 200,
        shiftKey: true,
      }),
    );
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Delete" }));
    expect(instance.getGuides().map((guide) => guide.id)).toEqual(["c"]);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "z", shiftKey: true }));
    expect(instance.getGuides().map((guide) => guide.id)).toEqual(["a", "b", "c"]);
    instance.destroy();
  });

  it("undoes clearing every guide", () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "a", axis: "x", position: 100 },
        { id: "b", axis: "y", position: 200 },
      ],
    });

    instance.clearGuides();
    expect(instance.getGuides()).toEqual([]);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "z", shiftKey: true }));
    expect(instance.getGuides().map((guide) => guide.id)).toEqual(["a", "b"]);
    instance.destroy();
  });

  it("undoes an Option-dragged duplicate without changing its source", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 100 }],
    });

    const hit = shadow()?.querySelector('[data-guide-id="a"] .gf-guide-hit') as HTMLElement;
    hit.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        button: 0,
        pointerId: 31,
        clientX: 100,
        altKey: true,
      }),
    );
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, pointerId: 31, clientX: 300 }),
    );
    window.dispatchEvent(
      new PointerEvent("pointerup", { bubbles: true, pointerId: 31, clientX: 300 }),
    );
    expect(instance.getGuides()).toHaveLength(2);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "z", shiftKey: true }));
    expect(instance.getGuides()).toEqual([{ id: "a", axis: "x", position: 100 }]);
    instance.destroy();
  });

  it("nudges multiple selected guides and undoes a repeated sequence once", () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "a", axis: "x", position: 100 },
        { id: "b", axis: "x", position: 200 },
        { id: "locked", axis: "x", position: 300, locked: true },
        { id: "horizontal", axis: "y", position: 400 },
      ],
    });

    for (const [index, id] of ["a", "b", "locked", "horizontal"].entries()) {
      const hit = shadow()?.querySelector(`[data-guide-id="${id}"] .gf-guide-hit`) as HTMLElement;
      hit.dispatchEvent(
        new PointerEvent("pointerdown", {
          bubbles: true,
          button: 0,
          pointerId: 40 + index,
          shiftKey: true,
        }),
      );
    }

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight", shiftKey: true }));

    expect(instance.getGuides().map((guide) => guide.position)).toEqual([111, 211, 300, 400]);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "z", shiftKey: true }));
    expect(instance.getGuides().map((guide) => guide.position)).toEqual([100, 200, 300, 400]);
    instance.destroy();
  });

  it("uses vertical arrow keys only for horizontal guides", () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "vertical", axis: "x", position: 100 },
        { id: "horizontal", axis: "y", position: 200 },
      ],
    });

    for (const [index, id] of ["vertical", "horizontal"].entries()) {
      const hit = shadow()?.querySelector(`[data-guide-id="${id}"] .gf-guide-hit`) as HTMLElement;
      hit.dispatchEvent(
        new PointerEvent("pointerdown", {
          bubbles: true,
          button: 0,
          pointerId: 50 + index,
          shiftKey: true,
        }),
      );
    }

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp" }));
    expect(instance.getGuides().map((guide) => guide.position)).toEqual([100, 199]);
    instance.destroy();
  });

  it("does nothing on Backspace when no guide is selected", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 10 }],
    });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace" }));
    expect(instance.getGuides()).toHaveLength(1);
    instance.destroy();
  });

  it("refuses to delete a locked guide", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 10, locked: true }],
    });
    const hit = shadow()?.querySelector(".gf-guide-hit") as HTMLElement;
    hit.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 3 }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace" }));
    expect(instance.getGuides()).toHaveLength(1);
    instance.destroy();
  });

  it("ignores Backspace typed into an input", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 10 }],
    });
    const hit = shadow()?.querySelector(".gf-guide-hit") as HTMLElement;
    hit.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 4 }));

    const input = document.createElement("input");
    document.body.append(input);
    input.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace", bubbles: true }));
    expect(instance.getGuides()).toHaveLength(1);
    instance.destroy();
  });

  it("deletes even when global shortcuts are disabled", () => {
    // Deletion acts on a directly selected guide, so it is not a global shortcut.
    const instance = createGuideframe({
      shortcut: false,
      defaultGuides: [{ id: "a", axis: "x", position: 10 }],
    });
    const hit = shadow()?.querySelector(".gf-guide-hit") as HTMLElement;
    hit.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 5 }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace" }));
    expect(instance.getGuides()).toEqual([]);
    instance.destroy();
  });

  it("deselects on Escape and on a click elsewhere", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 10 }],
    });
    const hit = shadow()?.querySelector(".gf-guide-hit") as HTMLElement;
    const guide = () => shadow()?.querySelector('[data-guide-id="a"]');

    hit.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 6 }));
    window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 6 }));
    expect(guide()?.classList.contains("gf-guide-selected")).toBe(true);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(guide()?.classList.contains("gf-guide-selected")).toBe(false);

    hit.dispatchEvent(new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 7 }));
    window.dispatchEvent(new PointerEvent("pointerup", { pointerId: 7 }));
    expect(guide()?.classList.contains("gf-guide-selected")).toBe(true);

    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, button: 0, pointerId: 8 }),
    );
    expect(guide()?.classList.contains("gf-guide-selected")).toBe(false);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Backspace" }));
    expect(instance.getGuides()).toHaveLength(1);
    instance.destroy();
  });

  it("clears guides", () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "x", position: 10 }],
    });
    instance.clearGuides();
    expect(instance.getGuides()).toEqual([]);
    expect(shadow()?.querySelectorAll(".gf-guide")).toHaveLength(0);
    instance.destroy();
  });

  it("reports guide changes to the host", () => {
    const onGuidesChange = vi.fn();
    const instance = createGuideframe({ onGuidesChange });
    instance.setGuides([{ id: "a", axis: "x", position: 12 }]);
    expect(onGuidesChange).toHaveBeenCalledWith([{ id: "a", axis: "x", position: 12 }]);
    instance.destroy();
  });

  it("does not persist guides in controlled mode", () => {
    const instance = createGuideframe({ guides: [] });
    instance.setGuides([{ id: "a", axis: "x", position: 5 }]);
    expect(localStorage.getItem(`guideframe:guides::${window.location.pathname}`)).toBeNull();
    instance.destroy();
  });

  it("offsets guides by the scroll position in fixed mode", async () => {
    const instance = createGuideframe({
      defaultGuides: [{ id: "a", axis: "y", position: 500 }],
    });
    Object.defineProperty(window, "scrollY", { configurable: true, value: 200 });
    window.dispatchEvent(new Event("scroll"));
    await flush();
    expect((shadow()?.querySelector(".gf-guide-y") as HTMLElement).style.top).toBe("300px");
    Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
    instance.destroy();
  });

  it("keeps absolute-mode guides overlay-relative so scrolling does not move them", async () => {
    const instance = createGuideframe({
      position: "absolute",
      defaultGuides: [{ id: "a", axis: "y", position: 500 }],
    });

    Object.defineProperty(window, "scrollY", { configurable: true, value: 200 });
    window.dispatchEvent(new Event("scroll"));
    await flush();
    expect((shadow()?.querySelector(".gf-guide-y") as HTMLElement).style.top).toBe("500px");
    Object.defineProperty(window, "scrollY", { configurable: true, value: 0 });
    instance.destroy();
  });

  it("brings rulers up with shift+r even when the grid is hidden", async () => {
    // Regression: rulers used to be nested under the grid's visibility, so
    // shift+r was a silent no-op until the grid was toggled on first.
    const instance = createGuideframe({ rulers: true, defaultVisible: false });
    await flush();
    expect(shadow()?.querySelector(".gf-root")?.classList.contains("gf-hidden")).toBe(false);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "R", shiftKey: true }));
    await flush();

    const root = shadow()?.querySelector(".gf-root");
    expect(root?.classList.contains("gf-hidden")).toBe(false);
    expect(shadow()?.querySelector(".gf-ruler-x")?.classList.contains("gf-hidden")).toBe(false);
    // ...and the grid columns stay hidden, because only the rulers were asked for.
    expect(shadow()?.querySelector(".gf-grid-layer")?.classList.contains("gf-hidden")).toBe(true);
    instance.destroy();
  });

  it("hiding the overlay takes the rulers with it", async () => {
    const instance = createGuideframe({ rulers: true });
    await flush();
    expect(shadow()?.querySelector(".gf-root")?.classList.contains("gf-hidden")).toBe(false);

    instance.setVisible(false);
    await flush();
    expect(shadow()?.querySelector(".gf-root")?.classList.contains("gf-hidden")).toBe(false);

    // ...and shift+r brings just the rulers back, without the grid.
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "R", shiftKey: true }));
    await flush();
    expect(shadow()?.querySelector(".gf-root")?.classList.contains("gf-hidden")).toBe(false);
    expect(shadow()?.querySelector(".gf-grid-layer")?.classList.contains("gf-hidden")).toBe(true);
    instance.destroy();
  });

  it("keeps rulers in step with the grid on load", async () => {
    // `rulers` alone must not change how an existing setup looks on first paint:
    // with the grid hidden, the toolbar remains available and the grid stays hidden.
    const instance = createGuideframe({ rulers: true, defaultVisible: false });
    await flush();
    expect(shadow()?.querySelector(".gf-root")?.classList.contains("gf-hidden")).toBe(false);

    // Toggling the grid on brings the rulers with it.
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g", ctrlKey: true, metaKey: true }));
    await flush();
    expect(shadow()?.querySelector(".gf-root")?.classList.contains("gf-hidden")).toBe(false);
    expect(shadow()?.querySelector(".gf-grid-layer")?.classList.contains("gf-hidden")).toBe(false);
    expect(shadow()?.querySelector(".gf-ruler-x")?.classList.contains("gf-hidden")).toBe(false);
    instance.destroy();
  });

  it("toggles rulers with shift+r", async () => {
    const instance = createGuideframe({ rulers: true });
    await flush();
    expect(shadow()?.querySelector(".gf-ruler-x")?.classList.contains("gf-hidden")).toBe(false);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "R", shiftKey: true }));
    await flush();
    expect(shadow()?.querySelector(".gf-ruler-x")?.classList.contains("gf-hidden")).toBe(true);
    instance.destroy();
  });

  it("locks and unlocks every guide with shift+l", () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "a", axis: "x", position: 10 },
        { id: "b", axis: "y", position: 20 },
      ],
    });

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "L", shiftKey: true }));
    expect(instance.getGuides().every((guide) => guide.locked)).toBe(true);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "L", shiftKey: true }));
    expect(instance.getGuides().every((guide) => !guide.locked)).toBe(true);
    instance.destroy();
  });

  it("opens the compact control panel with mod+shift+g", async () => {
    Object.defineProperty(navigator, "platform", {
      configurable: true,
      value: "MacIntel",
    });
    const instance = createGuideframe();
    const panel = shadow()?.querySelector(".gf-panel");
    expect(panel?.classList.contains("gf-hidden")).toBe(true);

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g", metaKey: true, shiftKey: true }));
    await flush();

    expect(panel?.classList.contains("gf-hidden")).toBe(false);
    expect(panel?.getAttribute("aria-label")).toBe("GuideFrame controls");
    expect(localStorage.getItem("guideframe:panel")).toBe("true");
    instance.destroy();
  });

  it("controls grid, rulers, guide locking and clearing from the panel", async () => {
    const instance = createGuideframe({
      rulers: true,
      defaultGuides: [{ id: "a", axis: "x", position: 10 }],
    });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g", metaKey: true, shiftKey: true }));
    await flush();

    const controls = Array.from(shadow()?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const control = (label: string) =>
      controls.find((button) => button.textContent?.includes(label));

    expect(control("Grid")?.getAttribute("aria-checked")).toBe("true");
    control("Grid")?.click();
    await flush();
    expect(instance.isVisible()).toBe(false);
    expect(control("Grid")?.getAttribute("aria-checked")).toBe("false");

    control("Rulers")?.click();
    await flush();
    expect(control("Rulers")?.getAttribute("aria-checked")).toBe("true");

    control("Lock guides")?.click();
    expect(instance.getGuides()[0].locked).toBe(true);
    expect(control("Lock guides")?.getAttribute("aria-checked")).toBe("true");

    control("Clear…")?.click();
    expect(control("Clear…")?.getAttribute("aria-expanded")).toBe("true");
    control("All guides")?.click();
    expect(instance.getGuides()).toEqual([]);
    expect(control("Clear…")?.disabled).toBe(true);
    instance.destroy();
  });

  it("clears guides by axis from the compact menu and undoes the action", async () => {
    const instance = createGuideframe({
      defaultGuides: [
        { id: "vertical", axis: "x", position: 100 },
        { id: "horizontal", axis: "y", position: 200 },
      ],
    });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g", metaKey: true, shiftKey: true }));
    await flush();

    const control = (label: string) =>
      Array.from(shadow()?.querySelectorAll<HTMLButtonElement>("button") ?? []).find((button) =>
        button.textContent?.includes(label),
      );
    control("Clear…")?.click();
    control("Horizontal guides")?.click();

    expect(instance.getGuides()).toEqual([{ id: "vertical", axis: "x", position: 100 }]);
    expect(control("Clear…")?.getAttribute("aria-expanded")).toBe("false");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "z", shiftKey: true }));
    expect(instance.getGuides().map((guide) => guide.id)).toEqual(["vertical", "horizontal"]);
    instance.destroy();
  });

  it("can disable the control panel", async () => {
    const instance = createGuideframe({ panel: false });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g", metaKey: true, shiftKey: true }));
    await flush();
    expect(shadow()?.querySelector(".gf-panel")?.classList.contains("gf-hidden")).toBe(true);
    instance.destroy();
  });

  it("inspects rendered element geometry with shift+m", async () => {
    const target = document.createElement("section");
    target.className = "feature";
    target.style.padding = "16px";
    document.body.append(target);
    vi.spyOn(target, "getBoundingClientRect").mockReturnValue({
      x: 40,
      y: 60,
      left: 40,
      top: 60,
      right: 240,
      bottom: 160,
      width: 200,
      height: 100,
      toJSON: () => ({}),
    });
    vi.stubGlobal("getComputedStyle", () => ({
      paddingTop: "16px",
      paddingRight: "16px",
      paddingBottom: "16px",
      paddingLeft: "16px",
    }));
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => [target],
    });

    const instance = createGuideframe({ defaultVisible: false });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "M", shiftKey: true }));
    await flush();
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientX: 80, clientY: 90 }),
    );

    expect(shadow()?.querySelector(".gf-inspector-layer")?.classList.contains("gf-hidden")).toBe(
      false,
    );
    expect(shadow()?.querySelector(".gf-inspector-label")?.textContent).toContain(
      "section.feature",
    );
    expect(shadow()?.querySelector(".gf-inspector-label")?.textContent).toContain("200 × 100");
    expect(shadow()?.querySelector(".gf-inspector-label")?.textContent).not.toContain("padding");
    instance.destroy();
  });

  it("compares gaps and alignment between a pinned and hovered element", async () => {
    const first = document.createElement("div");
    first.className = "first";
    const second = document.createElement("div");
    second.className = "second";
    document.body.append(first, second);
    vi.spyOn(first, "getBoundingClientRect").mockReturnValue({
      x: 20,
      y: 20,
      left: 20,
      top: 20,
      right: 120,
      bottom: 70,
      width: 100,
      height: 50,
      toJSON: () => ({}),
    });
    vi.spyOn(second, "getBoundingClientRect").mockReturnValue({
      x: 144,
      y: 20,
      left: 144,
      top: 20,
      right: 244,
      bottom: 70,
      width: 100,
      height: 50,
      toJSON: () => ({}),
    });
    let inspected: Element = first;
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => [inspected],
    });

    const instance = createGuideframe();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", shiftKey: true }));
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientX: 30, clientY: 30 }),
    );
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, clientX: 30, clientY: 30 }),
    );
    inspected = second;
    window.dispatchEvent(
      new PointerEvent("pointermove", { bubbles: true, clientX: 150, clientY: 30 }),
    );

    const comparison = shadow()?.querySelector(".gf-inspector-distance");
    expect(comparison?.classList.contains("gf-hidden")).toBe(false);
    expect(comparison?.textContent).toContain("gap x 24 · y 0");
    expect(comparison?.textContent).toContain("align x 124 · y 0");
    instance.destroy();
  });

  it("reveals visual measurements and the box model while Alt is held", () => {
    const first = document.createElement("div");
    const second = document.createElement("div");
    document.body.append(first, second);
    vi.spyOn(first, "getBoundingClientRect").mockReturnValue({
      x: 20,
      y: 20,
      left: 20,
      top: 20,
      right: 120,
      bottom: 70,
      width: 100,
      height: 50,
      toJSON: () => ({}),
    });
    vi.spyOn(second, "getBoundingClientRect").mockReturnValue({
      x: 144,
      y: 20,
      left: 144,
      top: 20,
      right: 244,
      bottom: 70,
      width: 100,
      height: 50,
      toJSON: () => ({}),
    });
    vi.stubGlobal("getComputedStyle", () => ({
      paddingTop: "8px",
      paddingRight: "12px",
      paddingBottom: "8px",
      paddingLeft: "12px",
      marginTop: "4px",
      marginRight: "4px",
      marginBottom: "4px",
      marginLeft: "4px",
      borderTopWidth: "1px",
      borderRightWidth: "1px",
      borderBottomWidth: "1px",
      borderLeftWidth: "1px",
    }));
    let inspected: Element = first;
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => [inspected],
    });

    const instance = createGuideframe();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", shiftKey: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 30, clientY: 30 }));
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, clientX: 30, clientY: 30 }),
    );
    inspected = second;
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 150, clientY: 30 }));

    expect(shadow()?.querySelector(".gf-inspector-measure-x")?.classList).toContain("gf-hidden");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Alt" }));

    const measurement = shadow()?.querySelector<HTMLElement>(".gf-inspector-measure-x");
    expect(measurement?.classList.contains("gf-hidden")).toBe(false);
    expect(measurement?.style.width).toBe("24px");
    expect(measurement?.textContent).toBe("24");
    expect(shadow()?.querySelector(".gf-inspector-margin")?.classList.contains("gf-hidden")).toBe(
      false,
    );
    expect(shadow()?.querySelectorAll(".gf-inspector-padding:not(.gf-hidden)")).toHaveLength(4);

    window.dispatchEvent(new KeyboardEvent("keyup", { key: "Alt" }));
    expect(measurement?.classList.contains("gf-hidden")).toBe(true);
    expect(shadow()?.querySelector(".gf-inspector-margin")?.classList.contains("gf-hidden")).toBe(
      true,
    );
    instance.destroy();
  });

  it("identifies flex layout and visualizes rendered child gaps", () => {
    const container = document.createElement("section");
    const first = document.createElement("div");
    const second = document.createElement("div");
    container.append(first, second);
    document.body.append(container);
    vi.spyOn(container, "getBoundingClientRect").mockReturnValue({
      x: 20,
      y: 20,
      left: 20,
      top: 20,
      right: 236,
      bottom: 120,
      width: 216,
      height: 100,
      toJSON: () => ({}),
    });
    vi.spyOn(first, "getBoundingClientRect").mockReturnValue({
      x: 20,
      y: 20,
      left: 20,
      top: 20,
      right: 120,
      bottom: 120,
      width: 100,
      height: 100,
      toJSON: () => ({}),
    });
    vi.spyOn(second, "getBoundingClientRect").mockReturnValue({
      x: 136,
      y: 20,
      left: 136,
      top: 20,
      right: 236,
      bottom: 120,
      width: 100,
      height: 100,
      toJSON: () => ({}),
    });
    vi.stubGlobal("getComputedStyle", (element: Element) =>
      element === container
        ? {
            display: "flex",
            flexDirection: "row",
            rowGap: "8px",
            columnGap: "16px",
            alignItems: "stretch",
            justifyContent: "space-between",
          }
        : { display: "block" },
    );
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => [container],
    });

    const instance = createGuideframe();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", shiftKey: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 30, clientY: 30 }));
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, clientX: 30, clientY: 30 }),
    );
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Alt" }));

    expect(shadow()?.querySelector(".gf-inspector-label")?.textContent).toContain(
      "flex row · row 8 · column 16 · justify space-between",
    );
    expect(shadow()?.querySelectorAll(".gf-inspector-layout-child")).toHaveLength(2);
    const gap = shadow()?.querySelector<HTMLElement>(".gf-inspector-layout-gap-x");
    expect(gap?.style.width).toBe("16px");
    expect(gap?.textContent).toBe("16");
    instance.destroy();
  });

  it("visualizes grid row and column gaps between adjacent children", () => {
    const container = document.createElement("section");
    const children = Array.from({ length: 4 }, () => document.createElement("div"));
    container.append(...children);
    document.body.append(container);
    vi.spyOn(container, "getBoundingClientRect").mockReturnValue({
      x: 20,
      y: 20,
      left: 20,
      top: 20,
      right: 232,
      bottom: 220,
      width: 212,
      height: 200,
      toJSON: () => ({}),
    });
    const rects = [
      [20, 108, 120, 158],
      [132, 108, 232, 158],
      [20, 170, 120, 220],
      [132, 170, 232, 220],
    ];
    children.forEach((child, index) => {
      const [left, top, right, bottom] = rects[index];
      vi.spyOn(child, "getBoundingClientRect").mockReturnValue({
        x: left,
        y: top,
        left,
        top,
        right,
        bottom,
        width: right - left,
        height: bottom - top,
        toJSON: () => ({}),
      });
    });
    vi.stubGlobal("getComputedStyle", (element: Element) =>
      element === container
        ? {
            display: "grid",
            rowGap: "12px",
            columnGap: "12px",
            alignItems: "stretch",
            justifyContent: "normal",
            alignContent: "end",
            gridTemplateColumns: "100px 100px",
            gridTemplateRows: "50px 50px",
          }
        : { display: "block" },
    );
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => [container],
    });

    const instance = createGuideframe();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", shiftKey: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 30, clientY: 30 }));
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, clientX: 30, clientY: 30 }),
    );
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Alt" }));

    expect(shadow()?.querySelector(".gf-inspector-label")?.textContent).toContain(
      "grid · gap 12 · content end",
    );
    expect(shadow()?.querySelectorAll(".gf-inspector-layout-child")).toHaveLength(4);
    expect(shadow()?.querySelectorAll(".gf-inspector-layout-gap-x")).toHaveLength(2);
    expect(shadow()?.querySelectorAll(".gf-inspector-layout-gap-y")).toHaveLength(2);
    expect(shadow()?.querySelectorAll(".gf-inspector-layout-track")).toHaveLength(0);
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));
    expect(shadow()?.querySelectorAll(".gf-inspector-layout-track")).toHaveLength(4);
    expect(shadow()?.querySelector<HTMLElement>(".gf-inspector-layout-track-y")?.style.top).toBe(
      "108px",
    );
    instance.destroy();
  });

  it("navigates the pinned DOM hierarchy with arrow keys", () => {
    const parent = document.createElement("section");
    parent.className = "parent";
    const first = document.createElement("div");
    first.className = "first";
    const second = document.createElement("div");
    second.className = "second";
    parent.append(first, second);
    document.body.append(parent);
    for (const element of [parent, first, second]) {
      vi.spyOn(element, "getBoundingClientRect").mockReturnValue({
        x: 20,
        y: 20,
        left: 20,
        top: 20,
        right: 120,
        bottom: 70,
        width: 100,
        height: 50,
        toJSON: () => ({}),
      });
    }
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => [first],
    });

    const instance = createGuideframe();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", shiftKey: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 30, clientY: 30 }));
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, clientX: 30, clientY: 30 }),
    );
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowRight" }));
    expect(shadow()?.querySelector(".gf-inspector-label")?.textContent).toContain("div.second");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowUp" }));
    expect(shadow()?.querySelector(".gf-inspector-label")?.textContent).toContain("section.parent");
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "ArrowDown" }));
    expect(shadow()?.querySelector(".gf-inspector-label")?.textContent).toContain("div.first");
    instance.destroy();
  });

  it("diagnoses sibling spacing sources and captures responsive geometry", () => {
    const parent = document.createElement("section");
    const first = document.createElement("div");
    const second = document.createElement("div");
    parent.append(first, second);
    document.body.append(parent);
    vi.spyOn(first, "getBoundingClientRect").mockReturnValue({
      x: 20,
      y: 20,
      left: 20,
      top: 20,
      right: 120,
      bottom: 70,
      width: 100,
      height: 50,
      toJSON: () => ({}),
    });
    vi.spyOn(second, "getBoundingClientRect").mockReturnValue({
      x: 152,
      y: 20,
      left: 152,
      top: 20,
      right: 252,
      bottom: 70,
      width: 100,
      height: 50,
      toJSON: () => ({}),
    });
    vi.stubGlobal("getComputedStyle", (element: Element) => ({
      display: element === parent ? "flex" : "block",
      flexDirection: "row",
      rowGap: "0px",
      columnGap: element === parent ? "24px" : "0px",
      marginLeft: element === second ? "8px" : "0px",
      marginRight: "0px",
      marginTop: "0px",
      marginBottom: "0px",
    }));
    let inspected: Element = first;
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => [inspected],
    });

    const instance = createGuideframe();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", shiftKey: true }));
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 30, clientY: 30 }));
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", { bubbles: true, clientX: 30, clientY: 30 }),
    );
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Alt" }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "s", shiftKey: true }));
    inspected = second;
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 160, clientY: 30 }));

    expect(shadow()?.querySelector(".gf-inspector-distance")?.textContent).toContain(
      "source x · CSS gap 24 · margins 8",
    );
    inspected = first;
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 30, clientY: 30 }));
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Shift" }));
    expect(shadow()?.querySelector(".gf-inspector-label")?.textContent).toContain(
      "snapshot 1440px · Δ size 0 × 0",
    );
    instance.destroy();
  });

  it("pauses page activation and clearly marks inspection mode", async () => {
    const button = document.createElement("button");
    button.textContent = "Delete project";
    document.body.append(button);
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => [button],
    });
    const onClick = vi.fn();
    button.addEventListener("click", onClick);

    const instance = createGuideframe({ defaultVisible: false });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "m", shiftKey: true }));
    await flush();

    expect(document.documentElement.style.cursor).toBe("crosshair");
    expect(shadow()?.querySelector(".gf-inspector-status")?.textContent).toContain(
      "Page interactions paused",
    );

    button.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        cancelable: true,
        clientX: 20,
        clientY: 20,
      }),
    );
    button.click();
    expect(onClick).not.toHaveBeenCalled();
    expect(shadow()?.querySelector(".gf-inspector-pinned")?.classList.contains("gf-hidden")).toBe(
      false,
    );

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(shadow()?.querySelector(".gf-inspector-pinned")?.classList.contains("gf-hidden")).toBe(
      true,
    );
    expect(document.documentElement.style.cursor).toBe("crosshair");

    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    await flush();
    expect(shadow()?.querySelector(".gf-inspector-layer")?.classList.contains("gf-hidden")).toBe(
      true,
    );
    expect(document.documentElement.style.cursor).toBe("");
    instance.destroy();
  });

  it("opens a route-scoped note directly from annotation selection and supports Enter submission", async () => {
    window.localStorage.removeItem("guideframe:panel");
    const pinned = document.createElement("div");
    pinned.className = "icon";
    const hovered = document.createElement("span");
    hovered.className = "label";
    const underlying = document.createElement("aside");
    underlying.className = "underlying";
    document.body.append(pinned, hovered, underlying);
    vi.spyOn(pinned, "getBoundingClientRect").mockReturnValue({
      x: 20,
      y: 20,
      left: 20,
      top: 20,
      right: 36,
      bottom: 36,
      width: 16,
      height: 16,
    } as DOMRect);
    vi.spyOn(hovered, "getBoundingClientRect").mockReturnValue({
      x: 44,
      y: 20,
      left: 44,
      top: 20,
      right: 100,
      bottom: 40,
      width: 56,
      height: 20,
    } as DOMRect);
    const inspected: Element = pinned;
    Object.defineProperty(document, "elementsFromPoint", {
      configurable: true,
      value: () => [inspected],
    });

    const instance = createGuideframe({
      getElementContext: (element) =>
        element === pinned ? { framework: "React", componentStack: ["ProductPage", "Icon"] } : null,
    });
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g", metaKey: true, shiftKey: true }));
    await flush();
    const annotateToggle = Array.from(
      shadow()?.querySelectorAll<HTMLButtonElement>("button") ?? [],
    ).find((button) => button.textContent?.includes("Annotate issues"));
    annotateToggle?.click();
    window.dispatchEvent(new PointerEvent("pointermove", { clientX: 25, clientY: 25 }));
    document.body.dispatchEvent(
      new PointerEvent("pointerdown", {
        bubbles: true,
        cancelable: true,
        clientX: 25,
        clientY: 25,
      }),
    );
    const input = shadow()?.querySelector<HTMLTextAreaElement>(".gf-issue-input");
    expect(input).not.toBeNull();
    expect(shadow()?.querySelector(".gf-issue-context")?.textContent).toContain("div.icon");
    expect(shadow()?.querySelector(".gf-issue-context")?.textContent).toContain(
      "React: ProductPage > Icon",
    );
    expect(shadow()?.querySelector(".gf-issue-context")?.textContent).toContain("Selector:");
    expect(shadow()?.querySelector(".gf-issue-context")?.textContent).not.toContain(
      "aside.underlying",
    );

    if (!input) throw new Error("Issue request field was not rendered");
    shadow()?.querySelector<HTMLButtonElement>(".gf-issue-primary")?.click();
    expect(input.getAttribute("aria-invalid")).toBe("true");
    expect(shadow()?.querySelector(".gf-issue-row")).toBeNull();
    input.value = "Align the icon\nand label";
    const shiftEnter = new KeyboardEvent("keydown", {
      key: "Enter",
      shiftKey: true,
      bubbles: true,
      cancelable: true,
      composed: true,
    });
    input.dispatchEvent(shiftEnter);
    expect(shiftEnter.defaultPrevented).toBe(false);
    expect(shadow()?.querySelector(".gf-issue-panel")?.classList).not.toContain("gf-hidden");
    input.dispatchEvent(
      new KeyboardEvent("keydown", {
        key: "Enter",
        bubbles: true,
        cancelable: true,
        composed: true,
      }),
    );
    expect(shadow()?.querySelector(".gf-issue-panel")?.classList).toContain("gf-hidden");
    expect(shadow()?.querySelector(".gf-issue-review-toggle")?.textContent).toContain("1");
    const savedIssues = Object.keys(localStorage)
      .find((key) => key.startsWith("guideframe:issues:v1:"))
      ?.toString();
    expect(savedIssues).toBeDefined();
    const savedIssue = JSON.parse(localStorage.getItem(savedIssues ?? "") ?? "[]")[0];
    expect(savedIssue.targetComponents).toEqual(["ProductPage", "Icon"]);
    expect(savedIssue.targetSelector).toContain("div");
    shadow()?.querySelector<HTMLButtonElement>(".gf-issue-review-toggle")?.click();
    expect(shadow()?.querySelector(".gf-issue-row strong")?.textContent).toBe(
      "Align the icon\nand label",
    );
    const removeAll = shadow()?.querySelector<HTMLButtonElement>(".gf-issue-remove-all");
    removeAll?.click();
    expect(shadow()?.querySelector(".gf-issue-clear-confirm")?.classList).not.toContain(
      "gf-hidden",
    );
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "Escape" }));
    expect(shadow()?.querySelector(".gf-issue-clear-confirm")?.classList).toContain("gf-hidden");
    expect(shadow()?.querySelector(".gf-issue-row")).not.toBeNull();

    removeAll?.click();
    shadow()?.querySelector<HTMLButtonElement>(".gf-issue-clear-cancel")?.click();
    expect(shadow()?.querySelector(".gf-issue-row")).not.toBeNull();
    removeAll?.click();
    shadow()?.querySelector<HTMLButtonElement>(".gf-issue-danger")?.click();
    expect(shadow()?.querySelector(".gf-issue-row")).toBeNull();
    expect(shadow()?.querySelector(".gf-issue-empty")?.textContent).toBe(
      "No issues saved for this page.",
    );
    expect(JSON.parse(localStorage.getItem(savedIssues ?? "") ?? "[]")).toEqual([]);

    instance.destroy();
  });

  it("keeps GuideFrame panel controls interactive during inspection", async () => {
    window.localStorage.removeItem("guideframe:panel");
    const instance = createGuideframe();
    window.dispatchEvent(new KeyboardEvent("keydown", { key: "g", metaKey: true, shiftKey: true }));
    await flush();
    const controls = Array.from(shadow()?.querySelectorAll<HTMLButtonElement>("button") ?? []);
    const inspectorToggle = controls.find((button) =>
      button.textContent?.includes("Geometry inspector"),
    );
    const gridToggle = controls.find((button) => button.textContent?.includes("Grid"));

    inspectorToggle?.click();
    await flush();
    expect(inspectorToggle?.getAttribute("aria-checked")).toBe("true");

    gridToggle?.click();
    await flush();
    expect(instance.isVisible()).toBe(false);
    expect(gridToggle?.getAttribute("aria-checked")).toBe("false");
    instance.destroy();
  });

  it("allows custom docks to control overlay modes through the instance API", async () => {
    window.localStorage.removeItem("guideframe:panel");
    const dock = document.createElement("nav");
    const dockButton = document.createElement("button");
    dock.append(dockButton);
    document.body.append(dock);
    const instance = createGuideframe({ rulers: true });
    const unregisterDock = instance.registerInteractiveElement(dock);
    instance.setRulersVisible(false);
    instance.setGuidesVisible(false);
    instance.setInspectorEnabled(true);
    await flush();

    expect(shadow()?.querySelector(".gf-ruler-x")?.classList).toContain("gf-hidden");
    expect(shadow()?.querySelector(".gf-guides-layer")?.classList).toContain("gf-hidden");
    expect(shadow()?.querySelector(".gf-inspector-layer")?.classList).not.toContain("gf-hidden");

    instance.setInspectorEnabled(false);
    instance.setAnnotationEnabled(true);
    await flush();
    expect(shadow()?.querySelector(".gf-inspector-layer")?.classList).not.toContain("gf-hidden");
    expect(document.documentElement.style.cursor).toBe("crosshair");
    const dockPointer = new PointerEvent("pointerdown", { bubbles: true, cancelable: true });
    dockButton.dispatchEvent(dockPointer);
    expect(dockPointer.defaultPrevented).toBe(false);
    instance.setAnnotationEnabled(false);
    unregisterDock();
    instance.destroy();
  });

  it("scopes the overlay to a container element", () => {
    const container = document.createElement("div");
    container.style.position = "relative";
    document.body.append(container);

    const instance = createGuideframe({ container, rulers: true });
    expect(container.querySelector(`[${ROOT_ATTRIBUTE}]`)).not.toBeNull();
    expect(
      (shadow()?.querySelector(".gf-root") as HTMLElement).style.getPropertyValue("--gf-position"),
    ).toBe("absolute");
    instance.destroy();
    expect(container.querySelector(`[${ROOT_ATTRIBUTE}]`)).toBeNull();
  });

  it("returns an inert instance in production", () => {
    const original = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    const instance = createGuideframe();
    expect(root()).toBeNull();
    expect(instance.isVisible()).toBe(false);
    expect(() => instance.destroy()).not.toThrow();
    process.env.NODE_ENV = original;
  });

  it("can be forced on in production", () => {
    const original = process.env.NODE_ENV;
    process.env.NODE_ENV = "production";
    const instance = createGuideframe({ forceVisibleInProduction: true });
    expect(root()).not.toBeNull();
    instance.destroy();
    process.env.NODE_ENV = original;
  });

  it("survives update() with new options", async () => {
    const instance = createGuideframe({ activeBreakpoint: "desktop" });
    instance.update({ activeBreakpoint: "mobile" });
    await flush();
    expect(shadow()?.querySelectorAll(".gf-column")).toHaveLength(4);
    instance.destroy();
  });

  it("ignores update() after destroy", () => {
    const instance = createGuideframe();
    instance.destroy();
    expect(() => instance.update({ activeBreakpoint: "mobile" })).not.toThrow();
  });

  it("does not rebuild columns when only the colour changes", async () => {
    const instance = createGuideframe();
    const firstColumn = shadow()?.querySelector(".gf-column");
    instance.update({ color: "blue" });
    await flush();
    expect(shadow()?.querySelector(".gf-column")).toBe(firstColumn);
    instance.destroy();
  });
});
