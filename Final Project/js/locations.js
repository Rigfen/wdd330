import { loadHeaderFooter } from "./utils.js";
import { getElevation } from "./api.js";

loadHeaderFooter().catch(console.error);

async function testElevation() {
  try {
    const elevation = await getElevation(52.52, 13.41);
    console.log("Elevation:", elevation, "meters");
  } catch (error) {
    console.error("Elevation API error:", error);
  }
}

testElevation();
