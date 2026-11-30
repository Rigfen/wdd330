export async function getElevation(latitude, longitude) {
  const url =
    `https://api.open-meteo.com/v1/elevation` +
    `?latitude=${latitude}&longitude=${longitude}`;

  const response = await fetch(url);

  if (!response.ok) {
    throw new Error("Unable to retrieve elevation.");
  }

  const data = await response.json();

  return data.elevation[0];
}

const OVERPASS_URL = "https://overpass-api.de/api/interpreter";

// API 2: Retrieve paragliding launch sites
export async function getLaunchSites() {
  // Sample search area in the Swiss Alps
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
    body: new URLSearchParams({
      data: query,
    }),
  });

  if (!response.ok) {
    throw new Error("Unable to retrieve launch sites.");
  }

  const data = await response.json();

  return data.elements;
}
