// Require the tally and the latest match heading to agree. The headline
// also contains the target, so a bare number in it isn't a safe score.
export function readTracker(
  html: string,
  baseline: { goals: number; asOf: string },
) {
  const asOf = html.match(/"dateModified"\s*:\s*"([^"]+)"/)?.[1];
  const text = html
    .replace(/<script\b[^>]*>[\s\S]*?<\/script>/gi, " ")
    .replace(/<[^>]+>|&nbsp;|\s+/g, " ")
    .replace(/ +/g, " ");
  const total = text.match(
    /Games played:\s*[\d,]+ Goals:\s*(\d{3}|1,?\d{3}) Ratio/i,
  )?.[1];
  const latest = text.match(/Goals? Nos?\.\s*([\d, &–-]+)\|/i)?.[1];
  const goals = Number(total?.replace(",", ""));
  const numbers = latest
    ?.match(/\d,\d{3}|\d+/g)
    ?.map((n) => Number(n.replace(",", "")));
  if (
    !/Cristiano Ronaldo goal tracker/i.test(text) ||
    !asOf ||
    !(Date.parse(asOf) >= Date.parse(baseline.asOf)) ||
    Date.parse(asOf) > Date.now() + 300000 ||
    !numbers ||
    goals !== Math.max(...numbers) ||
    goals < baseline.goals ||
    goals > 1500
  ) {
    throw new Error("Could not confirm ESPN goal tally");
  }
  return { goals, asOf, checkedAt: Date.now() };
}
