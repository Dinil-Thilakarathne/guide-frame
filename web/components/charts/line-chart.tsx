"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useMemo, useState } from "react";
import type { StarGrowthPoint } from "@/lib/github-star-growth-data";

const WIDTH = 720;
const HEIGHT = 260;
const MARGIN = { top: 28, right: 24, bottom: 42, left: 24 };
const INNER_WIDTH = WIDTH - MARGIN.left - MARGIN.right;
const INNER_HEIGHT = HEIGHT - MARGIN.top - MARGIN.bottom;

const fullDate = new Intl.DateTimeFormat("en", {
  weekday: "short",
  month: "short",
  day: "numeric",
});

const shortDate = new Intl.DateTimeFormat("en", {
  month: "short",
  day: "numeric",
});

function parseDate(date: string) {
  return new Date(`${date}T00:00:00.000Z`);
}

export default function LineChart({ data }: { data: StarGrowthPoint[] }) {
  const gradientId = useId();
  const reduceMotion = useReducedMotion();
  const [activeIndex, setActiveIndex] = useState<number | null>(null);

  const chart = useMemo(() => {
    const values = data.map((point) => point.value);
    const min = Math.min(...values);
    const max = Math.max(...values);
    const range = Math.max(1, max - min);
    const padding = Math.max(1, Math.ceil(range * 0.15));
    const yMin = Math.max(0, min - padding);
    const yMax = max + padding;
    const yRange = Math.max(1, yMax - yMin);
    const points = data.map((point, index) => ({
      ...point,
      x:
        MARGIN.left +
        (data.length > 1 ? (index / (data.length - 1)) * INNER_WIDTH : 0),
      y:
        MARGIN.top +
        INNER_HEIGHT -
        ((point.value - yMin) / yRange) * INNER_HEIGHT,
    }));

    return {
      points,
      path: points
        .map(
          (point, index) =>
            `${index === 0 ? "M" : "L"}${point.x.toFixed(2)},${point.y.toFixed(2)}`,
        )
        .join(" "),
      yMax,
      yMin,
    };
  }, [data]);

  const activePoint = activeIndex === null ? null : chart.points[activeIndex];
  const labelIndexes = [0, Math.floor((data.length - 1) / 2), data.length - 1];

  function updateFromPointer(clientX: number, element: HTMLButtonElement) {
    const bounds = element.getBoundingClientRect();
    const pointerX = ((clientX - bounds.left) / bounds.width) * WIDTH;
    const progress = Math.min(
      1,
      Math.max(0, (pointerX - MARGIN.left) / INNER_WIDTH),
    );
    setActiveIndex(Math.round(progress * (data.length - 1)));
  }

  if (data.length === 0) return null;

  return (
    <button
      aria-label={
        activePoint
          ? `${fullDate.format(parseDate(activePoint.date))}: ${activePoint.value} stars. Use the left and right arrow keys to inspect daily values.`
          : "Repository stars over the past 7 days. Use the left and right arrow keys to inspect daily values."
      }
      className="focus-ring relative w-full touch-none rounded-lg outline-none"
      onBlur={() => setActiveIndex(null)}
      onKeyDown={(event) => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        event.preventDefault();
        const direction = event.key === "ArrowRight" ? 1 : -1;
        setActiveIndex((current) =>
          Math.min(data.length - 1, Math.max(0, (current ?? 0) + direction)),
        );
      }}
      onPointerLeave={() => setActiveIndex(null)}
      onPointerMove={(event) =>
        updateFromPointer(event.clientX, event.currentTarget)
      }
      type="button"
    >
      <svg
        aria-hidden="true"
        className="h-auto w-full"
        viewBox={`0 0 ${WIDTH} ${HEIGHT}`}
      >
        <defs>
          <linearGradient id={gradientId} x1="0" x2="1">
            <stop
              offset="0"
              stopColor="var(--foreground-main)"
              stopOpacity="0.35"
            />
            <stop offset="0.12" stopColor="var(--foreground-main)" />
            <stop offset="0.88" stopColor="var(--foreground-main)" />
            <stop
              offset="1"
              stopColor="var(--foreground-main)"
              stopOpacity="0.35"
            />
          </linearGradient>
        </defs>

        {[0, 0.5, 1].map((progress) => {
          const y = MARGIN.top + INNER_HEIGHT * progress;
          const value = Math.round(
            chart.yMax - (chart.yMax - chart.yMin) * progress,
          );
          return (
            <g key={progress}>
              <line
                stroke="var(--border)"
                strokeDasharray="3 5"
                x1={MARGIN.left}
                x2={WIDTH - MARGIN.right}
                y1={y}
                y2={y}
              />
              <text
                fill="var(--foreground-secondary)"
                fontSize="11"
                textAnchor="end"
                x={WIDTH - MARGIN.right}
                y={y - 7}
              >
                {value}
              </text>
            </g>
          );
        })}

        <motion.path
          animate={{ opacity: 1, pathLength: 1 }}
          d={chart.path}
          fill="none"
          initial={reduceMotion ? false : { opacity: 0, pathLength: 0 }}
          stroke={`url(#${gradientId})`}
          strokeLinecap="round"
          strokeLinejoin="round"
          strokeWidth="2.25"
          transition={{ duration: 1, ease: [0.23, 1, 0.32, 1] }}
        />

        {activePoint ? (
          <g>
            <line
              stroke="var(--foreground-secondary)"
              strokeDasharray="2 4"
              x1={activePoint.x}
              x2={activePoint.x}
              y1={MARGIN.top}
              y2={MARGIN.top + INNER_HEIGHT}
            />
            <circle
              cx={activePoint.x}
              cy={activePoint.y}
              fill="var(--background)"
              r="4"
              stroke="var(--foreground-main)"
              strokeWidth="2"
            />
          </g>
        ) : null}

        {labelIndexes.map((index) => {
          const point = chart.points[index];
          if (!point) return null;
          return (
            <text
              fill="var(--foreground-secondary)"
              fontSize="11"
              key={point.date}
              textAnchor={
                index === 0
                  ? "start"
                  : index === data.length - 1
                    ? "end"
                    : "middle"
              }
              x={point.x}
              y={HEIGHT - 10}
            >
              {shortDate.format(parseDate(point.date))}
            </text>
          );
        })}
      </svg>

      {activePoint ? (
        <div
          className="border-border bg-background pointer-events-none absolute top-2 z-10 min-w-28 -translate-x-1/2 rounded-lg border px-3 py-2 shadow-sm-custom"
          style={{ left: `${(activePoint.x / WIDTH) * 100}%` }}
        >
          <p className="text-foreground-secondary text-xs">
            {fullDate.format(parseDate(activePoint.date))}
          </p>
          <p className="text-foreground-main mt-1 text-sm font-medium tabular-nums">
            {activePoint.value} stars
          </p>
        </div>
      ) : null}
    </button>
  );
}
