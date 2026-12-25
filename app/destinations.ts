export type Destination = {
  name: string;
  slug: string;
  art: number;
  label: string;
  lead: string;
  action: string;
  heading: string;
  note: string;
};
export const journey: Destination[] = [
  {
    name: "Letters",
    slug: "letters",
    art: 0,
    label: "The world writes back",
    lead: "Some of us remember the goal. Some of us remember who was sitting beside us. Every letter starts somewhere.",
    action: "Write Your Letter",
    heading: "Letters from the world",
    note: "Read the memories fans have chosen to share, one country at a time.",
  },
  {
    name: "Fan Earth",
    slug: "fan-earth",
    art: 1,
    label: "One world, one number",
    lead: "Somewhere, a whole street was watching. Somewhere else, a child was trying to stay awake for kick-off.",
    action: "Explore the globe",
    heading: "Where we watched",
    note: "Drag the globe to explore. Select a red marker or choose a country to read what fans there remember.",
  },
  {
    name: "The Legacy",
    slug: "legacy",
    art: 8,
    label: "Seven chapters",
    lead: "From the hills of Madeira to the biggest nights in football.",
    action: "Explore the Legacy",
    heading: "",
    note: "",
  },
  {
    name: "The Infinite Seven",
    slug: "infinite-seven",
    art: 2,
    label: "The faces behind the seven",
    lead: "A photo from the stands. A faded shirt. A celebration in a living room. Together, our pictures form one number.",
    action: "Add your photo",
    heading: "The photo mosaic",
    note: "Zoom into the seven and open a print to meet the supporter behind it. Each approved photograph has its own number.",
  },
  {
    name: "My Ronaldo Era",
    slug: "my-ronaldo-era",
    art: 3,
    label: "Your life alongside his",
    lead: "How old were you when he lifted the cup in Paris? Find the nights in his career that belong to your childhood.",
    action: "Find my era",
    heading: "When did your story begin?",
    note: "Enter your birthday to see your age across 100 career moments. Your date stays on this device.",
  },
  {
    name: "Seven Seconds",
    slug: "seven-seconds",
    art: 4,
    label: "A message in your own voice",
    lead: "If you had seven seconds with Cristiano, what would you tell him?",
    action: "Share your video",
    heading: "Voices from the stands",
    note: "Hear the words fans would say to him, in the languages they grew up speaking.",
  },
  {
    name: "The Global Jersey",
    slug: "global-jersey",
    art: 6,
    label: "One shirt, every signature",
    lead: "For years we wore his name on our backs. Now there’s a place for yours on the seven.",
    action: "Sign the jersey",
    heading: "The world’s signatures",
    note: "One signature per fan. Find your number in your Fan Passport and look it up here to see where you signed.",
  },
  {
    name: "The Final Letter",
    slug: "final-letter",
    art: 7,
    label: "A time capsule",
    lead: "One day he’ll lace his boots for the last time. Leave a message for the day we say goodbye.",
    action: "Seal a message",
    heading: "Until that day",
    note: "The capsule is sealed. You and the moderation team can read your message. It stays out of the public collection until release.",
  },
  {
    name: "Fan Passport",
    slug: "fan-passport",
    art: 5,
    label: "Your place in the tribute",
    lead: "One supporter ID for every memory, photograph and message you leave here.",
    action: "Open my passport",
    heading: "Your fan identity",
    note: "Choose a public name and the country you support from. This browser holds your access to your passport and contributions.",
  },
  {
    name: "Statistics",
    slug: "statistics",
    art: 1,
    label: "The tribute in numbers",
    lead: "Every number starts with someone who took a moment to say thank you.",
    action: "View live totals",
    heading: "Across the world",
    note: "Only published contributions count. A letter with a photo counts once toward the total and appears in both categories.",
  },
];
export const pages: Destination[] = [
  ...journey,
  ...[
    [
      "Write",
      "write",
      "Write your letter",
      "Tell him about the moment you still carry with you.",
    ],
    [
      "Privacy",
      "privacy",
      "Privacy & credits",
      "How we look after the memories you share.",
    ],
    [
      "Admin",
      "admin",
      "Moderation",
      "Review contributions and manage the public collection.",
    ],
    ["Read", "read", "Dear Cristiano,", "A letter from the world."],
  ].map(([name, slug, heading, note]) => ({
    name,
    slug,
    heading,
    note,
    art: 0,
    label: "Dear Cristiano",
    lead: note,
    action: "",
  })),
];
export function destination(name: string) {
  return pages.find((p) => p.name === name)!;
}
export const pathFor = (name: string) => "/" + destination(name).slug;
