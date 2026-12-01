
import { loadHeaderFooter } from "./utils.js";
import { getLaunchSites, getElevation } from "./api.js";

loadHeaderFooter().catch(console.error);

const status = document.querySelector("#location-status");
const list = document.querySelector("#location-list");
const details = document.querySelector("#location-details");


const map = L.map("map").setView([46.95, 7.0], 9);


L.tileLayer("https://tile.openstreetmap.org/{z}/{x}/{y}.png", {
  maxZoom: 19,
  attribution:
    '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors',
}).addTo(map);

// Put all launch-site markers in this group.
const markers = L.featureGroup().addTo(map);

// Show information about one launch site.
async function showSiteDetails(site) {
  details.replaceChildren();

  const heading = document.createElement("h2");
  heading.textContent = site.name;

  const coordinates = document.createElement("p");
  coordinates.textContent =
    `Coordinates: ${site.latitude.toFixed(4)}, ` +
    site.longitude.toFixed(4);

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
        : `Elevation: ${elevation} metres`;
  } catch (error) {
    console.error("Elevation API error:", error);
    elevationText.textContent =
      `Unable to retrieve elevation: ${error.message}`;
  }
}


function displaySites(sites) {
  list.replaceChildren();
  markers.clearLayers();

  const validSites = sites.filter(
    (site) =>
      Number.isFinite(site.latitude) &&
      Number.isFinite(site.longitude)
  );

  validSites.forEach((site) => {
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
      `${site.latitude.toFixed(4)}, ` +
      site.longitude.toFixed(4);

    const button = document.createElement("button");
    button.className = "btn";
    button.textContent = "View on Map";

    button.addEventListener("click", () => {
      map.setView(
        [site.latitude, site.longitude],
        13
      );

      marker.openPopup();
      showSiteDetails(site);

      document.querySelector("#map").scrollIntoView({
        behavior: "smooth",
      });
    });

    card.append(title, coordinates, button);
    list.append(card);
  });

  if (validSites.length > 0) {
    
    map.fitBounds(markers.getBounds(), {
      padding: [30, 30],
      maxZoom: 13,
    });
  }

  return validSites.length;
}


async function loadSites() {
  status.textContent = "Loading launch sites from OpenStreetMap...";

  try {
    const sites = await getLaunchSites();

    const count = displaySites(sites);

    status.textContent =
      count === 0
        ? "No launch sites found in the selected area."
        : `${count} launch sites found. Click a marker to explore.`;
  } catch (error) {
    console.error("Overpass API error:", error);

    
    status.textContent =
      `Unable to load launch sites: ${error.message}. ` +
      "The map is still available.";
  }
}

// Begin loading sites after creating the map.
loadSites();
