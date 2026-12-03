
import { loadHeaderFooter } from "./utils.js";
import { getLaunchSites, getElevation } from "./api.js";

loadHeaderFooter().catch(console.error);

// Saved locations
const STORAGE_KEY = "skyridge-saved-locations";
const RADIUS_METRES = 160934.4; // 100 miles

function getSavedLocations() {
  try {
    const saved = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(saved) ? saved : [];
  } catch (error) {
    console.error("Unable to read saved locations:", error);
    return [];
  }
}

function saveLocation(location) {
  const saved = getSavedLocations();

  if (saved.some((item) => item.id === location.id)) {
    return false;
  }

  saved.push(location);
  localStorage.setItem(STORAGE_KEY, JSON.stringify(saved));
  return true;
}

function isLocationSaved(id) {
  return getSavedLocations().some((item) => item.id === id);
}

// Page elements
const form = document.querySelector("#location-search-form");
const latitudeInput = document.querySelector("#latitude");
const longitudeInput = document.querySelector("#longitude");
const status = document.querySelector("#location-status");
const list = document.querySelector("#location-list");
const details = document.querySelector("#location-details");
const searchButton = document.querySelector("#search-sites");
const saveCoordinatesButton = document.querySelector("#save-coordinates");

// Initialize the map
const startingLatitude = Number(latitudeInput.value);
const startingLongitude = Number(longitudeInput.value);

const map = L.map("map").setView(
  [startingLatitude, startingLongitude],
  8
);

L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

const markers = L.featureGroup().addTo(map);

// Display the search radius
const searchCircle = L.circle(
  [startingLatitude, startingLongitude],
  {
    radius: RADIUS_METRES,
    color: "#176b87",
    fillColor: "#64ccc5",
    fillOpacity: 0.12,
    weight: 2,
  }
).addTo(map);

map.fitBounds(searchCircle.getBounds());

window.addEventListener("load", () => {
  map.invalidateSize();
});

// Validate visitor coordinates
function getCoordinates() {
  if (!form.reportValidity()) {
    return null;
  }

  const latitude = Number(latitudeInput.value);
  const longitude = Number(longitudeInput.value);

  if (
    !Number.isFinite(latitude) ||
    !Number.isFinite(longitude) ||
    latitude < -90 ||
    latitude > 90 ||
    longitude < -180 ||
    longitude > 180
  ) {
    status.textContent = "Please enter valid coordinates.";
    return null;
  }

  return { latitude, longitude };
}

// Show elevation for a selected launch site
async function showSiteDetails(site) {
  details.replaceChildren();

  const heading = document.createElement("h2");
  heading.textContent = site.name;

  const coordinates = document.createElement("p");
  coordinates.textContent =
    `Coordinates: ${site.latitude.toFixed(5)}, ` +
    site.longitude.toFixed(5);

  const elevationText = document.createElement("p");
  elevationText.textContent = "Loading elevation...";

  details.append(heading, coordinates, elevationText);

  try {
    const elevation = await getElevation(
      site.latitude,
      site.longitude
    );

    elevationText.textContent =
      elevation === null
        ? "Elevation unavailable"
        : `Terrain elevation: ${elevation} metres`;
  } catch (error) {
    console.error("Elevation API error:", error);
    elevationText.textContent = "Unable to retrieve elevation.";
  }
}

// Display launch sites and Save Location buttons
function displaySites(sites) {
  list.replaceChildren();
  markers.clearLayers();

  sites.forEach((site) => {
    const marker = L.marker([
      site.latitude,
      site.longitude,
    ]).addTo(markers);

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
      `${site.latitude.toFixed(5)}, ` +
      site.longitude.toFixed(5);

    // View site on map
    const viewButton = document.createElement("button");
    viewButton.className = "btn";
    viewButton.textContent = "View on Map";

    viewButton.addEventListener("click", () => {
      map.setView([site.latitude, site.longitude], 13);
      marker.openPopup();
      showSiteDetails(site);

      document.querySelector("#map").scrollIntoView({
        behavior: "smooth",
      });
    });

    // Save site to Favorites
    const saveButton = document.createElement("button");
    saveButton.className = "btn save-location-btn";

    function updateSaveButton() {
      const saved = isLocationSaved(site.id);
      saveButton.textContent = saved ? "Saved ✓" : "Save Location";
      saveButton.disabled = saved;
    }

    saveButton.addEventListener("click", () => {
      try {
        if (saveLocation(site)) {
          updateSaveButton();
          status.textContent = `${site.name} saved to Favorites!`;
        }
      } catch (error) {
        console.error("Save failed:", error);
        status.textContent = "Unable to save this location.";
      }
    });

    updateSaveButton();

    card.append(title, coordinates, viewButton, saveButton);
    list.append(card);
  });
}

// Search for launch sites within 100 miles
async function searchLaunchSites(event) {
  event.preventDefault();

  const coordinates = getCoordinates();
  if (!coordinates) return;

  const { latitude, longitude } = coordinates;
  const centre = [latitude, longitude];

  // Move the map and search circle immediately
  searchCircle.setLatLng(centre);
  map.fitBounds(searchCircle.getBounds());

  markers.clearLayers();
  list.replaceChildren();

  details.replaceChildren();
  const message = document.createElement("p");
  message.textContent =
    "Select a launch site marker to view its elevation.";
  details.append(message);

  status.textContent = "Searching for launch sites within 100 miles...";
  searchButton.disabled = true;
  searchButton.textContent = "Searching...";

  try {
    const sites = await getLaunchSites(latitude, longitude);

    // Keep markers inside the 100-mile circle
    const nearbySites = sites.filter((site) => {
      return (
        map.distance(
          centre,
          [site.latitude, site.longitude]
        ) <= RADIUS_METRES
      );
    });

    displaySites(nearbySites);

    status.textContent =
      nearbySites.length === 0
        ? "No mapped launch sites found within 100 miles."
        : `${nearbySites.length} launch sites found within 100 miles.`;
  } catch (error) {
    console.error("Launch-site API error:", error);
    status.textContent = `Search failed: ${error.message}`;
  } finally {
    searchButton.disabled = false;
    searchButton.textContent = "Search Launch Sites";
  }
}

form.addEventListener("submit", searchLaunchSites);

// Save coordinates entered by the visitor
if (saveCoordinatesButton) {
  saveCoordinatesButton.addEventListener("click", () => {
    const coordinates = getCoordinates();
    if (!coordinates) return;

    const { latitude, longitude } = coordinates;

    const location = {
      id: `custom-${latitude.toFixed(6)}-${longitude.toFixed(6)}`,
      name: `Custom Location (${latitude.toFixed(4)}, ${longitude.toFixed(4)})`,
      latitude,
      longitude,
    };

    try {
      const saved = saveLocation(location);

      status.textContent = saved
        ? "Your coordinates were saved to Favorites!"
        : "These coordinates are already saved.";
    } catch (error) {
      console.error("Save failed:", error);
      status.textContent = "Unable to save these coordinates.";
    }
  });
}
