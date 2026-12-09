import { forwardRef } from "react";

export type CardLayout = "story" | "square";

type CardDesignProps = {
  avatarUrl: string;
  username: string;
  rank: number;
  contributions: number;
  currentStreak?: number;
  layout: CardLayout;
};

const numberFormatter = new Intl.NumberFormat("en");

const CardDesign = forwardRef<SVGSVGElement, CardDesignProps>(
  function CardDesign({ avatarUrl, username, rank, contributions, currentStreak, layout }, ref) {
    const isStory = layout === "story";
    const width = isStory ? 1080 : 1200;
    const height = isStory ? 1920 : 1200;
    const suffix = username.replace(/[^a-z0-9]/gi, "");
    const avatar = isStory
      ? { x: 82, y: 185, size: 210, rankX: 338, rankY: 300, nameY: 365 }
      : { x: 76, y: 90, size: 190, rankX: 310, rankY: 180, nameY: 235 };
    const brandSection = isStory
      ? { cx: 377, cy: 1672, radius: 46, x: 341, y: 1636, size: 72, textX: 429, textY: 1690 }
      : { cx: 470, cy: 1022, radius: 38, x: 440, y: 992, size: 60, textX: 516, textY: 1037 };
    const contributionValue = numberFormatter.format(contributions);
    const streakValue = currentStreak === undefined ? "N/A" : numberFormatter.format(currentStreak);
    const contributionFontSize = contributionValue.length > 7 ? 132 : contributionValue.length > 5 ? 164 : 196;
    const squareContributionFontSize = contributionValue.length > 7 ? 80 : contributionValue.length > 5 ? 110 : 150;
    const usernameFontSize = username.length > 20 ? 26 : username.length > 15 ? 32 : isStory ? 42 : 38;
    const brandDate = new Intl.DateTimeFormat("en", { month: "short", year: "numeric" }).format(new Date());

    return (
      <svg
        ref={ref}
        viewBox={`0 0 ${width} ${height}`}
        role="img"
        aria-label={`${username}, rank ${rank}, ${contributionValue} contributions, current streak ${streakValue}`}
        className="mx-auto block h-auto w-full overflow-hidden rounded-xl"
        xmlns="http://www.w3.org/2000/svg"
      >
        <defs>
          <linearGradient id={`share-bg-${suffix}`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor={isStory ? "#101114" : "#111827"} />
            <stop offset="1" stopColor={isStory ? "#08090b" : "#312e81"} />
          </linearGradient>
          <linearGradient id={`share-avatar-${suffix}`} x1="0" y1="0" x2="1" y2="1">
            <stop stopColor="#bef264" />
            <stop offset="1" stopColor="#22d3ee" />
          </linearGradient>
          <clipPath id={`share-avatar-clip-${suffix}`}>
            <rect x={avatar.x} y={avatar.y} width={avatar.size} height={avatar.size} rx="34" />
          </clipPath>
        </defs>

        <rect width={width} height={height} rx="38" fill={`url(#share-bg-${suffix})`} />
        <circle cx="1080" cy="135" r="300" fill="#d946ef" fillOpacity="0.22" />
        <circle cx="85" cy="1100" r="300" fill="#22d3ee" fillOpacity="0.2" />
        <path d="M0 760 1200 390v810H0Z" fill="#818cf8" fillOpacity="0.12" />

        <rect x={avatar.x - 7} y={avatar.y - 7} width={avatar.size + 14} height={avatar.size + 14} rx="40" fill="#ffffff" />
        <image
          href={avatarUrl}
          x={avatar.x}
          y={avatar.y}
          width={avatar.size}
          height={avatar.size}
          preserveAspectRatio="xMidYMid slice"
          clipPath={`url(#share-avatar-clip-${suffix})`}
        />
        <text x={avatar.rankX} y={avatar.rankY} fill="#fafaf9" fontFamily="Panchang, sans-serif" fontSize={isStory ? 112 : 96} fontWeight="800" letterSpacing="-5">#{rank}</text>
        <text x={avatar.rankX + 4} y={avatar.nameY} fill="#ffffff" fontFamily="Panchang, sans-serif" fontSize={usernameFontSize} fontWeight="700" letterSpacing="-1">{username}</text>

        {isStory ? (
          <>
            <rect x="64" y="535" width="952" height="510" rx="38" fill="#d4ff38" />
            <text x="112" y="620" fill="#17190c" fontFamily="sans-serif" fontSize="24" fontWeight="800" letterSpacing="5">CONTRIBUTIONS</text>
            <text x="106" y="850" fill="#10110b" fontFamily="Panchang, sans-serif" fontSize={contributionFontSize} fontWeight="800" letterSpacing="-10">{contributionValue}</text>
            <path d="M118 1000h844" stroke="#30351d" strokeOpacity="0.2" strokeWidth="3" />
            <rect x="140" y="982" width="58" height="18" rx="8" fill="#30351d" fillOpacity="0.3" />
            <rect x="244" y="970" width="58" height="30" rx="8" fill="#30351d" fillOpacity="0.42" />
            <rect x="348" y="976" width="58" height="24" rx="8" fill="#30351d" fillOpacity="0.34" />
            <rect x="452" y="958" width="58" height="42" rx="8" fill="#30351d" fillOpacity="0.58" />
            <rect x="556" y="964" width="58" height="36" rx="8" fill="#30351d" fillOpacity="0.46" />
            <rect x="660" y="952" width="58" height="48" rx="8" fill="#30351d" fillOpacity="0.72" />
            <rect x="764" y="962" width="58" height="38" rx="8" fill="#30351d" fillOpacity="0.54" />
            <rect x="868" y="946" width="58" height="54" rx="8" fill="#30351d" fillOpacity="0.86" />

            <rect x="64" y="1090" width="952" height="330" rx="38" fill="#ff4bb4" />
            <text x="112" y="1172" fill="#190b15" fontFamily="sans-serif" fontSize="24" fontWeight="800" letterSpacing="5">CURRENT STREAK</text>
            <text x="106" y="1360" fill="#130a10" fontFamily="Panchang, sans-serif" fontSize={streakValue.length > 5 ? 112 : 156} fontWeight="800" letterSpacing="-7">{streakValue}</text>
            <path d="M854 1180c-18 27-53 52-53 91a53 53 0 0 0 106 0c0-24-13-45-37-72 0 19-8 30-16 36 1-22-2-38 0-55Z" fill="#fff4df" />
            <path d="M854 1224c-10 15-24 27-24 47a24 24 0 0 0 48 0c0-12-7-24-17-36 0 9-3 14-7 18 0-12-1-20 0-29Z" fill="#ff7138" />
            <rect x="410" y="1540" width="320" height="64" rx="12" fill="none" stroke="#f5f5f4" strokeWidth="3" />
            <text x="570" y="1582" fill="#f5f5f4" fontFamily="Panchang, sans-serif" fontSize="32" fontWeight="800" textAnchor="middle" letterSpacing="2">kandebe.com</text>
            <circle cx={brandSection.cx} cy={brandSection.cy} r={brandSection.radius} fill="#ffffff" />
            <image href="/img/rank-icon.png" x={brandSection.x} y={brandSection.y} width={brandSection.size} height={brandSection.size} preserveAspectRatio="xMidYMid meet" />
            <text x={brandSection.textX} y={brandSection.textY} fill="#f5f5f4" fontFamily="Panchang, sans-serif" fontSize="52" fontWeight="900" letterSpacing="3">{brandDate}</text>
          </>
        ) : (
          <>
            <rect x="64" y="320" width="650" height="500" rx="38" fill="#d4ff38" />
            <text x="108" y="410" fill="#17190c" fontFamily="sans-serif" fontSize="22" fontWeight="800" letterSpacing="4">CONTRIBUTIONS</text>
            <text x="92" y="615" fill="#10110b" fontFamily="Panchang, sans-serif" fontSize={squareContributionFontSize} fontWeight="800" letterSpacing="-7">{contributionValue}</text>
            <path d="M110 770h440" stroke="#30351d" strokeOpacity="0.2" strokeWidth="2" />
            <rect x="126" y="740" width="28" height="30" rx="5" fill="#30351d" fillOpacity="0.3" />
            <rect x="178" y="720" width="28" height="50" rx="5" fill="#30351d" fillOpacity="0.42" />
            <rect x="230" y="730" width="28" height="40" rx="5" fill="#30351d" fillOpacity="0.34" />
            <rect x="282" y="700" width="28" height="70" rx="5" fill="#30351d" fillOpacity="0.58" />
            <rect x="334" y="715" width="28" height="55" rx="5" fill="#30351d" fillOpacity="0.46" />
            <rect x="386" y="685" width="28" height="85" rx="5" fill="#30351d" fillOpacity="0.72" />
            <rect x="438" y="705" width="28" height="65" rx="5" fill="#30351d" fillOpacity="0.54" />
            <rect x="490" y="670" width="28" height="100" rx="5" fill="#30351d" fillOpacity="0.86" />

            <rect x="738" y="320" width="398" height="500" rx="38" fill="#ff4bb4" />
            <text x="770" y="410" fill="#190b15" fontFamily="sans-serif" fontSize="18" fontWeight="800" letterSpacing="3">CURRENT STREAK</text>
            <text x="937" y="610" fill="#130a10" fontFamily="Panchang, sans-serif" fontSize={streakValue.length > 3 ? 76 : streakValue.length > 2 ? 100 : 124} fontWeight="800" letterSpacing="-6" textAnchor="middle">{streakValue}</text>
            <path d="M937 650c-12 18-35 35-35 61a35 35 0 0 0 70 0c0-16-9-30-25-48 0 13-5 20-11 24 1-15-1-26 1-37Z" fill="#fff4df" />
            <path d="M937 679c-7 10-16 18-16 32a16 16 0 0 0 32 0c0-8-5-16-11-24 0 6-2 9-5 12 0-8-1-14 0-20Z" fill="#ff7138" />
            <rect x="450" y="890" width="360" height="60" rx="12" fill="none" stroke="#f5f5f4" strokeWidth="3" />
            <text x="630" y="930" fill="#f5f5f4" fontFamily="Panchang, sans-serif" fontSize="29" fontWeight="800" textAnchor="middle" letterSpacing="2">kandebe.com</text>
            <circle cx={brandSection.cx} cy={brandSection.cy} r={brandSection.radius} fill="#ffffff" />
            <image href="/img/rank-icon.png" x={brandSection.x} y={brandSection.y} width={brandSection.size} height={brandSection.size} preserveAspectRatio="xMidYMid meet" />
            <text x={brandSection.textX} y={brandSection.textY} fill="#f5f5f4" fontFamily="Panchang, sans-serif" fontSize="44" fontWeight="900" letterSpacing="2">{brandDate}</text>
          </>
        )}
      </svg>
    );
  },
);

export default CardDesign;
