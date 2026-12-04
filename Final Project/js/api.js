const OVERPASS_URL = "https://overpass-api.de/api/interpreter";
const ELEVATION_URL = "https://api.open-meteo.com/v1/elevation";

export async function getLaunchSites(latitude, longitude) {
  const radiusMiles = 100;

  // Calculate a bounding box around the coordinates.
  const latOffset = radiusMiles / 69;
  const lonOffset =
    radiusMiles / (69 * Math.max(0.01, Math.cos((latitude * Math.PI) / 180)));

  const south = Math.max(-90, latitude - latOffset);
  const north = Math.min(90, latitude + latOffset);
  const west = Math.max(-180, longitude - lonOffset);
  const east = Math.min(180, longitude + lonOffset);

  const bounds = `${south},${west},${north},${east}`;

  const query = `
    [out:json][timeout:55];
    (
      nwr["sport"="free_flying"]["free_flying:site"="takeoff"]
        (${bounds});

      nwr["sport"="free_flying"]["free_flying:takeoff"="yes"]
        (${bounds});
    );
    out center;
  `;

  console.log("Searching Overpass around:", latitude, longitude);

  const controller = new AbortController();
  const timeoutId = setTimeout(() => controller.abort(), 100000);

  try {
    const response = await fetch(OVERPASS_URL, {
      method: "POST",
      headers: {
        "Content-Type": "application/x-www-form-urlencoded",
      },
      body: new URLSearchParams({ data: query }),
      signal: controller.signal,
    });

    console.log("Overpass HTTP status:", response.status);

    if (!response.ok) {
      const errorText = await response.text();
      console.error("Overpass response:", errorText);
      throw new Error(`Overpass HTTP ${response.status}`);
    }

    const responseText = await response.text();

    console.log("Overpass HTTP status:", response.status);
    console.log("Overpass response length:", responseText.length);
    console.log("Overpass response preview:", responseText.slice(0, 300));

    if (!responseText.trim()) {
      throw new Error(
        `Overpass returned an empty response (HTTP ${response.status}).`,
      );
    }

    let data;

    try {
      data = JSON.parse(responseText);
    } catch (error) {
      console.error("Invalid Overpass response:", error);

      throw new Error("Overpass returned incomplete or invalid JSON.");
    }

    if (data.remark) {
      throw new Error(data.remark);
    }

    const uniqueSites = new Map();

    for (const site of data.elements ?? []) {
      const lat = site.lat ?? site.center?.lat;
      const lon = site.lon ?? site.center?.lon;

      if (!Number.isFinite(lat) || !Number.isFinite(lon)) {
        continue;
      }

      uniqueSites.set(`${site.type}-${site.id}`, {
        id: `${site.type}-${site.id}`,
        name: site.tags?.name || "Unnamed launch site",
        latitude: lat,
        longitude: lon,
      });
    }

    console.log("Sites returned:", uniqueSites.size);
    return [...uniqueSites.values()];
  } catch (error) {
    if (error.name === "AbortError") {
      throw new Error("Overpass did not respond within 25 seconds.");
    }

    throw error;
  } finally {
    clearTimeout(timeoutId);
  }
}

export async function getElevation(latitude, longitude) {
  const url =
    `${ELEVATION_URL}?latitude=${latitude}` + `&longitude=${longitude}`;

  const response = await fetch(url);

  if (!response.ok) {
    const errorText = await response.text();

    throw new Error(
      `Elevation API error ${response.status}: ${errorText.slice(0, 200)}`,
    );
  }

  const data = await response.json();

  return data.elevation?.[0] ?? null;
}
