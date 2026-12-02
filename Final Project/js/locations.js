import { loadHeaderFooter } from "./utils.js";
import { getLaunchSites, getElevation } from "./api.js";

loadHeaderFooter().catch(console.error);

const form = document.querySelector("#location-search-form");
const latitudeInput = document.querySelector("#latitude");
const longitudeInput = document.querySelector("#longitude");
const status = document.querySelector("#location-status");
const list = document.querySelector("#location-list");
const details = document.querySelector("#location-details");
const searchButton = document.querySelector("#search-sites");

const RADIUS_METRES = 160934.4;

// Create the map immediately.
const map = L.map("map").setView([46.6863, 7.8632], 10);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

// Store markers separately.
const markers = L.featureGroup().addTo(map);

// Draw the 10-mile search area.
const searchCircle = L.circle([46.6863, 7.8632], {
  radius: RADIUS_METRES,
  color: "#176b87",
  fillColor: "#64ccc5",
  fillOpacity: 0.12,
  weight: 2,
}).addTo(map);

map.fitBounds(searchCircle.getBounds());

// Correct sizing after page load.
window.addEventListener("load", () => {
  map.invalidateSize();
});

// Display details and request elevation.
async function showSiteDetails(site) {
  details.replaceChildren();

  const heading = document.createElement("h2");
  heading.textContent = site.name;

  const coordinates = document.createElement("p");
  coordinates.textContent =
    `Coordinates: ${site.latitude.toFixed(5)}, ` + site.longitude.toFixed(5);

  const elevationText = document.createElement("p");
  elevationText.textContent = "Loading elevation...";

  details.append(heading, coordinates, elevationText);

  try {
    const elevation = await getElevation(site.latitude, site.longitude);

    elevationText.textContent =
      elevation === null
        ? "Elevation unavailable"
        : `Terrain elevation: ${elevation} metres`;
  } catch (error) {
    console.error("Elevation error:", error);
    elevationText.textContent = "Unable to retrieve elevation.";
  }
}

// Display launch sites on the map and in cards.
function displaySites(sites) {
  list.replaceChildren();
  markers.clearLayers();

  sites.forEach((site) => {
    const marker = L.marker([site.latitude, site.longitude]).addTo(markers);

    // Display site names safely.
    const popupName = document.createElement("span");
    popupName.textContent = site.name;
    marker.bindPopup(popupName);

    marker.on("click", () => {
      showSiteDetails(site);
    });

    const card = document.createElement("article");
    card.className = "location-card";

    const title = document.createElement("h3");
    title.textContent = site.name;

    const coordinates = document.createElement("p");
    coordinates.textContent =
      `${site.latitude.toFixed(5)}, ` + site.longitude.toFixed(5);

    const button = document.createElement("button");
    button.className = "btn";
    button.textContent = "View on Map";

    button.addEventListener("click", () => {
      map.setView([site.latitude, site.longitude], 13);
      marker.openPopup();
      showSiteDetails(site);

      document.querySelector("#map").scrollIntoView({
        behavior: "smooth",
      });
    });

    card.append(title, coordinates, button);
    list.append(card);
  });
}

// Handle visitor coordinate searches.
async function searchLaunchSites(event) {
  event.preventDefault();

  const latitude = Number(latitudeInput.value);
  const longitude = Number(longitudeInput.value);

  if (
    latitudeInput.value.trim() === "" ||
    longitudeInput.value.trim() === "" ||
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    status.textContent = "Please enter valid coordinates.";
    return;
  }

  // Centre the map and move the search circle.
  const centre = [latitude, longitude];

  searchCircle.setLatLng(centre);
  map.fitBounds(searchCircle.getBounds());

  // Clear old results before searching.
  markers.clearLayers();
  list.replaceChildren();

  details.replaceChildren();

  const instruction = document.createElement("p");
  instruction.textContent =
    "Select a launch site marker to view its elevation.";
  details.append(instruction);

  status.textContent = "Searching within 100 miles...";
  searchButton.disabled = true;
  searchButton.textContent = "Searching...";

  try {
    const sites = await getLaunchSites(latitude, longitude);

    // Keep sites within the exact radius.
    const nearbySites = sites.filter((site) => {
      const distance = map.distance(centre, [site.latitude, site.longitude]);

      return distance <= RADIUS_METRES;
    });

    displaySites(nearbySites);

    status.textContent =
      nearbySites.length === 0
        ? "No mapped launch sites found within 10 miles."
        : `${nearbySites.length} launch sites found within 10 miles.`;
  } catch (error) {
    console.error("Launch-site API error:", error);
    status.textContent = `Search failed: ${error.message}`;
  } finally {
    searchButton.disabled = false;
    searchButton.textContent = "Search Launch Sites";
  }
}

// Only search when the user submits the form.
form.addEventListener("submit", searchLaunchSites);
