"use client";

import { useGuideframe } from "@guideframe/react";
import { createContext, useContext } from "react";

type GuideframeControls = Pick<
  ReturnType<typeof useGuideframe>,
  | "visible"
  | "setVisible"
  | "setInspectorEnabled"
  | "setAnnotationEnabled"
  | "registerInteractiveElement"
>;

const GuideframeContext = createContext<GuideframeControls | null>(null);

/**
 * Runs one GuideFrame overlay for the whole page. The column settings mirror
 * the `page-grid` utility in globals.css, so the overlay lines up with the
 * layout. Change both together.
 */
export function GuideframeProvider({
  children,
}: {
  children: React.ReactNode;
}) {
  const guideframe = useGuideframe({
    columns: { desktop: 12, tablet: 8, mobile: 4 },
    gutter: { desktop: 24, tablet: 24, mobile: 16 },
    margin: { desktop: 24, tablet: 24, mobile: 16 },
    maxWidth: 1168,
    opacity: 0.08,
    defaultVisible: false,
    forceVisibleInProduction: true,
    rulers: true,
    // The toolbar is wider than a phone screen, so leave it off there.
    toolbar:
      typeof window !== "undefined" &&
      window.matchMedia("(min-width: 640px)").matches,
  });

  return (
    <GuideframeContext.Provider value={guideframe}>
      {children}
    </GuideframeContext.Provider>
  );
}

export function useGuideframeControls() {
  const controls = useContext(GuideframeContext);
  if (!controls) {
    throw new Error(
      "useGuideframeControls must be used inside GuideframeProvider.",
    );
  }
  return controls;
}
