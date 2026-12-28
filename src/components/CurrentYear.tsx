"use client";
import { useSyncExternalStore } from "react";

// No store to watch: on mount, ask React once to compare the snapshot, so the build year is swapped for today's.
const checkOnce = (onChange: () => void) => {
  onChange();
  return () => {};
};

/**
 * The current calendar year. Pages are pre-rendered, so the server's year is only the build year: it is used for the
 * first paint and replaced in the browser with the visitor's current year, so a new year shows without a rebuild.
 */
export default function CurrentYear({ buildYear }: { buildYear: number }) {
  const year = useSyncExternalStore(checkOnce, () => new Date().getFullYear(), () => buildYear);
  return <>{year}</>;
}
