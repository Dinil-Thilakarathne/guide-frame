"use client";

import { PlayIcon } from "@hugeicons/core-free-icons";
import { HugeiconsIcon } from "@hugeicons/react";
import posthog from "posthog-js";
import { useEffect, useRef, useState } from "react";
import { useGuideframeControls } from "@/components/guideframe-provider";
import Button from "@/components/ui/button";

/** Nothing but the poster loads until someone presses play. */
export default function LaunchFilm() {
  const frameRef = useRef<HTMLDivElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const [started, setStarted] = useState(false);
  const { registerInteractiveElement } = useGuideframeControls();

  // Inspecting and annotating pause page clicks. Keep the player usable.
  useEffect(() => {
    if (!frameRef.current) return;
    return registerInteractiveElement(frameRef.current);
  }, [registerInteractiveElement]);

  function start() {
    setStarted(true);
    videoRef.current?.focus();
    videoRef.current?.play().catch(() => {
      // The native controls are showing, so playback can still be started there.
    });
    posthog.capture("landing_film_played", {
      page_name: "guideframe_landing_page",
    });
  }

  return (
    <div
      ref={frameRef}
      className="border-border relative aspect-video overflow-hidden rounded-2xl border"
    >
      <video
        ref={videoRef}
        className="size-full"
        width={1920}
        height={1080}
        poster="/film/poster.webp"
        preload="none"
        playsInline
        controls={started}
        tabIndex={started ? 0 : -1}
        aria-label="GuideFrame in one minute: a layout grid finds a 16px gap that should be 24px"
      >
        <source
          src="/film/guideframe.webm"
          type='video/webm; codecs="av01.0.09M.08, opus"'
        />
        <source src="/film/guideframe.mp4" type="video/mp4" />
        <track
          kind="captions"
          src="/film/captions.vtt"
          srcLang="en"
          label="English"
        />
      </video>
      {started ? null : (
        <Button
          type="button"
          onClick={start}
          className="absolute bottom-3 left-3 sm:bottom-6 sm:left-6"
        >
          <HugeiconsIcon icon={PlayIcon} size={16} aria-hidden="true" />
          Watch the film, 1 min
        </Button>
      )}
    </div>
  );
}
