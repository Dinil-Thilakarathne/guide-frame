import LineChart from "@/components/charts/line-chart";
import TrackableOutboundLink from "@/components/trackable-outbound-link";
import {
  type GithubStarGrowth,
  getGithubStarGrowth,
} from "@/lib/github-star-growth";

function GithubStarGrowthView({ growth }: { growth: GithubStarGrowth }) {
  return (
    <section
      aria-labelledby="github-star-growth-title"
      className="border-border bg-background w-full overflow-hidden rounded-2xl border"
    >
      <header className="border-border flex flex-col gap-4 border-b p-5 sm:flex-row sm:items-center sm:justify-between sm:p-6">
        <div className="flex flex-col gap-1">
          <h2
            className="text-foreground-main text-xl leading-normal font-semibold"
            id="github-star-growth-title"
          >
            GitHub star growth
          </h2>
          <p className="text-sm">{growth.nameWithOwner} · past 7 days</p>
        </div>
        <TrackableOutboundLink
          analyticsLabel="github_star_growth"
          className="focus-ring border-border text-foreground-main hover:bg-hover-state w-fit rounded-lg border px-3 py-1.5 text-sm font-medium transition-colors duration-300"
          href={growth.url}
        >
          Open repository ↗
        </TrackableOutboundLink>
      </header>

      <dl className="border-border grid grid-cols-2 border-b">
        <div className="border-border flex min-w-0 flex-col gap-1 border-r px-5 py-4 sm:px-6">
          <dt className="truncate text-xs">Current stars</dt>
          <dd className="text-foreground-main text-2xl font-medium tabular-nums">
            {growth.currentStars}
          </dd>
        </div>
        <div className="flex min-w-0 flex-col gap-1 px-5 py-4 sm:px-6">
          <dt className="truncate text-xs">Gained this week</dt>
          <dd className="text-foreground-main text-2xl font-medium tabular-nums">
            +{growth.growth}
          </dd>
        </div>
      </dl>

      <figure className="px-2 pt-5 pb-2 sm:px-4 sm:pt-7">
        <LineChart data={growth.data} />
        <figcaption className="sr-only">
          Cumulative GitHub stars for {growth.nameWithOwner} from{" "}
          {growth.startDate} through {growth.endDate}.
        </figcaption>
      </figure>

      <footer className="border-border border-t px-5 py-3 text-xs sm:px-6">
        Live GitHub stars · refreshed every six hours
      </footer>
    </section>
  );
}

export default async function GithubStarGrowthWidget() {
  const growth = await getGithubStarGrowth().catch((error) => {
    console.error("Unable to load GitHub star growth:", error);
    return null;
  });

  return growth ? <GithubStarGrowthView growth={growth} /> : null;
}
