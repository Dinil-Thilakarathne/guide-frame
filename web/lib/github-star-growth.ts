import "server-only";

import {
  buildStarGrowthSeries,
  type StarGrowthPoint,
} from "@/lib/github-star-growth-data";

const GITHUB_GRAPHQL_URL = "https://api.github.com/graphql";
const REPOSITORY = "Dinil-Thilakarathne/guide-frame";
const REVALIDATE_SECONDS = 21_600;

const repositoryStarsQuery = `
  query RepositoryStars($owner: String!, $name: String!, $after: String) {
    repository(owner: $owner, name: $name) {
      nameWithOwner
      stargazerCount
      url
      stargazers(
        first: 100
        after: $after
        orderBy: { field: STARRED_AT, direction: ASC }
      ) {
        edges { starredAt }
        pageInfo { endCursor hasNextPage }
      }
    }
  }
`;

type RepositoryStarsResponse = {
  data?: {
    repository: {
      nameWithOwner: string;
      stargazerCount: number;
      url: string;
      stargazers: {
        edges: Array<{ starredAt: string }>;
        pageInfo: { endCursor: string | null; hasNextPage: boolean };
      };
    } | null;
  };
  errors?: Array<{ message: string }>;
};

type RepositoryStars = NonNullable<
  NonNullable<RepositoryStarsResponse["data"]>["repository"]
>;

export type GithubStarGrowth = {
  currentStars: number;
  data: StarGrowthPoint[];
  endDate: string;
  growth: number;
  nameWithOwner: string;
  startDate: string;
  url: string;
};

export async function getGithubStarGrowth(): Promise<GithubStarGrowth> {
  const token = process.env.GITHUB_PAT;
  if (!token) {
    throw new Error("GitHub star growth requires GITHUB_PAT.");
  }

  const [owner, name] = REPOSITORY.split("/");
  const starredAt: string[] = [];
  let cursor: string | null = null;
  let repository: RepositoryStars | null = null;

  do {
    const response = await fetch(GITHUB_GRAPHQL_URL, {
      method: "POST",
      headers: {
        Accept: "application/vnd.github+json",
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
        "User-Agent": "guide-frame-site",
      },
      body: JSON.stringify({
        query: repositoryStarsQuery,
        variables: { after: cursor, name, owner },
      }),
      next: { revalidate: REVALIDATE_SECONDS },
    });

    if (!response.ok) {
      throw new Error(`GitHub star request failed with ${response.status}.`);
    }

    const payload = (await response.json()) as RepositoryStarsResponse;
    if (payload.errors?.length || !payload.data?.repository) {
      throw new Error("GitHub returned an invalid stargazer response.");
    }

    repository = payload.data.repository;
    starredAt.push(
      ...repository.stargazers.edges.map((edge) => edge.starredAt),
    );
    cursor = repository.stargazers.pageInfo.endCursor;
    if (!repository.stargazers.pageInfo.hasNextPage) break;
  } while (cursor);

  if (!repository) {
    throw new Error("GitHub returned no repository star data.");
  }

  return {
    ...buildStarGrowthSeries({ starredAt, days: 7 }),
    currentStars: repository.stargazerCount,
    nameWithOwner: repository.nameWithOwner,
    url: repository.url,
  };
}
