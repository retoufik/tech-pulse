import { useMemo, useState } from "react";
import { buildIndex, activeFilters } from "@/lib/discovery";
import { dateAt, unmeasuredRow, marketSnapshot, type Snapshot, type Filters } from "@/lib/radar";
import { usePreferences } from "./PreferencesProvider";

export function useMarket(data: Snapshot, page: string) {
  const { prefs, update } = usePreferences();
  const [offset, setOffset] = useState(0);
  const f = useMemo(() => ({ ...prefs.filters, offset }), [prefs.filters, offset]);
  const { rows, jobs } = useMemo(
    () => marketSnapshot(data, f, prefs.customLanguages, prefs.customPlaces),
    [data, f, prefs.customLanguages, prefs.customPlaces],
  );
  const saved = useMemo(
    () =>
      prefs.saved.map(
        (name) =>
          rows.find((row) => row.name === name) ??
          unmeasuredRow(jobs, prefs.customLanguages.find((item) => item.name === name) ?? { name }),
      ),
    [rows, jobs, prefs.saved, prefs.customLanguages],
  );
  const index = useMemo(() => {
    if (page === "watchlist")
      return buildIndex(
        saved,
        saved.flatMap((row) => row.jobs),
        prefs.customLanguages,
        false,
      );
    if (page === "radar") return buildIndex(rows, jobs, prefs.customLanguages);
    return null;
  }, [page, rows, saved, jobs, prefs.customLanguages]);
  const date = new Date(dateAt(data.end, offset)).toLocaleDateString("en-US", {
    timeZone: "UTC",
    month: "short",
    day: "numeric",
    year: "numeric",
  });
  function apply(filters: Filters) {
    setOffset(filters.offset);
    update({ filters: { ...filters, offset: 0 } });
  }
  return {
    prefs,
    update,
    f,
    rows,
    jobs,
    saved,
    index,
    date,
    offset,
    setOffset,
    apply,
    active: activeFilters(f).length,
  };
}
