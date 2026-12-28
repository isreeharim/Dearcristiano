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
    lead: "Who did you watch with? Tell Cristiano about a game you still talk about.",
    action: "Write Your Letter",
    heading: "Letters from the world",
    note: "Find a letter by supporter, country or memory.",
  },
  {
    name: "Fan Earth",
    slug: "fan-earth",
    art: 1,
    label: "One world, one number",
    lead: "Somewhere, a whole street was watching. Somewhere else, a child was trying to stay awake for kick-off.",
    action: "Explore the globe",
    heading: "Where we watched",
    note: "Turn the globe or choose a country to find memories from local supporters.",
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
    lead: "Find the supporters who make up the number seven, one photograph at a time.",
    action: "Add your photo",
    heading: "The photo mosaic",
    note: "Zoom in to open a photograph or find yours by its number.",
  },
  {
    name: "My Ronaldo Era",
    slug: "my-ronaldo-era",
    art: 3,
    label: "Your life alongside his",
    lead: "How old were you when Portugal lifted the trophy in Paris?",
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
    note: "Watch seven-second messages recorded by supporters around the world.",
  },
  {
    name: "The Global Jersey",
    slug: "global-jersey",
    art: 6,
    label: "One shirt, every signature",
    lead: "For years we wore his name on our backs. Now there’s a place for yours on the seven.",
    action: "Sign the jersey",
    heading: "The world’s signatures",
    note: "Sign once, then use the number in your Fan Passport to find your place on the shirt.",
  },
  {
    name: "The Final Letter",
    slug: "final-letter",
    art: 7,
    label: "A time capsule",
    lead: "What would you tell Cristiano on the day he retires? Leave a letter for the time capsule.",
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
    note: "Your supporter ID, saved letters and contributions stay linked to this browser.",
  },
  {
    name: "Statistics",
    slug: "statistics",
    art: 1,
    label: "The tribute in numbers",
    lead: "See where fans are writing from and what they’re sharing.",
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
