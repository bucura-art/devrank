import BoardTemp from "./BoardTemp";
import { getSourceEntries, SOURCE_URL } from "./boardDataSource";
import { getCurrentStreaks } from "./githubContributionStreaks";

async function loadBoardData() {
  try {
    const { entries, updatedAt } = await getSourceEntries();
    const rankedEntries = entries.slice(0, 20);
    let streaks: Record<string, number> = {};

    try {
      streaks = await getCurrentStreaks(rankedEntries.map((entry) => entry.username));
    } catch {
      // Keep the existing leaderboard available if GitHub streak lookup is unavailable.
    }

    return {
      entries: rankedEntries.map((entry) => ({ ...entry, currentStreak: streaks[entry.username] })),
      updatedAt,
      error: false,
    };
  } catch {
    return { entries: [], updatedAt: undefined, error: true };
  }
}

export default async function BoardData({ compact = false, fallback = false }: { compact?: boolean; fallback?: boolean }) {
  const { entries, updatedAt, error } = await loadBoardData();

  return (
    <BoardTemp
      entries={entries}
      updatedAt={updatedAt}
      error={error}
      sourceLabel="Committers.top"
      sourceUrl={SOURCE_URL}
      heading={
        <span className="inline-flex items-center gap-2">
          <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 text-neutral-700">
            <rect x="2.5" y="2.5" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
            <rect x="11.5" y="2.5" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
            <rect x="2.5" y="11.5" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
            <rect x="11.5" y="11.5" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
          </svg>
          {/* fallback leaderboard message should be simple and same for all cases */}
          <span>{fallback ? "Past 12 months" : "Past 12 months"}</span>
        </span>
      }
      showHeading={fallback || !compact}
      sharePeriodLabel={new Intl.DateTimeFormat("en", {
        timeZone: "Africa/Kigali",
        year: "numeric",
      }).format(new Date())}
      compact={compact}
    />
  );
}
