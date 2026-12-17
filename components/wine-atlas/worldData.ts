import type { FeatureCollection } from "geojson";

// Both map views use the same static dataset. A failed load can retry on remount.
let pending: Promise<FeatureCollection> | undefined;

export function loadWorldData() {
  pending ??= fetch("/wine-atlas/world-countries-lite.geojson")
    .then(async (response): Promise<FeatureCollection> => {
      if (!response.ok) throw new Error("Failed to load world map: " + response.status);
      const data = await response.json();
      if (!Array.isArray(data?.features)) throw new Error("Invalid world map");
      return data;
    })
    .catch((error) => {
      pending = undefined;
      throw error;
    });
  return pending;
}
