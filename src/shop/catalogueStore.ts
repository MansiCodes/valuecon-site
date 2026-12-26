import { useSyncExternalStore } from "react";
import { publicApi } from "../api/client";
import { applyCatalogueOverrides, type ProductOverride } from "../data/pages";

let version = 0;
const listeners = new Set<() => void>();

export function setCatalogueOverrides(overrides: ProductOverride[]) {
  applyCatalogueOverrides(overrides);
  version += 1;
  listeners.forEach((l) => l());
}

/** Apply superadmin product changes; the built-in catalogue stays in place if the API is down. */
export async function loadCatalogue() {
  try {
    const { products } = await publicApi.catalog();
    setCatalogueOverrides(products);
  } catch {
    /* keep built-in catalogue */
  }
}

export function useCatalogueVersion() {
  return useSyncExternalStore(
    (cb) => {
      listeners.add(cb);
      return () => {
        listeners.delete(cb);
      };
    },
    () => version
  );
}
