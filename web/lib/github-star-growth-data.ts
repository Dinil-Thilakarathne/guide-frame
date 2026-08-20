export type StarGrowthPoint = {
  date: string;
  value: number;
};

export type StarGrowthSeries = {
  data: StarGrowthPoint[];
  endDate: string;
  growth: number;
  startDate: string;
};

export function buildStarGrowthSeries({
  starredAt,
  days,
  end = new Date(),
}: {
  starredAt: string[];
  days: number;
  end?: Date;
}): StarGrowthSeries {
  if (!Number.isInteger(days) || days < 1) {
    throw new Error("Star growth range must contain at least one day.");
  }

  const rangeEnd = new Date(end);
  rangeEnd.setUTCHours(0, 0, 0, 0);
  const rangeStart = new Date(rangeEnd);
  rangeStart.setUTCDate(rangeStart.getUTCDate() - (days - 1));

  const startDate = rangeStart.toISOString().slice(0, 10);
  const endDate = rangeEnd.toISOString().slice(0, 10);
  const dailyGrowth = new Map<string, number>();
  let runningTotal = 0;

  for (const timestamp of starredAt) {
    const date = timestamp.slice(0, 10);
    if (date < startDate) {
      runningTotal += 1;
    } else if (date <= endDate) {
      dailyGrowth.set(date, (dailyGrowth.get(date) ?? 0) + 1);
    }
  }

  const data: StarGrowthPoint[] = [];
  const date = new Date(rangeStart);

  while (date <= rangeEnd) {
    const day = date.toISOString().slice(0, 10);
    runningTotal += dailyGrowth.get(day) ?? 0;
    data.push({ date: day, value: runningTotal });
    date.setUTCDate(date.getUTCDate() + 1);
  }

  return {
    data,
    endDate,
    growth: starredAt.filter((timestamp) => {
      const date = timestamp.slice(0, 10);
      return date >= startDate && date <= endDate;
    }).length,
    startDate,
  };
}
