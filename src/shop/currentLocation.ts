import type { ApiAddress } from "../api/client";

export type DetectedLocation = Pick<ApiAddress, "line1" | "area" | "landmark" | "city" | "state" | "pincode">;

/** Ask the browser for the device position (needs permission + HTTPS or localhost). */
function getPosition(): Promise<GeolocationPosition> {
  return new Promise((resolve, reject) => {
    if (!("geolocation" in navigator)) {
      reject(new Error("Location is not supported on this device or browser."));
      return;
    }
    navigator.geolocation.getCurrentPosition(resolve, (err) => {
      if (err.code === err.PERMISSION_DENIED) {
        reject(new Error("Location permission was denied. Allow it in your browser settings and try again."));
      } else {
        reject(new Error("Could not read your location. Please try again or add the address manually."));
      }
    }, { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 });
  });
}

type NominatimAddress = {
  house_number?: string;
  building?: string;
  road?: string;
  neighbourhood?: string;
  suburb?: string;
  village?: string;
  town?: string;
  city?: string;
  city_district?: string;
  county?: string;
  state?: string;
  postcode?: string;
  country_code?: string;
};

/**
 * Detects the current location and turns it into a delivery-style address.
 * Geofence: only India is served, so any other country is rejected.
 */
export async function detectCurrentLocation(): Promise<DetectedLocation> {
  const pos = await getPosition();
  const { latitude, longitude } = pos.coords;

  const url = `https://nominatim.openstreetmap.org/reverse?format=jsonv2&addressdetails=1&zoom=18&lat=${latitude}&lon=${longitude}`;
  const res = await fetch(url, { headers: { "Accept-Language": "en" } });
  if (!res.ok) throw new Error("Could not look up your address right now. Please try again.");
  const data = (await res.json()) as { address?: NominatimAddress };
  const a = data.address || {};

  if (a.country_code && a.country_code.toLowerCase() !== "in") {
    throw new Error("Sorry, we currently deliver only within India.");
  }

  const line1 = [a.house_number, a.building].filter(Boolean).join(", ");
  const area = [a.road, a.neighbourhood || a.suburb].filter(Boolean).join(", ");
  const city = a.city || a.town || a.village || a.city_district || a.county || "";
  const pincode = String(a.postcode || "").replace(/\s/g, "").match(/\d{6}/)?.[0] || "";

  if (!line1 && !area && !city) throw new Error("We could not find an address for this location. Please add it manually.");

  return { line1, area, landmark: "", city, state: a.state || "", pincode };
}
