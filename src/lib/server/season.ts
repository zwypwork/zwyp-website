import "server-only";
import { cacheLife } from "next/cache";

/** Before midnight on New Year's Eve, or after it. `null` the rest of the year: the site looks as usual. */
export type Season = "eve" | "new-year" | null;

const NEW_YEAR = Date.parse("2027-01-01T00:00:00+05:30");
const LAST_DAY_ENDS = Date.parse("2027-01-11T00:00:00+05:30");

/** The New Year decorations, which take themselves down after 10 January. Checked again every hour. */
export async function currentSeason(): Promise<Season> {
  "use cache";
  cacheLife("hours");
  const now = Date.now();
  if (now >= LAST_DAY_ENDS) return null;
  return now >= NEW_YEAR ? "new-year" : "eve";
}
