import Image from "next/image";
import adverts from "@/public/data/Adverts";

export default function TheAds() {
  return (
    <aside aria-labelledby="ads-heading" className="px-4 py-5 sm:px-5">
      <h2 id="ads-heading" className="flex items-center gap-2 text-sm font-semibold">
        <span className="border border-black px-1 text-[10px] font-normal leading-4">ad</span>
        Sponsored
      </h2>
      <div className="mt-4 grid gap-4">
        {adverts.map((advert) => (
          <a
            key={advert.imageUrl}
            href={advert.externalUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label={advert.cta}
            className="block overflow-hidden rounded-md"
          >
            <div className="relative aspect-4/5 w-full overflow-hidden bg-neutral-100">
              <Image
                src={advert.imageUrl}
                alt={advert.campaignName}
                fill
                sizes="(max-width: 640px) 100vw, 400px"
                className="object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 bg-linear-to-t from-black/85 via-black/45 to-transparent px-4 pb-4 pt-16">
                <span className="mx-auto flex min-h-8 w-fit items-center justify-center rounded-md bg-white px-3 py-1 text-xs font-semibold text-neutral-950 transition-colors hover:bg-neutral-100">
                  {advert.cta}
                </span>
              </div>
            </div>
          </a>
        ))}
      </div>
    </aside>
  );
}
