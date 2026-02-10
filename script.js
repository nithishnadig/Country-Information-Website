const ALL_COUNTRIES_API =
  "https://restcountries.com/v3.1/all?fields=name,flags,capital,region,population,languages,currencies";
const COUNTRY_BY_NAME_API = "https://restcountries.com/v3.1/name/";
const REGION_API = "https://restcountries.com/v3.1/region/";
const WIKI_API = "https://en.wikipedia.org/api/rest_v1/page/summary/";
const NEWS_API = "https://gnews.io/api/v4/search";
const UNSPLASH_API = "https://api.unsplash.com/search/photos";

const NEWS_API_KEY = "b528ee663c9607c715ac103a7dca6cd4";
const UNSPLASH_KEY = "ZNXezRp_3uAVmjpKAt0QkMEy_VApD-_IQXkPvoI7yG0";


const searchInput = document.getElementById("searchInput");
const regionFilter = document.getElementById("regionFilter");

const countryList = document.getElementById("country-list");
const countryContainer = document.getElementById("countryContainer");
const leaderContainer = document.getElementById("leaderInfo");
const newsContainer = document.getElementById("newsContainer");
const placesContainer = document.getElementById("placesContainer");


let allCountries = [];


document.addEventListener("DOMContentLoaded", () => {
  loadAllCountries();
  restoreTheme();
  loadCountryDetailsPage();
});

async function loadAllCountries() {
  if (!countryList) return;

  countryList.innerHTML = "<p>Loading countries...</p>";

  try {
    const res = await fetch(ALL_COUNTRIES_API);
    if (!res.ok) throw new Error();

    const data = await res.json();
    allCountries = data;

    renderCountryCards(allCountries);
  } catch {
    countryList.innerHTML =
      "<p>Unable to load countries. Please refresh the page.</p>";
  }
}


function renderCountryCards(list) {
  countryList.innerHTML = "";

  list.forEach(country => {
    if (!country.flags?.svg) return;

    countryList.innerHTML += `
      <div class="country-card clickable"
           onclick="openCountryDetails('${country.name.common}')">
        <img src="${country.flags.svg}" alt="${country.name.common}">
        <div class="country-info">
          <h3>${country.name.common}</h3>
          <p><strong>Capital:</strong> ${country.capital?.[0] || "N/A"}</p>
          <p><strong>Region:</strong> ${country.region}</p>
        </div>
      </div>
    `;
  });
}

searchInput?.addEventListener("input", e => {
  const query = e.target.value.toLowerCase().trim();

  if (!query) {
    renderCountryCards(allCountries);
    return;
  }

  const filtered = allCountries.filter(c =>
    c.name.common.toLowerCase().startsWith(query)
  );

  renderCountryCards(filtered);
});


regionFilter?.addEventListener("change", async e => {
  const region = e.target.value;

  if (region === "all") {
    renderCountryCards(allCountries);
    return;
  }

  countryList.innerHTML = "<p>Loading region...</p>";

  try {
    const res = await fetch(`${REGION_API}${region}`);
    if (!res.ok) throw new Error();

    const data = await res.json();
    renderCountryCards(data);
  } catch {
    countryList.innerHTML = "<p>Failed to load region.</p>";
  }
});


function openCountryDetails(name) {
  window.location.href = `country.html?name=${encodeURIComponent(name)}`;
}


async function loadCountryDetailsPage() {
  const detailsSection = document.getElementById("country-details");
  if (!detailsSection) return;

  const params = new URLSearchParams(window.location.search);
  const countryName = params.get("name");
  if (!countryName) return;

  try {
    const res = await fetch(
      `${COUNTRY_BY_NAME_API}${encodeURIComponent(countryName)}?fullText=true`
    );
    if (!res.ok) throw new Error();

    const data = await res.json();
    const country = data[0];

    detailsSection.innerHTML = `
      <div class="details-card">
        <img src="${country.flags.svg}">
        <div class="details-info">
          <h2>${country.name.common}</h2>
          <p><strong>Capital:</strong> ${country.capital?.[0]}</p>
          <p><strong>Region:</strong> ${country.region}</p>
          <p><strong>Population:</strong> ${country.population.toLocaleString()}</p>
          <p><strong>Languages:</strong> ${
            Object.values(country.languages || {}).join(", ")
          }</p>
          <p><strong>Currencies:</strong> ${
            Object.values(country.currencies || {})[0]?.name || "N/A"
          }</p>
        </div>
      </div>
    `;

    getLeaderInfo(country.name.common);
    getCountryNews(country.name.common);
    getCountryImages(country.name.common);
  } catch {
    detailsSection.innerHTML = "<p>Unable to load country details.</p>";
  }
}


async function getLeaderInfo(country) {
  if (!leaderContainer) return;

  try {
    const res = await fetch(`${WIKI_API}${country}`);
    if (!res.ok) throw new Error();

    const data = await res.json();
    leaderContainer.innerHTML = `
      <h3>Government & Leadership</h3>
      <p>${data.extract || "Information not available."}</p>
    `;
  } catch {
    leaderContainer.innerHTML = "<p>Leader information unavailable.</p>";
  }
}


async function getCountryNews(country) {
  if (!newsContainer) return;

  try {
    const res = await fetch(
      `${NEWS_API}?q=${country}&lang=en&max=5&token=${NEWS_API_KEY}`
    );
    if (!res.ok) throw new Error();

    const data = await res.json();
    newsContainer.innerHTML = "<h3>Latest News</h3>";

    if (!data.articles?.length) {
      newsContainer.innerHTML += "<p>No news available.</p>";
      return;
    }

    data.articles.forEach(n => {
      newsContainer.innerHTML += `
        <div class="news-card">
          <h4>${n.title}</h4>
          <a href="${n.url}" target="_blank">Read more</a>
        </div>
      `;
    });
  } catch {
    newsContainer.innerHTML = "<p>News temporarily unavailable.</p>";
  }
}


async function getCountryImages(country) {
  if (!placesContainer) return;

  try {
    const res = await fetch(
      `${UNSPLASH_API}?query=${country} landmarks&per_page=6&client_id=${UNSPLASH_KEY}`
    );
    if (!res.ok) throw new Error();

    const data = await res.json();
    placesContainer.innerHTML = "<h3>Famous Places</h3>";

    data.results.forEach(img => {
      placesContainer.innerHTML += `
        <img src="${img.urls.small}" alt="${country}">
      `;
    });
  } catch {
    placesContainer.innerHTML = "<p>Images unavailable.</p>";
  }
}


function toggleDark() {
  document.body.classList.toggle("light");
  document.body.classList.toggle("dark");

  localStorage.setItem(
    "theme",
    document.body.classList.contains("light") ? "light" : "dark"
  );
}

function restoreTheme() {
  const saved = localStorage.getItem("theme");
  if (saved) {
    document.body.classList.remove("light", "dark");
    document.body.classList.add(saved);
  }
}


window.openCountryDetails = openCountryDetails;
window.toggleDark = toggleDark;
