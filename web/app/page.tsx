import { AlignDiagram, MeasureDiagram } from "@/components/feature-diagrams";
import GettingStartedTabs from "@/components/getting-started-tabs";
import GridToggleButton from "@/components/grid-toggle-button";
import InstallCommand from "@/components/install-command";
import InteractionReference from "@/components/interaction-reference";
import LaunchFilm from "@/components/launch-film";
import PageDemo from "@/components/page-demo";
import TrackableOutboundLink from "@/components/trackable-outbound-link";

const repositoryUrl = "https://github.com/Dinil-Thilakarathne/guide-frame";

const handoff = `# GuideFrame review: /

## GF-001 · gf-my1arb2a-2
Request: Keep this heading to two lines on tablets.
Target: h1
Selector: h1
Observed: 929.3 × 146.9 CSS px · 1280 × 800 viewport
Viewport: 1280 × 800 CSS px at 1×

## GF-002 · gf-my1arbm8-3
Request: Align the top of this heading with the tabs.
Target: h2
Selector: section#setup > div:nth-of-type(1) > h2
Observed: 357.3 × 90 CSS px · 1280 × 800 viewport
Viewport: 1280 × 800 CSS px at 1×

Verify each change in the running UI at the recorded viewport.`;

const boundaries = [
  {
    title: "Your styles",
    description:
      "The overlay lives in a shadow root. Your CSS can’t change it, and it can’t shift your layout.",
  },
  {
    title: "Your production build",
    description:
      "It stays off when NODE_ENV is production, unless you ask for it as this page does.",
  },
  {
    title: "Your data",
    description:
      "Guides and notes stay in this browser’s local storage. Notes never record page text, form values, or HTML.",
  },
];

function SectionHeading({ children }: { children: React.ReactNode }) {
  return (
    <h2 className="text-foreground-main font-helvetica-neue text-3xl leading-tight tracking-[-0.03em] text-balance md:text-4xl">
      {children}
    </h2>
  );
}

function HeaderLink({
  href,
  label,
  children,
}: {
  href: string;
  label: string;
  children: React.ReactNode;
}) {
  return (
    <TrackableOutboundLink
      href={href}
      analyticsLabel={label}
      className="hover:text-foreground-main focus-ring rounded transition-colors"
    >
      {children}
    </TrackableOutboundLink>
  );
}

