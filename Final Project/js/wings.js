import { loadHeaderFooter } from "./utils.js";

loadHeaderFooter().catch(console.error);

let allWings = [];

// Load the wing JSON file
async function loadWings() {
  const status = document.querySelector("#wing-status");

  status.textContent = "Loading wings...";

  try {
    const response = await fetch("/data/wings.json");

    if (!response.ok) {
      throw new Error("Failed to load wing data.");
    }

    allWings = await response.json();

    displayWings(allWings);
  } catch (error) {
    console.error("Wing loading error:", error);
    status.textContent = "Unable to load wing information.";
  }
}


function displayWings(wings) {
  const wingList = document.querySelector("#wing-list");
  const status = document.querySelector("#wing-status");

  wingList.replaceChildren();

  status.textContent =
    `${wings.length} wing${wings.length === 1 ? "" : "s"} found`;

  if (wings.length === 0) {
    status.textContent = "No wings match your search.";
    return;
  }

  wings.forEach((wing) => {
    // Create the wing card
    const card = document.createElement("article");
    card.className = "wing-card";

    // Create the wing picture
    const image = document.createElement("img");
    image.src = wing.image;
    image.alt = `${wing.manufacturer} ${wing.model} paraglider`;
    image.loading = "lazy";

    // Create card content
    const content = document.createElement("div");
    content.className = "card-content";

    // Manufacturer and model
    const title = document.createElement("h3");
    title.textContent =
      `${wing.manufacturer} ${wing.model}`;

    // Certification
    const certification = document.createElement("span");
    certification.className = "certification";
    certification.textContent = wing.certification;

    // Category
    const category = document.createElement("p");
    category.textContent = `Category: ${wing.category}`;

    // Description
    const description = document.createElement("p");
    description.textContent = wing.description;

    // Put everything into the card
    content.append(
      title,
      certification,
      category,
      description
    );

    card.append(image, content);
    wingList.append(card);
  });
}

// Search and filter wings
function filterWings() {
  const search = document
    .querySelector("#wing-search")
    .value.toLowerCase()
    .trim();

  const certification = document.querySelector("#certification-filter").value;

  const filtered = allWings.filter((wing) => {
    const name = `${wing.manufacturer} ${wing.model}`.toLowerCase();

    const matchesSearch = name.includes(search);

    const matchesCertification =
      certification === "all" || wing.certification === certification;

    return matchesSearch && matchesCertification;
  });

  displayWings(filtered);
}

// Listen for search and filter changes
document.querySelector("#wing-search").addEventListener("input", filterWings);

document
  .querySelector("#certification-filter")
  .addEventListener("change", filterWings);

// Start the page
loadWings();
card.append(content);