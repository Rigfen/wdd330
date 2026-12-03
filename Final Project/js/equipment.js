
import { loadHeaderFooter } from "./utils.js";

loadHeaderFooter().catch(console.error);

let allEquipment = [];

// Load both data files

async function loadEquipment() {
  const status = document.querySelector("#equipment-status");

  status.textContent = "Loading wings and equipment...";

  // Load wings and equipment independently
  const results = await Promise.allSettled([
    fetch("/data/wings.json").then(async (response) => {
      if (!response.ok) {
        throw new Error(`Wings: HTTP ${response.status}`);
      }

      return response.json();
    }),

    fetch("/data/equipment.json").then(async (response) => {
      if (!response.ok) {
        throw new Error(`Equipment: HTTP ${response.status}`);
      }

      return response.json();
    }),
  ]);

  const [wingsResult, equipmentResult] = results;

  let wings = [];
  let equipment = [];
  const errors = [];

  if (wingsResult.status === "fulfilled") {
    wings = wingsResult.value;
    console.log("Wings loaded:", wings.length);
  } else {
    console.error("Wings error:", wingsResult.reason);
    errors.push("wings");
  }

  if (equipmentResult.status === "fulfilled") {
    equipment = equipmentResult.value;
    console.log("Equipment loaded:", equipment.length);
  } else {
    console.error("Equipment error:", equipmentResult.reason);
    errors.push("equipment");
  }

  // Convert wings into equipment cards
  const formattedWings = wings.map((wing) => ({
    id: `wing-${wing.id}`,
    name: `${wing.manufacturer} ${wing.model}`,
    category: "Wings",
    certification: wing.certification,
    description: wing.description,
    image: wing.image,
  }));

  const formattedEquipment = equipment.map((item) => ({
    ...item,
    id: `equipment-${item.id}`,
  }));

  allEquipment = [...formattedWings, ...formattedEquipment];

  displayEquipment(allEquipment);

  if (errors.length > 0) {
    status.textContent +=
      ` — Could not load: ${errors.join(", ")}`;
  }
}


// Display equipment cards
function displayEquipment(items) {
  const list = document.querySelector("#equipment-list");
  const status = document.querySelector("#equipment-status");

  list.replaceChildren();

  status.textContent =
    `${items.length} item${items.length === 1 ? "" : "s"} found`;

  if (items.length === 0) {
    status.textContent = "No equipment matches your search.";
    return;
  }

  items.forEach((item) => {
    const card = document.createElement("article");
    card.className = "equipment-card";

    // Equipment image
    if (item.image) {
      const image = document.createElement("img");
      image.src = item.image;
      image.alt = item.name;
      image.loading = "lazy";
      card.append(image);
    }

    const content = document.createElement("div");
    content.className = "card-content";

    // Name
    const title = document.createElement("h3");
    title.textContent = item.name;

    // Category
    const category = document.createElement("p");
    category.textContent = `Category: ${item.category}`;

    content.append(title, category);

    // Wing certification
    if (item.certification) {
      const certification = document.createElement("span");
      certification.className = "certification";
      certification.textContent = item.certification;

      content.append(certification);
    }

    // Description
    const description = document.createElement("p");
    description.textContent = item.description || "";

    content.append(description);

    card.append(content);
    list.append(card);
  });
}

// Filter by search, equipment type, and wing certification
function filterEquipment() {
  const search = document
    .querySelector("#equipment-search")
    .value.toLowerCase()
    .trim();

  const category = document.querySelector("#equipment-filter").value;

  const certification = document.querySelector(
    "#certification-filter"
  ).value;

  const filtered = allEquipment.filter((item) => {
    const searchableText = `
      ${item.name}
      ${item.category}
      ${item.description || ""}
    `.toLowerCase();

    const matchesSearch = searchableText.includes(search);

    const matchesCategory =
      category === "all" || item.category === category;

    // Certification only applies to wings.
    const matchesCertification =
      certification === "all" ||
      (
        item.category === "Wings" &&
        item.certification === certification
      );

    return (
      matchesSearch &&
      matchesCategory &&
      matchesCertification
    );
  });

  displayEquipment(filtered);
}

// Search as the visitor types
document
  .querySelector("#equipment-search")
  .addEventListener("input", filterEquipment);

document
  .querySelector("#equipment-filter")
  .addEventListener("change", filterEquipment);

document
  .querySelector("#certification-filter")
  .addEventListener("change", filterEquipment);

// Load everything when the page opens
loadEquipment();
