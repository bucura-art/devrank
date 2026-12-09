import Image from "next/image";

export type LegendsChampion = {
  username: string;
  name: string;
  profileUrl: string;
  avatarUrl: string;
  contributions: number;
};

export type LegendsMonth = {
  month: string;
  status: "champion" | "empty" | "pending" | "unavailable";
  champion?: LegendsChampion;
};

type LegendsBoardProps = {
  year: number;
  months: LegendsMonth[];
  error?: boolean;
};

const numberFormatter = new Intl.NumberFormat("en");

export default function LegendsBoard({ year, months, error = false }: LegendsBoardProps) {
  return (
    <section aria-labelledby="legends-heading" className="min-h-96 px-4 py-5 sm:px-5">
      <h2 id="legends-heading" className="inline-flex items-center gap-2 text-base font-bold">
        <svg aria-hidden="true" viewBox="0 0 24 24" fill="none" className="size-5 text-neutral-700">
          <path d="m5 5-2-3 5 2 4-3 4 3 5-2-2 3v6a3 3 0 0 1-3 3H8a3 3 0 0 1-3-3V5Z" stroke="currentColor" strokeWidth="1.6" strokeLinejoin="round" />
          <path d="M3 10v5h18v-5M6 15v6m12-6v6M4 19h16" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" />
        </svg>
        <span>Legends</span>
      </h2>
      <p className="mt-1 text-sm text-neutral-500">Monthly champions · {year}</p>
      {error && (
        <p role="status" className="mt-3 text-center text-[10px]  text-neutral-500">
          Monthly champions are temporarily unavailable.
        </p>
      )}
      <ol className="mt-4 space-y-2">
        {months.map((month) => (
          <li key={month.month} className="flex min-w-0 items-center gap-2 rounded-lg bg-white/70 px-2 py-2">
            <span className="w-8 shrink-0 text-[10px] font-semibold text-neutral-700">{month.month}</span>
            {month.champion ? (
              <>
                <Image
                  src={month.champion.avatarUrl}
                  alt=""
                  width={28}
                  height={28}
                  unoptimized
                  className="size-7 shrink-0 rounded-full bg-neutral-200 object-cover"
                />
                <a
                  href={month.champion.profileUrl}
                  target="_blank"
                  rel="noreferrer"
                  className="min-w-0 flex-1 truncate text-[10px] font-semibold text-neutral-900 hover:underline"
                  title={month.champion.username}
                >
                  {month.champion.name || month.champion.username}
                </a>
                <span className="shrink-0 text-[9px] font-semibold tabular-nums text-neutral-600">
                  {numberFormatter.format(month.champion.contributions)}
                </span>
              </>
            ) : (
              <span className="min-w-0 flex-1 truncate text-center text-[10px] text-neutral-400">
                {month.status === "pending" ? "?" : month.status === "empty" ? "No contributions" : "Unavailable"}
              </span>
            )}
          </li>
        ))}
      </ol>
    </section>
  );
}
