
const OVERPASS_URL = "https://overpass.private.coffee/api/interpreter";
const ELEVATION_URL = "https://api.open-meteo.com/v1/elevation";

// API 1: Find paragliding launch sites
export async function getLaunchSites() {
  // Sample area in the Swiss Alps
  const query = `
    [out:json][timeout:25];
    (
      nwr["sport"="free_flying"]["free_flying:site"="takeoff"]
        (46.7,6.5,47.3,7.5);

      nwr["sport"="free_flying"]["free_flying:takeoff"="yes"]
        (46.7,6.5,47.3,7.5);
    );
    out center;
  `;

  const response = await fetch(OVERPASS_URL, {
    method: "POST",
    body: new URLSearchParams({ data: query }),
  });

  if (!response.ok) {
    throw new Error(`Overpass API error: ${response.status}`);
  }

  const data = await response.json();

  return data.elements
    .map((site) => ({
      id: `${site.type}-${site.id}`,
      name: site.tags?.name || "Unnamed launch site",
      latitude: site.lat ?? site.center?.lat,
      longitude: site.lon ?? site.center?.lon,
    }))
    .filter(
      (site) =>
        Number.isFinite(site.latitude) &&
        Number.isFinite(site.longitude)
    );
}


export async function getElevation(latitude, longitude) {
  const url =
    `${ELEVATION_URL}?latitude=${latitude}` +
    `&longitude=${longitude}`;

  const response = await fetch(url);

  if (!response.ok) {
  const errorText = await response.text();

  throw new Error(
    `Overpass API error ${response.status}: ${errorText.slice(0, 200)}`
  );
}

  const data = await response.json();

  return data.elevation?.[0] ?? null;
}
