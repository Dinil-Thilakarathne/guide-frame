"use client";

import posthog from "posthog-js";
import { useEffect, useRef } from "react";
import { useGuideframeControls } from "@/components/guideframe-provider";
import Button from "@/components/ui/button";
import { cn } from "@/lib/utils";

function Step({
  title,
  children,
  action,
  onAction,
  pressed,
  needsMouse,
}: {
  title: string;
  children: React.ReactNode;
  action: string;
  onAction: () => void;
  pressed?: boolean;
  /** Hidden on touch screens, where these modes pause taps and need Esc to exit. */
  needsMouse?: boolean;
}) {
  return (
    <li
      className={cn(
        "border-border flex flex-col items-start gap-3 border-t pt-4",
        needsMouse && "max-sm:hidden pointer-coarse:hidden",
      )}
    >
      <div className="flex flex-col gap-1">
        <h3 className="text-foreground-main font-medium">{title}</h3>
        <p className="text-sm leading-6">{children}</p>
      </div>
      <Button
        type="button"
        size="sm"
        variant="outlined"
        aria-pressed={pressed}
        className="mt-auto"
        onClick={onAction}
      >
        {action}
      </Button>
    </li>
  );
}

export default function PageDemo() {
  const {
    visible,
    setVisible,
    setInspectorEnabled,
    setAnnotationEnabled,
    registerInteractiveElement,
  } = useGuideframeControls();
  const controlsRef = useRef<HTMLDivElement>(null);

  // Inspecting and annotating pause page clicks. Keep these controls usable.
  useEffect(() => {
    if (!controlsRef.current) return;
    return registerInteractiveElement(controlsRef.current);
  }, [registerInteractiveElement]);

  function track(step: string) {
    posthog.capture("landing_demo_step", {
      page_name: "guideframe_landing_page",
      step,
    });
  }

  return (
    <div ref={controlsRef} className="page-grid gap-y-8">
      <ol className="col-span-full grid gap-6 md:grid-cols-3">
        <Step
          title="Turn on the grid"
          action={visible ? "Hide grid" : "Show grid"}
          pressed={visible}
          onAction={() => {
            setVisible(!visible);
            track("grid");
          }}
        >
          See the columns, then drag a guide out of either ruler. It snaps to
          nearby edges.
        </Step>
        <Step
          title="Measure a gap"
          needsMouse
          action="Start inspecting"
          onAction={() => {
            setInspectorEnabled(true);
            track("inspect");
          }}
        >
          Click any element to pin it, then point at another. Press Esc to
          leave.
        </Step>
        <Step
          title="Leave a note"
          needsMouse
          action="Start annotating"
          onAction={() => {
            setAnnotationEnabled(true);
            track("annotate");
          }}
        >
          Click whatever looks wrong and say what should change. Then copy your
          notes from the toolbar.
        </Step>
      </ol>
      <p className="col-span-full hidden text-sm leading-6 max-sm:block pointer-coarse:block">
        Measuring and leaving notes need a mouse and keyboard. Open this page on
        a computer to try them.
      </p>
    </div>
  );
}
