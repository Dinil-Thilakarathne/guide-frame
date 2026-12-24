"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { createGuideframe } from "@guideframe/core";
import type { Guide, GuideframeInstance, GuideframeOptions } from "@guideframe/core";
import type { SnapOptions } from "@guideframe/core";
import { withReactElementContext } from "./react-element-context";

/**
 * Imperative escape hatch for apps that want to drive the overlay from their
 * own UI (a settings panel, a toolbar button) instead of rendering
 * `<GuideframeGrid />`. Returns live visibility and guide state.
 */
export function useGuideframe(options: GuideframeOptions = {}) {
  const instanceRef = useRef<GuideframeInstance | null>(null);
  const registeredElementsRef = useRef(new Map<Element, { dispose: () => void }>());
  const optionsRef = useRef(options);
  optionsRef.current = options;

  const [visible, setVisibleState] = useState(options.visible ?? options.defaultVisible ?? true);
  const [guides, setGuidesState] = useState<Guide[]>(options.defaultGuides ?? []);
  useEffect(() => {
    const instance = createGuideframe(
      withReactElementContext({
        ...optionsRef.current,
        onVisibleChange: (next) => {
          setVisibleState(next);
          optionsRef.current.onVisibleChange?.(next);
        },
        onGuidesChange: (next) => {
          setGuidesState(next);
          optionsRef.current.onGuidesChange?.(next);
        },
      }),
    );
    instanceRef.current = instance;
    for (const [element, registration] of registeredElementsRef.current) {
      registration.dispose = instance.registerInteractiveElement(element);
    }
    setVisibleState(instance.isVisible());
    setGuidesState(instance.getGuides());

    return () => {
      for (const registration of registeredElementsRef.current.values()) registration.dispose();
      registeredElementsRef.current.clear();
      instance.destroy();
      instanceRef.current = null;
    };
  }, []);

  const registerInteractiveElement = useCallback((element: Element) => {
    registeredElementsRef.current.get(element)?.dispose();
    const registration = { dispose: () => {} };
    registeredElementsRef.current.set(element, registration);
    if (instanceRef.current) {
      registration.dispose = instanceRef.current.registerInteractiveElement(element);
    }
    return () => {
      if (registeredElementsRef.current.get(element) !== registration) return;
      registration.dispose();
      registeredElementsRef.current.delete(element);
    };
  }, []);

  return {
    visible,
    guides,
    setVisible: (next: boolean) => instanceRef.current?.setVisible(next),
    setRulersVisible: (next: boolean) => instanceRef.current?.setRulersVisible(next),
    setGuidesVisible: (next: boolean) => instanceRef.current?.setGuidesVisible(next),
    setInspectorEnabled: (next: boolean) => instanceRef.current?.setInspectorEnabled(next),
    setAnnotationEnabled: (next: boolean) => instanceRef.current?.setAnnotationEnabled(next),
    setSnapOptions: (next: Partial<Pick<SnapOptions, "elements" | "columns" | "guides">>) =>
      instanceRef.current?.setSnapOptions(next),
    registerInteractiveElement,
    setGuides: (next: Guide[]) => instanceRef.current?.setGuides(next),
    clearGuides: () => instanceRef.current?.clearGuides(),
  };
}
