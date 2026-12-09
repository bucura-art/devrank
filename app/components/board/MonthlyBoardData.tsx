import { cacheLife } from "next/cache";
import BoardTemp, { type BoardEntry } from "./BoardTemp";
import BoardData from "./BoardData";
import MonthlyBoardDate, { getCurrentMonthRange } from "./MonthlyBoardDate";
import { getSourceEntries } from "./boardDataSource";
import { calculateCurrentStreak } from "./githubContributionStreaks";

const GRAPHQL_URL = "https://api.github.com/graphql";
const BATCH_SIZE = 16;

type GitHubUserResult = {
  login: string;
  name: string | null;
  url: string;
  avatarUrl: string;
  contributionsCollection: {
    contributionCalendar: { totalContributions: number };
  };
  currentStreak: {
    contributionCalendar: {
      weeks: Array<{
        contributionDays: Array<{ date: string; contributionCount: number }>;
      }>;
    };
  };
};

type GitHubResponse = {
  data?: Record<string, GitHubUserResult | null>;
  errors?: Array<{ message: string }>;
};

type MonthlyBoardEntry = BoardEntry & { currentStreak: number };

function chunk<T>(values: T[], size: number) {
  const batches: T[][] = [];
  for (let index = 0; index < values.length; index += size) {
    batches.push(values.slice(index, index + size));
  }
  return batches;
}

async function getMonthlyEntries(month: string): Promise<{ entries: MonthlyBoardEntry[]; updatedAt: string }> {
  "use cache";
  cacheLife("hours");

  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Set GITHUB_TOKEN to load monthly GitHub contributions.");

  const [year, monthNumber] = month.split("-").map(Number);
  const from = new Date(Date.UTC(year, monthNumber - 1, 1) - 2 * 60 * 60 * 1000).toISOString();
  const to = new Date().toISOString();
  const { entries: roster } = await getSourceEntries();
  const candidates = [...new Map(roster.map((entry) => [entry.username, entry])).values()]
    .filter((entry) => /^[A-Za-z0-9-]+$/.test(entry.username));

  const batches = chunk(candidates, BATCH_SIZE);
  const results = await Promise.all(
    batches.map(async (batch) => {
      const loginVariables = batch.map((_, index) => `$login${index}: String!`).join(", ");
      const aliases = batch
        .map((_, index) => `user${index}: user(login: $login${index}) {
          login name url avatarUrl(size: 80)
          contributionsCollection(from: $from, to: $to) {
            contributionCalendar { totalContributions }
          }
          currentStreak: contributionsCollection {
            contributionCalendar {
              weeks { contributionDays { date contributionCount } }
            }
          }
        }`)
        .join("\n");
      const variables: Record<string, string> = { from, to };
      batch.forEach((entry, index) => {
        variables[`login${index}`] = entry.username;
      });

      const response = await fetch(GRAPHQL_URL, {
        method: "POST",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          query: `query MonthlyContributions($from: DateTime!, $to: DateTime!, ${loginVariables}) { ${aliases} }`,
          variables,
        }),
      });

      if (!response.ok) throw new Error(`GitHub GraphQL returned ${response.status}`);
      const payload = (await response.json()) as GitHubResponse;
      if (payload.errors?.length) throw new Error(payload.errors[0].message);

      return batch.flatMap((entry, index) => {
        const user = payload.data?.[`user${index}`];
        if (!user) return [];
        return [{
          ...entry,
          username: user.login,
          name: user.name || entry.name,
          profileUrl: user.url,
          avatarUrl: user.avatarUrl,
          contributions: user.contributionsCollection.contributionCalendar.totalContributions,
          currentStreak: calculateCurrentStreak(
            user.currentStreak.contributionCalendar.weeks.flatMap((week) => week.contributionDays),
          ),
        }];
      });
    }),
  );

  const entries = results
    .flat()
    .sort((left, right) => right.contributions - left.contributions || left.username.localeCompare(right.username))
    .map((entry, index) => ({ ...entry, rank: index + 1 }));

  return { entries, updatedAt: new Date().toISOString() };
}

export default async function MonthlyBoardData({ compact = false, month }: { compact?: boolean; month?: string }) {
  const monthKey = month ?? getCurrentMonthRange().month;
  const [year, monthNumber] = monthKey.split("-").map(Number);
  const sharePeriodLabel = new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Kigali",
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(year, monthNumber - 1, 15, 12)));
  let entries: MonthlyBoardEntry[] = [];
  let updatedAt: string | undefined;
  let errorMessage = "Monthly GitHub contributions are temporarily unavailable.";
  let error = false;

  try {
    const monthlyData = await getMonthlyEntries(monthKey);
    entries = monthlyData.entries;
    updatedAt = new Intl.DateTimeFormat("en", { dateStyle: "medium", timeStyle: "short", timeZone: "Africa/Kigali" }).format(new Date(monthlyData.updatedAt));
  } catch (cause) {
    error = true;
    if (cause instanceof Error && cause.message.startsWith("Set GITHUB_TOKEN")) {
      errorMessage = "Monthly contributions need ain't loading.";
    }
  }

  if (error || entries.length === 0) {
    const fallbackMessage = error
      ? errorMessage
      : "This month's GitHub contributions are not available yet.";

    return (
      <div>
        <p role="status" className="px-4 pt-2 text-xs leading-5 text-neutral-500 sm:px-5">
          {fallbackMessage} Showing the past 12 months leaderboard.
        </p>
        <BoardData compact fallback />
      </div>
    );
  }

  return (
    <BoardTemp
      entries={entries.slice(0, 20)}
      updatedAt={updatedAt}
      error={error}
      errorMessage={errorMessage}
      headingId="this-month-heading"
      heading={<>This month<MonthlyBoardDate month={monthKey} /></>}
      sourceLabel="GitHub.com"
      sourceUrl="https://github.com"
      sharePeriodLabel={sharePeriodLabel}
      compact={compact}
      showHeading
    />
  );
}
