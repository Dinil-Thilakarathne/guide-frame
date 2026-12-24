"use client";

import posthog from "posthog-js";
import { useGuideframeControls } from "@/components/guideframe-provider";
import Button from "@/components/ui/button";

export default function GridToggleButton() {
  const { visible, setVisible } = useGuideframeControls();

  return (
    <Button
      type="button"
      size="lg"
      aria-keyshortcuts="Meta+G Control+G"
      aria-pressed={visible}
      onClick={() => {
        setVisible(!visible);
        posthog.capture("landing_demo_toggled", {
          page_name: "guideframe_landing_page",
          trigger: "hero_button",
        });
      }}
    >
      {visible ? "Hide the grid" : "Show the grid on this page"}
    </Button>
  );
}
