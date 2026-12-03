"use client";

import { clsx } from "clsx";
import { AnimatePresence, motion } from "motion/react";
import { useMemo, useState } from "react";
import { Icon } from "@/components/icons/icon";
import { buildLocation, STATES, type City, type State } from "@/lib/data/locations";
import type { UserLocation } from "@/types/user";

type Level = "state" | "city" | "area";

type LocationPickerProps = {
  value: UserLocation | null;
  onChange: (location: UserLocation | null) => void;
};

type Row = { id: string; name: string; hasNext: boolean; onSelect: () => void };

/**
 * Drill-down location picker: state, then city, then area. Cities without
 * listed areas finish at the city level.
 */
export function LocationPicker({ value, onChange }: LocationPickerProps) {
  const [level, setLevel] = useState<Level>("state");
  const [state, setState] = useState<State | null>(null);
  const [city, setCity] = useState<City | null>(null);
  const [query, setQuery] = useState("");
  const [direction, setDirection] = useState(1);
  const [editing, setEditing] = useState(value === null);

  function go(next: Level, forward: boolean) {
    setDirection(forward ? 1 : -1);
    setQuery("");
    setLevel(next);
  }

  function finish(selectedState: State, selectedCity: City, area: City["areas"][number] | null) {
    onChange(buildLocation(selectedState, selectedCity, area));
    setEditing(false);
  }

  const rows: Row[] = useMemo(() => {
    if (level === "state") {
      return STATES.map((item) => ({
        id: item.id,
        name: item.name,
        hasNext: true,
        onSelect: () => {
          setState(item);
          setCity(null);
          go("city", true);
        },
      }));
    }
    if (level === "city" && state) {
      return state.cities.map((item) => ({
        id: item.id,
        name: item.name,
        hasNext: item.areas.length > 0,
        onSelect: () => {
          setCity(item);
          if (item.areas.length > 0) go("area", true);
          else finish(state, item, null);
        },
      }));
    }
    if (level === "area" && state && city) {
      return [
        {
          id: `${city.id}-any`,
          name: `Somewhere else in ${city.name}`,
          hasNext: false,
          onSelect: () => finish(state, city, null),
        },
        ...city.areas.map((item) => ({
          id: item.id,
          name: item.name,
          hasNext: false,
          onSelect: () => finish(state, city, item),
        })),
      ];
    }
    return [];
    // `finish` and `go` only use setters and props that are stable for this render.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [level, state, city]);

  const filtered = query.trim()
    ? rows.filter((row) => row.name.toLowerCase().includes(query.trim().toLowerCase()))
    : rows;

  if (!editing && value) {
    return (
      <motion.div
        initial={{ opacity: 0, y: 6 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex items-center gap-4 rounded-(--radius-panel) bg-white p-5 ring-1 ring-line"
      >
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-mist text-violet">
          <Icon name="pin" className="size-6" draw />
        </span>
        <div className="min-w-0 flex-1">
          <p className="truncate font-semibold text-ink">{value.areaName ?? value.cityName}</p>
          <p className="truncate text-sm text-muted">
            {value.areaName ? `${value.cityName}, ${value.stateName}` : value.stateName}
          </p>
        </div>
        <button
          type="button"
          onClick={() => {
            setEditing(true);
            setState(null);
            setCity(null);
            go("state", false);
          }}
          className="rounded-lg px-3 py-2 text-sm font-semibold text-violet hover:bg-mist"
        >
          Change
        </button>
      </motion.div>
    );
  }

  const placeholder =
    level === "state" ? "Search states" : level === "city" ? `Search cities in ${state?.name}` : `Search areas in ${city?.name}`;

  return (
    <div className="flex flex-col gap-3">
      <nav aria-label="Location steps" className="flex min-h-9 flex-wrap items-center gap-1.5 text-sm">
        <Crumb label="India" active={level === "state"} onClick={() => go("state", false)} />
        {state && level !== "state" && (
          <>
            <Icon name="chevronRight" className="size-4 text-lilac" />
            <Crumb label={state.name} active={level === "city"} onClick={() => go("city", false)} />
          </>
        )}
        {city && level === "area" && (
          <>
            <Icon name="chevronRight" className="size-4 text-lilac" />
            <Crumb label={city.name} active />
          </>
        )}
      </nav>

      <div className="relative">
        <Icon name="search" className="pointer-events-none absolute top-1/2 left-4 -translate-y-1/2 text-muted" />
        <input
          type="search"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
          placeholder={placeholder}
          aria-label={placeholder}
          className="h-12 w-full rounded-(--radius-field) bg-white pr-4 pl-12 text-[15px] ring-1 ring-line outline-none ring-inset placeholder:text-muted/70 focus:ring-2 focus:ring-spark"
        />
      </div>

      <div className="relative overflow-hidden rounded-(--radius-panel) bg-white ring-1 ring-line">
        <AnimatePresence mode="popLayout" initial={false} custom={direction}>
          <motion.ul
            key={`${level}-${state?.id ?? ""}-${city?.id ?? ""}`}
            custom={direction}
            initial={{ x: direction * 40, opacity: 0 }}
            animate={{ x: 0, opacity: 1 }}
            exit={{ x: direction * -40, opacity: 0 }}
            transition={{ duration: 0.28, ease: [0.22, 1, 0.36, 1] }}
            className="scrollbar-none max-h-[min(52vh,380px)] overflow-y-auto overscroll-contain p-2"
          >
            {filtered.map((row) => {
              const selected = row.id === value?.areaId || (level === "city" && row.id === value?.cityId);
              return (
                <li key={row.id}>
                  <button
                    type="button"
                    onClick={row.onSelect}
                    className={clsx(
                      "flex w-full items-center gap-3 rounded-xl px-3.5 py-3 text-left text-[15px] transition-colors hover:bg-mist",
                      row.id.endsWith("-any") && "text-violet",
                    )}
                  >
                    <span className="flex-1">{row.name}</span>
                    {selected && <Icon name="check" className="text-violet" />}
                    {row.hasNext && <Icon name="chevronRight" className="size-4 text-muted" />}
                  </button>
                </li>
              );
            })}
            {filtered.length === 0 && (
              <li className="px-3.5 py-6 text-center text-sm text-muted">
                Nothing matches &ldquo;{query}&rdquo;. Try a shorter search.
              </li>
            )}
          </motion.ul>
        </AnimatePresence>
      </div>
    </div>
  );
}

function Crumb({ label, active, onClick }: { label: string; active?: boolean; onClick?: () => void }) {
  if (active || !onClick) {
    return <span className="rounded-lg px-2 py-1 font-semibold text-ink-violet">{label}</span>;
  }
  return (
    <button type="button" onClick={onClick} className="rounded-lg px-2 py-1 text-muted hover:bg-mist hover:text-violet">
      {label}
    </button>
  );
}
