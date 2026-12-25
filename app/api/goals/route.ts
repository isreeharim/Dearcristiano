import { unstable_cache } from "next/cache";
import { archive, tracker } from "../../goals-data";
import { readTracker } from "./tally";

// Cache verified results only, keeping the last good snapshot if a
// revalidation fails. checkedAt is the fetch time, not the response time.
const getTally = unstable_cache(
  async () => {
    const response = await fetch(tracker, {
      cache: "no-store",
      signal: AbortSignal.timeout(7000),
      headers: { Accept: "text/html", "Accept-Language": "en-US" },
    });
    if (!response.ok) throw new Error("Tracker unavailable");
    return readTracker(await response.text(), archive);
  },
  [tracker, archive.asOf],
  { revalidate: 60 },
);

export async function GET() {
  const data = await getTally().catch(() => archive);
  return Response.json(data, {
    headers: {
      "Cache-Control":
        "public, max-age=0, s-maxage=30, stale-while-revalidate=15",
    },
  });
}
