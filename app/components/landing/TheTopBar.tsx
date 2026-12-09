import Link from "next/link";
import Image from "next/image";
import ReactCountryFlag from "react-country-flag";

export default function TheTopBar() {
  return (
    <header className="sticky top-0 z-50 h-10 bg-neutral-950 text-white">
      <nav
        aria-label="Main navigation"
        className="mx-auto flex h-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
      >
        <Link href="/" aria-label="DevRank home" className="flex items-center gap-2.5">
          <Image
            src="/img/rank-icon.png"
            alt=""
            width={560}
            height={560}
            priority
            className="size-8 rounded-md bg-white p-1 object-contain"
          />
          <span className="text-sm font-semibold tracking-tight">DevRank</span>
        </Link>

        <div className="flex items-center gap-2 text-sm text-white/85">
          <ReactCountryFlag
            countryCode="RW"
            svg
            title="Rwanda flag"
            className="object-cover"
            style={{ width: "28px", height: "16px" }}
          />
          <span>Rwanda</span>
        </div>
      </nav>
    </header>
  );
}

/*
3 todo with tasks:
=====================
1) detect the visitor's country based on ip address.
2) add a selector so visitor can choose a country.
3) some countries can be too large, truncate names and show flag only on small mobile devices.

*/
