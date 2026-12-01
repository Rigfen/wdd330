
import { loadHeaderFooter } from "./utils.js";
import { getLaunchSites, getElevation } from "./api.js";

loadHeaderFooter().catch(console.error);

const locationList = document.querySelector("#location-list");
const locationStatus = document.querySelector("#location-status");

async function displayLaunchSites() {
  locationStatus.textContent = "Loading launch sites...";

  try {
    const sites = await getLaunchSites();

    locationList.replaceChildren();

    if (sites.length === 0) {
      locationStatus.textContent = "No launch sites found in this area.";
      return;
    }

    locationStatus.textContent = `${sites.length} launch sites found`;

    sites.forEach((site) => {
      const card = document.createElement("article");
      card.className = "location-card";

      const title = document.createElement("h3");
      title.textContent = site.name;

      const coordinates = document.createElement("p");
      coordinates.textContent =
        `Coordinates: ${site.latitude.toFixed(4)}, ` +
        site.longitude.toFixed(4);

      const elevationText = document.createElement("p");
      elevationText.textContent = "Elevation: not loaded";

      const button = document.createElement("button");
      button.className = "btn";
      button.textContent = "Get Elevation";

      button.addEventListener("click", async () => {
        button.disabled = true;
        elevationText.textContent = "Loading elevation...";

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
          console.error(error);
          elevationText.textContent =
            "Unable to retrieve elevation.";
        } finally {
          button.disabled = false;
        }
      });

      card.append(title, coordinates, elevationText, button);
      locationList.append(card);
    });
  } catch (error) {
    console.error("Launch site error:", error);
    locationStatus.textContent =
      "Unable to load launch sites. Please try again later.";
  }
}

displayLaunchSites();
