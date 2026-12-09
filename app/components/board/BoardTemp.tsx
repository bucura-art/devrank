"use client";

import Image from "next/image";
import type { ReactNode } from "react";
import { useState } from "react";
import ShareCard from "./sharing/ShareCard";

export type BoardEntry = {
  rank: number;
  username: string;
  name: string;
  profileUrl: string;
  avatarUrl: string;
  contributions: number;
  currentStreak?: number;
};

type BoardTempProps = {
  entries: BoardEntry[];
  updatedAt?: string;
  error?: boolean;
  errorMessage?: string;
  heading?: ReactNode;
  headingId?: string;
  sourceLabel?: string;
  sourceUrl?: string;
  sourceDetails?: ReactNode;
  minimalFooter?: boolean;
  compact?: boolean;
  showHeading?: boolean;
  sharePeriodLabel?: string;
};

const numberFormatter = new Intl.NumberFormat("en");
const PAGE_SIZE = 10;

export default function BoardTemp({
  entries,
  updatedAt,
  error = false,
  errorMessage = "Leaderboard data is temporarily unavailable.",
  heading = "Past 12 months",
  headingId = "past-year-heading",
  sourceLabel = "Committers.top",
  sourceUrl = "https://committers.top/rwanda_private",
  sourceDetails,
  minimalFooter = false,
  compact = false,
  showHeading = true,
  sharePeriodLabel = String(new Date().getFullYear()),
}: BoardTempProps) {
  const [page, setPage] = useState(1);
  const totalPages = Math.ceil(entries.length / PAGE_SIZE);
  const visibleEntries = entries.slice((page - 1) * PAGE_SIZE, page * PAGE_SIZE);

  return (
    <section
      aria-labelledby={showHeading ? headingId : undefined}
      aria-label={showHeading ? undefined : "Leaderboard entries"}
      className={compact ? "min-h-96 px-4 pb-5 sm:px-5" : "min-h-96 px-4 py-5 sm:px-5"}
    >
      {showHeading && (
        <div className="mb-5">
          <h2 id={headingId} className="text-sm font-semibold">{heading}</h2>
        </div>
      )}

      {error ? (
        <p role="status" className="py-8 text-xs leading-5 text-neutral-500">
          {errorMessage}
        </p>
      ) : entries.length === 0 ? (
        <p role="status" className="py-8 text-xs leading-5 text-neutral-500">
          No leaderboard entries are available yet.
        </p>
      ) : (
        <ol className="space-y-1">
          {visibleEntries.map((entry) => (
            <li key={entry.username}>
              <div className={`flex min-w-0 items-center gap-2 rounded-lg px-1.5 py-2 transition-colors ${
                entry.rank === 1
                  ? "bg-amber-200 hover:bg-amber-300"
                  : entry.rank === 2
                    ? "bg-amber-100 hover:bg-amber-200"
                    : entry.rank === 3
                      ? "bg-amber-50 hover:bg-amber-100"
                      : "hover:bg-black/[0.04]"
              }`}>
                <span className="w-9 shrink-0 text-center text-sm font-semibold tabular-nums text-neutral-950">
                  #{entry.rank}
                </span>
                <Image
                  src={entry.avatarUrl}
                  alt=""
                  width={36}
                  height={36}
                  unoptimized
                  className="size-9 shrink-0 rounded-full bg-neutral-200 object-cover"
                />
                <span className="min-w-0 flex-1">
                  <span className="block truncate text-[11px] font-semibold leading-4">
                    {(entry.name || entry.username).split(/\s+/).slice(0, 2).join(" ")}
                  </span>
                  <a
                    href={entry.profileUrl}
                    target="_blank"
                    rel="noreferrer"
                    className="block truncate text-[10px] leading-4 text-blue-600 hover:text-blue-800 hover:underline"
                  >
                    {entry.username}
                  </a>
                </span>
                <span className="shrink-0 text-right text-[10px] font-semibold tabular-nums text-neutral-700">
                  {numberFormatter.format(entry.contributions)}
                  <span className="block font-normal text-neutral-500">contribs</span>
                </span>
                <ShareCard
                  avatarUrl={entry.avatarUrl}
                  profileUrl={entry.profileUrl}
                  username={entry.username}
                  rank={entry.rank}
                  contributions={entry.contributions}
                  periodLabel={sharePeriodLabel}
                  currentStreak={entry.currentStreak}
                />
              </div>
            </li>
          ))}
        </ol>
      )}

      {!error && totalPages > 1 && (
        <nav aria-label="Leaderboard pages" className="mt-4 flex justify-center gap-1">
          {Array.from({ length: totalPages }, (_, index) => index + 1).map((pageNumber) => (
            <button
              key={pageNumber}
              type="button"
              aria-current={page === pageNumber ? "page" : undefined}
              onClick={() => setPage(pageNumber)}
              className={`size-7 rounded-md text-xs font-semibold transition-colors ${page === pageNumber ? "bg-neutral-950 text-white" : "text-neutral-500 hover:bg-black/[0.06] hover:text-neutral-900"}`}
            >
              {pageNumber}
            </button>
          ))}
        </nav>
      )}

      <div className="mt-5 border-t border-neutral-200 pt-3 text-[9px] leading-4 text-neutral-500">
        {!minimalFooter && (
          <p>
            {sourceDetails ?? <>Source: <a href={sourceUrl} target="_blank" rel="noreferrer" className="underline underline-offset-2">{sourceLabel}</a></>}
          </p>
        )}
        {updatedAt && <p>{minimalFooter ? updatedAt : `Data updated ${updatedAt}`}</p>}
      </div>
    </section>
  );
}
