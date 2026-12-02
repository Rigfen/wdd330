import { loadHeaderFooter } from "./utils.js";

loadHeaderFooter().catch(console.error);


import {
  getSavedLocations,
  removeSavedLocation,
} from "./savedLocations.js";


const savedLocationList = document.querySelector("#saved-location-list");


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
