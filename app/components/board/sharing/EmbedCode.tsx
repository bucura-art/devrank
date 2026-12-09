"use client";

type EmbedCodeProps = {
  code: string;
};

type EmbedData = {
  profileUrl: string;
  username: string;
  contributions: number;
  periodLabel: string;
  currentStreak?: number;
};

function escapeAttribute(value: string) {
  return value.replace(/&/g, "&amp;").replace(/\"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
}

export function buildEmbedCode({ profileUrl, username, contributions, periodLabel, currentStreak }: EmbedData) {
  const number = new Intl.NumberFormat("en").format(contributions);
  const streakLabel = currentStreak === undefined ? "Current streak unavailable" : `🔥 ${currentStreak} ${currentStreak === 1 ? "day" : "days"} streak`;
  return `<a href="${escapeAttribute(profileUrl)}" target="_blank" rel="noreferrer" style="display:block;max-width:420px;padding:24px;border-radius:20px;background:#111;color:#fff;text-decoration:none;font-family:Arial,sans-serif;border-left:5px solid #f97316"><span style="display:block;color:#aaa;font-size:12px;letter-spacing:2px;text-transform:uppercase">DevRank contributor</span><strong style="display:block;margin-top:12px;font-size:30px">${escapeAttribute(username)}</strong><span style="display:block;margin-top:8px;color:#ff9b45;font-size:18px;font-weight:700">${streakLabel}</span><span style="display:block;margin-top:8px;color:#ccc">${number} ${escapeAttribute(periodLabel)} contributions</span></a>`;
}

export default function EmbedCode({ code }: EmbedCodeProps) {
  return (
    <div className="space-y-3">
      <p className="text-xs leading-5 text-neutral-600">Copy this HTML into your website to show the contribution streak card.</p>
      <textarea
        aria-label="Embed HTML code"
        readOnly
        value={code}
        onFocus={(event) => event.currentTarget.select()}
        className="h-36 w-full resize-none rounded-lg border border-black/10 bg-white p-3 font-mono text-[11px] leading-5 text-neutral-700 outline-none focus:border-neutral-400"
      />
    </div>
  );
}
