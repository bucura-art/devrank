import { Suspense } from "react";
import { io } from "next/cache";
import TheTopBar from "./components/landing/TheTopBar";
import TheAds from "./components/landing/TheAds";
import MonthlyBoardData from "./components/board/MonthlyBoardData";
import LegendsBoardData from "./components/board/LegendsBoardData";
import { getCurrentMonthRange } from "./components/board/MonthlyBoardDate";

export default function Home() {
  return (
    <>
      <TheTopBar />
      <main className="min-h-[calc(100vh-2.5rem)] px-4 pb-8 pt-6 sm:px-6 sm:pt-8">
        <div className="text-center">
          <h1 className="text-2xl font-bold tracking-tight sm:text-4xl">
            Rwandan top Coders
          </h1>
          <p className="mt-3 text-xs text-neutral-600 sm:text-sm">
            Based on contributions, commits and activity on Github.
          </p>
        </div>

        <Suspense fallback={<div className="mx-auto mt-8 min-h-96 max-w-7xl" aria-hidden="true" />}>
          <LeaderboardSections />
        </Suspense>
      </main>
    </>
  );
}

async function LeaderboardSections() {
  await io();
  const currentMonth = getCurrentMonthRange();

  return (
    <div className="mx-auto mt-8 grid max-w-7xl grid-cols-1 divide-y divide-neutral-300 border-y border-neutral-300 sm:grid-cols-2 sm:divide-y-0 sm:divide-x xl:grid-cols-[minmax(0,1fr)_minmax(0,1fr)_18rem]">
      <div className="min-w-0">
        <section aria-labelledby="leaderboard-heading">
          <h2 id="leaderboard-heading" className="inline-flex items-center gap-2 px-4 pt-5 text-base font-bold sm:px-5">
            <svg aria-hidden="true" viewBox="0 0 20 20" fill="none" className="size-4 text-neutral-700">
              <rect x="2.5" y="2.5" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="11.5" y="2.5" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="2.5" y="11.5" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
              <rect x="11.5" y="11.5" width="6" height="6" rx="1" stroke="currentColor" strokeWidth="1.5" />
            </svg>
            <span>League</span>
          </h2>
          <MonthlyBoardData compact month={currentMonth.month} />
        </section>
      </div>
      <div className="min-w-0">
        <LegendsBoardData />
      </div>
      <TheAds />
    </div>
  );
}
