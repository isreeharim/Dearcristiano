import iso from "i18n-iso-countries";
export const countries = Object.keys(iso.getAlpha2Codes());
const names = new Intl.DisplayNames("en", { type: "region" });
export const country = (code: string) => (code ? names.of(code) : "");
countries.sort((a, b) => country(a)!.localeCompare(country(b)!));
export const features = [
  "Letters",
  "Fan Earth",
  "The Legacy",
  "The Infinite Seven",
  "My Ronaldo Era",
  "Seven Seconds",
  "The Global Jersey",
  "The Final Letter",
  "Fan Passport",
];
export const kinds = [
  "Letter",
  "Photo",
  "Video",
  "Signature",
  "Capsule",
] as const;
export type Kind = (typeof kinds)[number];
export type Entry = {
  id: string;
  name: string;
  country: string;
  kind: Kind;
  body: string;
  memory: string;
  media: string;
  status: string;
  created: string;
  position: number;
  owner?: string;
  reports?: number;
};
export type Profile = {
  id: string;
  name: string;
  country: string;
  created: string;
  banned: number;
};
export type Stats = {
  total: number;
  countries: number;
  letters: number;
  photos: number;
  videos: number;
  signatures: number;
};
export function age(birth: string, date: string) {
  return (
    +date.slice(0, 4) -
    +birth.slice(0, 4) -
    Number(date.slice(5) < birth.slice(5))
  );
}
