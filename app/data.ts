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
export const events = [
  [
    "1985-02-05",
    "It began in Madeira",
    "Cristiano Ronaldo dos Santos Aveiro was born in Funchal, Madeira.",
  ],
  [
    "2002-10-07",
    "First league goals",
    "At 17, he struck twice for Sporting against Moreirense in a 3–0 win.",
  ],
  [
    "2003-08-16",
    "A new No. 7",
    "Old Trafford saw his Manchester United debut against Bolton Wanderers.",
  ],
  [
    "2003-08-20",
    "The first cap",
    "He came on for Luís Figo in a friendly against Kazakhstan.",
  ],
  [
    "2008-05-21",
    "A night in Moscow",
    "His header opened the scoring against Chelsea. United won the Champions League on penalties.",
  ],
  [
    "2008-12-02",
    "The golden ball",
    "He won the first of five Ballon d’Or awards.",
  ],
  [
    "2009-07-06",
    "Welcome to Madrid",
    "Real Madrid presented him to a packed Santiago Bernabéu. The club credits him with 451 goals in 438 competitive appearances.",
  ],
  [
    "2014-05-24",
    "La Décima",
    "A penalty in extra time sealed a 4–1 win over Atlético and Madrid’s tenth European Cup.",
  ],
  [
    "2016-07-10",
    "For Portugal",
    "In Paris, an injured captain urged his teammates on from the touchline. Portugal beat France 1–0 to win EURO 2016.",
  ],
  [
    "2018-04-03",
    "Suspended in Turin",
    "An overhead kick against Juventus brought the home crowd to its feet.",
  ],
  [
    "2018-05-26",
    "Five European crowns",
    "Madrid beat Liverpool 3–1 in Kyiv. Ronaldo became the first five-time winner in the Champions League era.",
  ],
  [
    "2018-06-15",
    "Three against Spain",
    "A late free kick completed his hat-trick in a 3–3 World Cup draw.",
  ],
  [
    "2019-04-20",
    "Champion in Italy",
    "Juventus clinched Serie A with a win against Fiorentina in his first season in Turin.",
  ],
  [
    "2021-09-01",
    "A world record",
    "Two headers against Ireland took him to 111 goals, the men’s international scoring record.",
  ],
  [
    "2021-09-11",
    "Home again",
    "Two goals against Newcastle marked his return to Manchester United.",
  ],
  [
    "2022-11-24",
    "Five World Cups",
    "Against Ghana, he became the first man to score at five different World Cups.",
  ],
  [
    "2023-02-03",
    "A new chapter",
    "He scored his first competitive Al Nassr goal with a late penalty against Al Fateh.",
  ],
  [
    "2023-06-20",
    "200 caps",
    "He marked his 200th Portugal appearance with the winner in Iceland.",
  ],
  [
    "2024-09-05",
    "900 goals",
    "A volley against Croatia brought up his 900th senior career goal.",
  ],
  [
    "2025-06-08",
    "Portugal again",
    "His equaliser took Portugal closer to a second Nations League title. They beat Spain on penalties.",
  ],
];
export function age(birth: string, date: string) {
  return (
    +date.slice(0, 4) -
    +birth.slice(0, 4) -
    Number(date.slice(5) < birth.slice(5))
  );
}
