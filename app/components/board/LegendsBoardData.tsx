import { cacheLife } from "next/cache";
import { getSourceEntries } from "./boardDataSource";
import LegendsBoard, { type LegendsChampion, type LegendsMonth } from "./LegendsBoard";

const GRAPHQL_URL = "https://api.github.com/graphql";
const BATCH_SIZE = 16;

type GitHubUserResult = {
  login: string;
  name: string | null;
  url: string;
  avatarUrl: string;
  contributionsCollection: {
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

async function getMonthlyChampions(year: number, completedMonths: number) {
  "use cache";
  cacheLife("hours");

  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Set GITHUB_TOKEN to load monthly champions.");

  const from = new Date(Date.UTC(year, 0, 1) - 2 * 60 * 60 * 1000).toISOString();
  const to = new Date(Date.UTC(year, completedMonths, 1) - 2 * 60 * 60 * 1000).toISOString();
  const { entries: roster } = await getSourceEntries();
  const candidates = [...new Map(roster.map((entry) => [entry.username, entry])).values()]
    .filter((entry) => /^[A-Za-z0-9-]+$/.test(entry.username));
  const batches: typeof candidates[] = [];

  for (let index = 0; index < candidates.length; index += BATCH_SIZE) {
    batches.push(candidates.slice(index, index + BATCH_SIZE));
  }

  const contributionBatches = await Promise.all(batches.map(async (batch) => {
    const loginVariables = batch.map((_, index) => `$login${index}: String!`).join(", ");
    const aliases = batch.map((_, index) => `user${index}: user(login: $login${index}) {
      login name url avatarUrl(size: 80)
      contributionsCollection(from: $from, to: $to) {
        contributionCalendar { weeks { contributionDays { date contributionCount } } }
      }
    }`).join("\n");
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
        query: `query LegendsContributions($from: DateTime!, $to: DateTime!, ${loginVariables}) { ${aliases} }`,
        variables,
      }),
    });

    if (!response.ok) throw new Error(`GitHub GraphQL returned ${response.status}`);
    const payload = (await response.json()) as GitHubResponse;
    if (payload.errors?.length) throw new Error(payload.errors[0].message);

    return batch.flatMap((entry, index) => {
      const user = payload.data?.[`user${index}`];
      if (!user) return [];
      const contributionsByMonth = Array<number>(12).fill(0);
      const days = user.contributionsCollection.contributionCalendar.weeks.flatMap((week) => week.contributionDays);

      for (const day of days) {
        if (Number(day.date.slice(0, 4)) !== year) continue;
        const monthIndex = Number(day.date.slice(5, 7)) - 1;
        if (monthIndex >= 0 && monthIndex < completedMonths) {
          contributionsByMonth[monthIndex] += day.contributionCount;
        }
      }

      const champion: LegendsChampion = {
        username: user.login,
        name: user.name || entry.name,
        profileUrl: user.url,
        avatarUrl: user.avatarUrl,
        contributions: 0,
      };

      return [{ champion, contributionsByMonth }];
    });
  }));

  const champions: Array<LegendsChampion | undefined> = Array(12).fill(undefined);
  const contributionsByMonth = contributionBatches.flat();

  for (let monthIndex = 0; monthIndex < completedMonths; monthIndex += 1) {
    let winner: LegendsChampion | undefined;
    for (const candidate of contributionsByMonth) {
      const contributions = candidate.contributionsByMonth[monthIndex];
      if (
        contributions > 0 &&
        (!winner || contributions > winner.contributions ||
          (contributions === winner.contributions && candidate.champion.username.localeCompare(winner.username) < 0))
      ) {
        winner = { ...candidate.champion, contributions };
      }
    }
    champions[monthIndex] = winner;
  }

  return champions;
}

function getMonthLabels() {
  return Array.from({ length: 12 }, (_, index) => new Intl.DateTimeFormat("en", { month: "short" })
    .format(new Date(Date.UTC(2020, index, 15, 12))));
}

export default async function LegendsBoardData() {
  const todayParts = new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Kigali",
    year: "numeric",
    month: "numeric",
  }).formatToParts(new Date());
  const year = Number(todayParts.find((part) => part.type === "year")?.value);
  const currentMonth = Number(todayParts.find((part) => part.type === "month")?.value);
  const monthLabels = getMonthLabels();
  let months: LegendsMonth[] = monthLabels.map((month, index) => ({
    month,
    status: index + 1 < currentMonth ? "unavailable" : "pending",
  }));
  let error = false;

  if (currentMonth > 1) {
    try {
      const champions = await getMonthlyChampions(year, currentMonth - 1);
      months = months.map((month, index) => {
        if (index >= currentMonth - 1) return month;
        const champion = champions[index];
        return champion ? { month: month.month, status: "champion", champion } : { month: month.month, status: "empty" };
      });
    } catch {
      error = true;
    }
  }

  return <LegendsBoard year={year} months={months} error={error} />;
}
