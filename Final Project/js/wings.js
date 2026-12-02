import { loadHeaderFooter } from "./utils.js";

loadHeaderFooter().catch(console.error);

let allWings = [];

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

  status.textContent = `${wings.length} wing${wings.length === 1 ? "" : "s"} found`;

  if (wings.length === 0) {
    status.textContent = "No wings match your search.";
    return;
  }

  wings.forEach((wing) => {
    const card = document.createElement("article");
    card.className = "wing-card";

    const image = document.createElement("img");
    image.src = wing.image;
    image.alt = `${wing.manufacturer} ${wing.model} paraglider`;
    image.loading = "lazy";

    const content = document.createElement("div");
    content.className = "card-content";

    const title = document.createElement("h3");
    title.textContent = `${wing.manufacturer} ${wing.model}`;

    const certification = document.createElement("span");
    certification.className = "certification";
    certification.textContent = wing.certification;

    const category = document.createElement("p");
    category.textContent = `Category: ${wing.category}`;

    const description = document.createElement("p");
    description.textContent = wing.description;

    content.append(title, certification, category, description);

    card.append(image, content);
    wingList.append(card);
  });
}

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

document.querySelector("#wing-search").addEventListener("input", filterWings);

document
  .querySelector("#certification-filter")
  .addEventListener("change", filterWings);

loadWings();
card.append(content);
