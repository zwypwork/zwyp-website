import raw from "@data/locations.in.json";
import { slugify } from "@/lib/utils/slug";
import type { UserLocation } from "@/types/user";

export type Area = { id: string; name: string };
export type City = { id: string; name: string; areas: Area[] };
export type State = { id: string; name: string; cities: City[] };

export const COUNTRY = raw.country;

/** Reference locations with derived IDs (rule documented in firebase/SCHEMA.md). */
export const STATES: State[] = raw.states.map((state) => ({
  id: state.id,
  name: state.name,
  cities: state.cities.map((city) => {
    const cityId = `${state.id}-${slugify(city.name)}`;
    return {
      id: cityId,
      name: city.name,
      areas: city.areas.map((area) => ({ id: `${cityId}-${slugify(area)}`, name: area })),
    };
  }),
}));

export function buildLocation(state: State, city: City, area: Area | null): UserLocation {
  return {
    countryCode: COUNTRY.code,
    stateId: state.id,
    stateName: state.name,
    cityId: city.id,
    cityName: city.name,
    areaId: area?.id ?? null,
    areaName: area?.name ?? null,
  };
}

/** Human-readable location, most specific first: "Indiranagar, Bengaluru". */
export function formatLocation(location: UserLocation | null) {
  if (!location) return null;
  return [location.areaName, location.cityName].filter(Boolean).join(", ");
}