export default function Page() {
  return (
    <>
      <header className="page-grid pt-8">
        <div className="col-span-full flex items-center justify-between gap-6">
          <p className="text-foreground-main font-helvetica-neue text-lg font-medium tracking-tight">
            GuideFrame
          </p>
          <nav aria-label="Main" className="flex gap-5 text-sm">
            <a
              href="#setup"
              className="hover:text-foreground-main focus-ring rounded transition-colors"
            >
              Setup
            </a>
            <a
              href="#shortcuts"
              className="hover:text-foreground-main focus-ring rounded transition-colors"
            >
              Shortcuts
            </a>
            <HeaderLink href={repositoryUrl} label="github">
              GitHub
            </HeaderLink>
          </nav>
        </div>
      </header>

      <main className="flex flex-col gap-28 pt-16 pb-24 md:gap-40 md:pt-24">
        <div className="flex flex-col gap-14 md:gap-20">
          <section className="page-grid gap-y-8">
            <h1 className="text-foreground-main font-helvetica-neue col-span-full text-[2.625rem] leading-[1.02] tracking-[-0.045em] text-balance sm:text-6xl lg:col-span-10 lg:text-7xl">
              Layout grids, rulers and guides for your running app
            </h1>
            <p className="col-span-full max-w-[56ch] text-lg leading-8 text-pretty md:col-span-6 lg:col-span-7">
              GuideFrame draws over the real page, so you can check spacing
              where it actually renders. Measure what’s off, leave a note on it,
              and hand the fix to a teammate or a coding agent.
            </p>
            <div className="col-span-full flex flex-col gap-3 sm:flex-row sm:items-center">
              <GridToggleButton />
              <InstallCommand section="hero" />
            </div>
          </section>

          <div className="page-grid">
            <div className="col-span-full">
              <LaunchFilm />
            </div>
          </div>

          <section className="flex flex-col gap-8" aria-labelledby="demo-title">
            <div className="page-grid">
              <div className="col-span-full flex flex-col gap-3 md:col-span-6 lg:col-span-7">
                <h2
                  id="demo-title"
                  className="text-foreground-main font-helvetica-neue text-3xl leading-tight tracking-[-0.03em] md:text-4xl"
                >
                  Try it on this page
                </h2>
                <p className="max-w-[56ch] leading-7 text-pretty">
                  GuideFrame is already running here, set to the same 12 columns
                  this page is built on.
                </p>
              </div>
            </div>
            <PageDemo />
          </section>
        </div>

        <section className="page-grid gap-y-12">
          <div className="col-span-full flex flex-col gap-5 lg:col-span-7">
            <div className="border-border overflow-hidden rounded-2xl border">
              <AlignDiagram />
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-foreground-main text-xl font-medium">
                Line things up
              </h2>
              <p className="max-w-[52ch] leading-7">
                Drag guides from the rulers. They snap to element edges, grid
                columns and each other, and they’re still there after a reload.
              </p>
            </div>
          </div>
          <div className="col-span-full flex flex-col gap-5 lg:col-span-5">
            <div className="border-border overflow-hidden rounded-2xl border">
              <MeasureDiagram />
            </div>
            <div className="flex flex-col gap-2">
              <h2 className="text-foreground-main text-xl font-medium">
                Read the real numbers
              </h2>
              <p className="max-w-[52ch] leading-7">
                Point at an element for its size and padding. Pin it to compare
                its gaps and edges with anything else.
              </p>
            </div>
          </div>
        </section>

        <section className="page-grid items-center gap-y-10">
          <div className="col-span-full flex flex-col gap-4 lg:col-span-5">
            <SectionHeading>Point at the problem, copy the fix</SectionHeading>
            <p className="max-w-[48ch] leading-7">
              Click an element and write what should change. GuideFrame adds the
              selector, the measured size and the viewport. In React development
              builds, it adds the component names too.
            </p>
            <p className="max-w-[48ch] leading-7">
              Copy gives you Markdown that you can paste into an issue, a pull
              request or a coding agent.
            </p>
          </div>
          <figure className="col-span-full min-w-0 overflow-hidden rounded-2xl bg-[#1c1c1f] lg:col-span-7">
            <figcaption className="border-b border-white/10 px-5 py-3 text-sm text-white/70">
              Two notes taken on this page, without the component names
            </figcaption>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-6 whitespace-pre-wrap text-white/90">
              {handoff}
            </pre>
          </figure>
        </section>

        <section id="setup" className="page-grid scroll-mt-10 gap-y-8">
          <div className="col-span-full flex flex-col gap-4 lg:col-span-4">
            <SectionHeading>Add it once, near the root</SectionHeading>
            <p className="max-w-[44ch] leading-7">
              Use the React package for React and Next.js. The core package
              works with Svelte, Vue, Astro or plain JavaScript.
            </p>
          </div>
          <div className="col-span-full min-w-0 lg:col-span-7 lg:col-start-6">
            <GettingStartedTabs />
          </div>
        </section>

        <section className="page-grid gap-y-8">
          <div className="col-span-full lg:col-span-4">
            <SectionHeading>What it leaves alone</SectionHeading>
          </div>
          <dl className="col-span-full flex flex-col lg:col-span-7 lg:col-start-6">
            {boundaries.map((boundary) => (
              <div
                key={boundary.title}
                className="border-border grid gap-1 border-t py-5 md:grid-cols-[12rem_1fr] md:gap-6"
              >
                <dt className="text-foreground-main font-medium">
                  {boundary.title}
                </dt>
                <dd className="leading-7">{boundary.description}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="shortcuts" className="page-grid scroll-mt-10 gap-y-8">
          <div className="col-span-full lg:col-span-4">
            <SectionHeading>Shortcuts and gestures</SectionHeading>
          </div>
          <div className="col-span-full lg:col-span-7 lg:col-start-6">
            <InteractionReference />
          </div>
        </section>
      </main>

      <footer className="page-grid pb-24">
        <div className="border-border col-span-full flex flex-col gap-8 border-t pt-8 md:flex-row md:items-center md:justify-between">
          <InstallCommand section="footer" />
          <div className="flex flex-wrap gap-x-5 gap-y-2 text-sm">
            <HeaderLink href={repositoryUrl} label="github_footer">
              GitHub
            </HeaderLink>
            <HeaderLink
              href="https://www.npmjs.com/package/@guideframe/react"
              label="npm"
            >
              React package
            </HeaderLink>
            <HeaderLink
              href="https://www.npmjs.com/package/@guideframe/core"
              label="npm_core"
            >
              Core package
            </HeaderLink>
            <span>© 2026 Dinil Thilakarathne</span>
          </div>
        </div>
      </footer>
    </>
  );
}
