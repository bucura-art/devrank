import { cacheLife } from "next/cache";

const GRAPHQL_URL = "https://api.github.com/graphql";
const BATCH_SIZE = 16;

type ContributionDay = { date: string; contributionCount: number };

type GitHubResponse = {
  data?: Record<string, { contributionsCollection: { contributionCalendar: { weeks: Array<{ contributionDays: ContributionDay[] }> } } } | null>;
  errors?: Array<{ message: string }>;
};

export function calculateCurrentStreak(days: ContributionDay[]) {
  const contributionsByDate = new Map(days.map(({ date, contributionCount }) => [date, contributionCount]));
  const dateParts = new Intl.DateTimeFormat("en", {
    timeZone: "Africa/Kigali",
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
  }).formatToParts(new Date());
  const today = `${dateParts.find((part) => part.type === "year")?.value}-${dateParts.find((part) => part.type === "month")?.value}-${dateParts.find((part) => part.type === "day")?.value}`;
  const cursor = new Date(`${today}T00:00:00.000Z`);

  if ((contributionsByDate.get(today) ?? 0) === 0) cursor.setUTCDate(cursor.getUTCDate() - 1);

  let streak = 0;
  while ((contributionsByDate.get(cursor.toISOString().slice(0, 10)) ?? 0) > 0) {
    streak += 1;
    cursor.setUTCDate(cursor.getUTCDate() - 1);
  }

  return streak;
}

export async function getCurrentStreaks(usernames: string[]) {
  "use cache";
  cacheLife("hours");

  const token = process.env.GITHUB_TOKEN;
  if (!token) throw new Error("Set GITHUB_TOKEN to load current GitHub streaks.");

  const candidates = [...new Set(usernames)].filter((username) => /^[A-Za-z0-9-]+$/.test(username));
  const batches: string[][] = [];
  for (let index = 0; index < candidates.length; index += BATCH_SIZE) {
    batches.push(candidates.slice(index, index + BATCH_SIZE));
  }

  const streakBatches = await Promise.all(batches.map(async (batch) => {
    const loginVariables = batch.map((_, index) => `$login${index}: String!`).join(", ");
    const aliases = batch.map((_, index) => `user${index}: user(login: $login${index}) {
      contributionsCollection {
        contributionCalendar { weeks { contributionDays { date contributionCount } } }
      }
    }`).join("\n");
    const variables = Object.fromEntries(batch.map((username, index) => [`login${index}`, username]));
    const response = await fetch(GRAPHQL_URL, {
      method: "POST",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        query: `query CurrentContributionStreaks(${loginVariables}) { ${aliases} }`,
        variables,
      }),
    });

    if (!response.ok) throw new Error(`GitHub GraphQL returned ${response.status}`);
    const payload = (await response.json()) as GitHubResponse;
    if (payload.errors?.length) throw new Error(payload.errors[0].message);

    return batch.flatMap((username, index) => {
      const user = payload.data?.[`user${index}`];
      if (!user) return [];
      const days = user.contributionsCollection.contributionCalendar.weeks.flatMap((week) => week.contributionDays);
      return [[username, calculateCurrentStreak(days)] as const];
    });
  }));

  return Object.fromEntries(streakBatches.flat());
}
