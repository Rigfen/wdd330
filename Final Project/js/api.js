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
