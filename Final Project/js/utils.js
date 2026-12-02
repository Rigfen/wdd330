export async function loadHeaderFooter() {
  const base = import.meta.env.BASE_URL;

  if (!document.querySelector('link[rel="icon"]')) {
    const favicon = document.createElement("link");

    favicon.rel = "icon";
    favicon.type = "image/svg+xml";
    favicon.href = "/favicon.ico";

    document.head.appendChild(favicon);
  }

  const [headerResponse, footerResponse] = await Promise.all([
    fetch(`${base}partials/header.html`),
    fetch(`${base}partials/footer.html`),
  ]);

  if (!headerResponse.ok || !footerResponse.ok) {
    throw new Error("Could not load the header or footer.");
  }

  const [headerHTML, footerHTML] = await Promise.all([
    headerResponse.text(),
    footerResponse.text(),
  ]);

  const header = document.querySelector("#main-header");
  const footer = document.querySelector("#main-footer");

  if (header) {
    header.outerHTML = headerHTML;
  }

  if (footer) {
    footer.outerHTML = footerHTML;
  }

  const year = document.querySelector("#current-year");

  if (year) {
    year.textContent = new Date().getFullYear();
  }

  const searchForm = document.querySelector("#search-form");

  if (searchForm) {
    searchForm.addEventListener("submit", (event) => {
      event.preventDefault();

      const searchTerm = document.querySelector("#search-input").value.trim();

      if (!searchTerm) return;

      window.location.href = `${base}equipment/?search=${encodeURIComponent(searchTerm)}`;
    });
  }
}
