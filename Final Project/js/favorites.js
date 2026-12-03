
import { loadHeaderFooter } from "./utils.js";

loadHeaderFooter().catch(console.error);

const STORAGE_KEY = "skyridge-saved-locations";

const savedLocationList = document.querySelector("#saved-location-list");


function getSavedLocations() {
  try {
    const data = JSON.parse(localStorage.getItem(STORAGE_KEY));
    return Array.isArray(data) ? data : [];
  } catch (error) {
    console.error("Unable to read saved locations:", error);
    return [];
  }
}


function removeSavedLocation(id) {
  const updated = getSavedLocations().filter(
    (location) => location.id !== id
  );

  localStorage.setItem(STORAGE_KEY, JSON.stringify(updated));
}


function displaySavedLocations() {
  const locations = getSavedLocations();

  savedLocationList.replaceChildren();

  if (locations.length === 0) {
    const message = document.createElement("p");
    message.textContent = "You haven't saved any launch sites yet.";
    savedLocationList.append(message);
    return;
  }

  locations.forEach((site) => {
    const card = document.createElement("article");
    card.className = "location-card";

    const title = document.createElement("h3");
    title.textContent = site.name;

    const coordinates = document.createElement("p");
    coordinates.textContent =
      `Latitude: ${site.latitude.toFixed(5)}, ` +
      `Longitude: ${site.longitude.toFixed(5)}`;

    // Open the saved location on OpenStreetMap
    const mapLink = document.createElement("a");
    mapLink.className = "btn";
    mapLink.textContent = "View on Map";

    mapLink.href =
      `https://www.openstreetmap.org/?mlat=${site.latitude}` +
      `&mlon=${site.longitude}` +
      `#map=13/${site.latitude}/${site.longitude}`;

    mapLink.target = "_blank";
    mapLink.rel = "noopener noreferrer";

    
    const removeButton = document.createElement("button");
    removeButton.className = "btn";
    removeButton.textContent = "Remove";

    removeButton.addEventListener("click", () => {
      removeSavedLocation(site.id);
      displaySavedLocations();
    });

    card.append(title, coordinates, mapLink, removeButton);
    savedLocationList.append(card);
  });
}

displaySavedLocations();
