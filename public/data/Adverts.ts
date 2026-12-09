export type Advert = {
  campaignName: string;
  sponsor: string;
  imageUrl: string;
  externalUrl: string;
  cta: string;
};

const adverts: Advert[] = [
  {
    campaignName: "Campaign 1",
    sponsor: "Sponsor 1",
    imageUrl: "/img/ads/ad1.png",
    externalUrl: "https://africabusinessheroes.org",
    cta: "Register now",
  },
  {
    campaignName: "Campaign 2",
    sponsor: "Sponsor 2",
    imageUrl: "/img/ads/ad2.png",
    externalUrl: "https://hangapitchfest.rw",
    cta: "Explore now",
  },
];

export default adverts;
