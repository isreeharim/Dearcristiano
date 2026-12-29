export const scenes = [
  {
    id: "paris",
    name: "Paris",
    title: "Paris, 2016",
    description:
      "Fireworks spell Obrigado over the Eiffel Tower and the Seine.",
    note: "I can still hear the room erupt when Portugal won that night.",
    date: "2016-07-10",
    source: "paris_new_year.py",
  },
  {
    id: "eye",
    name: "The eye",
    title: "Lisbon, 2003",
    description:
      "Red and blue spider lilies form an eye that opens onto a field of flowers.",
    note: "It was just a friendly. By half-time I was asking everyone who that winger was.",
    date: "2003-08-06",
    source: "flower_eye.py",
  },
  {
    id: "lily",
    name: "The lily",
    title: "Turin, 2018",
    description:
      "A blue lily opens into smaller lilies, each growing on the last flower’s petals.",
    note: "I replayed that bicycle kick until I knew which part of the crowd would stand up first.",
    date: "2018-04-03",
    source: "infinite_lily.py",
  },
  {
    id: "heart",
    name: "The heart",
    title: "Moscow, 2008",
    description:
      "Thousands of spider lilies trace a beating heart around a single blue flower.",
    note: "My dad and I still squeeze each other’s hands before a penalty.",
    date: "2008-05-21",
    source: "flower_heart.py",
  },
];

export type Scene = (typeof scenes)[number];
