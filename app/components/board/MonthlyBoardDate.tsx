type MonthRange = {
  month: string;
  label: string;
  from: string;
  to: string;
};

const BOARD_TIME_ZONE = "Africa/Kigali";

export function getCurrentMonthRange(now = new Date()): MonthRange {
  const parts = new Intl.DateTimeFormat("en-CA", {
    timeZone: BOARD_TIME_ZONE,
    year: "numeric",
    month: "2-digit",
  }).formatToParts(now);
  const year = Number(parts.find((part) => part.type === "year")?.value);
  const month = Number(parts.find((part) => part.type === "month")?.value);
  const monthKey = `${year}-${String(month).padStart(2, "0")}`;
  const monthStartUtc = Date.UTC(year, month - 1, 1) - 2 * 60 * 60 * 1000;

  return {
    month: monthKey,
    label: new Intl.DateTimeFormat("en", {
      timeZone: BOARD_TIME_ZONE,
      month: "long",
      year: "numeric",
    }).format(now),
    from: new Date(monthStartUtc).toISOString(),
    to: now.toISOString(),
  };
}

export default function MonthlyBoardDate({ month }: { month: string }) {
  const [year, monthNumber] = month.split("-").map(Number);
  const label = new Intl.DateTimeFormat("en", {
    timeZone: BOARD_TIME_ZONE,
    month: "long",
    year: "numeric",
  }).format(new Date(Date.UTC(year, monthNumber - 1, 15, 12)));

  return (
    <span className="font-normal text-neutral-500">
      , {label}
    </span>
  );
}
