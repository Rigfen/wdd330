
import { loadHeaderFooter } from "./utils.js";
import { getElevation, getLaunchSites } from "./api.js";

loadHeaderFooter().catch(console.error);

// Test both APIs
async function testLaunchSites() {
  try {
    const sites = await getLaunchSites();

    console.log("Launch sites found:", sites.length);
    console.log("Launch site data:", sites);

    if (sites.length > 0) {
      const site = sites[0];

      const latitude = site.lat ?? site.center?.lat;
      const longitude = site.lon ?? site.center?.lon;

      const elevation = await getElevation(
        latitude,
        longitude
      );

      console.log("Elevation:", elevation, "meters");
    }
  } catch (error) {
    console.error("API error:", error);
  }
}

testLaunchSites();
