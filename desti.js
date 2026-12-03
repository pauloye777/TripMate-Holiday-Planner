const OPENWEATHER_API_KEY = "38f4e314f58c5dce23417a02aa324b0a";

const citySearchInput = document.getElementById("citySearch");
const searchBtn = document.getElementById("searchBtn");
const quickCityButtons = document.querySelectorAll(".quick-city");
const statusMessage = document.getElementById("statusMessage");
const resultsContainer = document.getElementById("resultsContainer");

const ALLOWED_DESTINATIONS = {
    paris: { name: "Paris", country: "France", countryCode: "FR" },
    rome: { name: "Rome", country: "Italy", countryCode: "IT" },
    barcelona: { name: "Barcelona", country: "Spain", countryCode: "ES" },
    amsterdam: { name: "Amsterdam", country: "Netherlands", countryCode: "NL" },
    london: { name: "London", country: "United Kingdom", countryCode: "GB" },
    dublin: { name: "Dublin", country: "Ireland", countryCode: "IE" }
};

function createInfoLine(label, value) {
    const p = document.createElement("p");
    const strong = document.createElement("strong");
    strong.textContent = label + ": ";
    p.appendChild(strong);
    p.appendChild(document.createTextNode(value));
    return p;
}

function getFirstCurrencyText(currencies) {
    if (!currencies) {
        return "N/A";
    }
    for (const code in currencies) {
        const curr = currencies[code];
        if (curr && curr.name) {
            const symbol = curr.symbol ? " (" + curr.symbol + ")" : "";
            return curr.name + symbol;
        }
    }
    return "N/A";
}

function getLanguagesText(languages) {
    if (!languages) {
        return "N/A";
    }
    const list = [];
    for (const key in languages) {
        list.push(languages[key]);
    }
    return list.length > 0 ? list.join(", ") : "N/A";
}

function renderDestinationCard(cityInfo, weatherData, countryData) {
    if (!resultsContainer) {
        return;
    }
    resultsContainer.innerHTML = "";

    // Card 1: Live Weather (OpenWeather API)
    const weatherCard = document.createElement("div");
    weatherCard.className = "card";

    const weatherTitle = document.createElement("h3");
    weatherTitle.textContent = cityInfo.name + ", " + cityInfo.country + " - Live Weather";
    weatherCard.appendChild(weatherTitle);

    const condition =
        weatherData && weatherData.weather && weatherData.weather.length > 0
            ? weatherData.weather[0].description
            : "N/A";
    const temp =
        weatherData && weatherData.main && typeof weatherData.main.temp === "number"
            ? Number(weatherData.main.temp).toFixed(1) + " °C"
            : "N/A";
    const wind =
        weatherData && weatherData.wind && typeof weatherData.wind.speed === "number"
            ? Number(weatherData.wind.speed).toFixed(1) + " m/s"
            : "N/A";

    weatherCard.appendChild(createInfoLine("Condition", condition));
    weatherCard.appendChild(createInfoLine("Temperature", temp));
    weatherCard.appendChild(createInfoLine("Wind Speed", wind));

    const planBtn = document.createElement("a");
    planBtn.href = "planner.html?destination=" + encodeURIComponent(cityInfo.name);
    planBtn.className = "card-action-btn";
    planBtn.textContent = "Plan a Trip to " + cityInfo.name;
    weatherCard.appendChild(planBtn);

    resultsContainer.appendChild(weatherCard);

    // Card 2: Live Country & Travel Info (REST Countries API)
    if (countryData) {
        const infoCard = document.createElement("div");
        infoCard.className = "card";

        const infoTitle = document.createElement("h3");
        infoTitle.textContent = cityInfo.country + " - Travel Info";
        infoCard.appendChild(infoTitle);

        let capital = "N/A";
        if (countryData.capital && countryData.capital.length > 0) {
            capital = countryData.capital[0];
        }
        infoCard.appendChild(createInfoLine("Capital", capital));
        infoCard.appendChild(createInfoLine("Currency", getFirstCurrencyText(countryData.currencies)));
        infoCard.appendChild(createInfoLine("Languages", getLanguagesText(countryData.languages)));

        resultsContainer.appendChild(infoCard);
    }
}

function loadDestinationData(rawInput) {
    const key = (rawInput || "").trim().toLowerCase();

    if (!key) {
        if (statusMessage) {
            statusMessage.textContent = "Please type or pick one of the 6 destinations.";
        }
        return;
    }

    const selected = ALLOWED_DESTINATIONS[key];
    if (!selected) {
        if (statusMessage) {
            statusMessage.textContent =
                "Please select Paris, Rome, Barcelona, Amsterdam, London, or Dublin.";
        }
        return;
    }

    if (statusMessage) {
        statusMessage.textContent = "Fetching live weather and travel info for " + selected.name + "...";
    }
    if (resultsContainer) {
        resultsContainer.innerHTML = "";
    }

    const weatherUrl =
        "https://api.openweathermap.org/data/2.5/weather?q=" +
        encodeURIComponent(selected.name + "," + selected.countryCode) +
        "&units=metric&appid=" +
        encodeURIComponent(OPENWEATHER_API_KEY);
    const countryUrl = "https://restcountries.com/v3.1/alpha/" + selected.countryCode;

    let currentWeather = null;

    fetch(weatherUrl)
        .then(function (weatherResponse) {
            if (!weatherResponse.ok) {
                throw new Error("Weather API failed (" + weatherResponse.status + ")");
            }
            return weatherResponse.json();
        })
        .then(function (weatherJson) {
            currentWeather = weatherJson;
            return fetch(countryUrl)
                .then(function (countryResponse) {
                    return countryResponse.ok ? countryResponse.json() : null;
                })
                .catch(function () {
                    return null;
                });
        })
        .then(function (countryJson) {
            const countryDetails =
                countryJson && countryJson.length > 0 ? countryJson[0] : null;
            renderDestinationCard(selected, currentWeather, countryDetails);
            if (statusMessage) {
                statusMessage.textContent = "Showing live API data for " + selected.name + ".";
            }
        })
        .catch(function (error) {
            if (statusMessage) {
                statusMessage.textContent =
                    "Error loading data for " + selected.name + ". Please try again.";
            }
            console.error(error);
        });
}

function triggerDestinationLookup(rawCity, shouldScroll) {
    const city = (rawCity || "").trim();
    if (city && citySearchInput) {
        citySearchInput.value = city;
    }
    loadDestinationData(city);
    if (shouldScroll && resultsContainer) {
        resultsContainer.scrollIntoView({ behavior: "smooth", block: "nearest" });
    }
}

if (searchBtn) {
    searchBtn.addEventListener("click", function () {
        triggerDestinationLookup(citySearchInput ? citySearchInput.value : "", false);
    });
}

if (citySearchInput) {
    citySearchInput.addEventListener("keydown", function (event) {
        if (event.key === "Enter") {
            event.preventDefault();
            triggerDestinationLookup(citySearchInput.value, false);
        }
    });
}

for (let i = 0; i < quickCityButtons.length; i++) {
    const button = quickCityButtons[i];
    button.addEventListener("click", function () {
        const city = button.getAttribute("data-city") || button.textContent;
        triggerDestinationLookup(city, false);
    });
}

const actionButtons = document.querySelectorAll("button, a");
for (let i = 0; i < actionButtons.length; i++) {
    const btn = actionButtons[i];
    if (btn.textContent.trim().toLowerCase() === "check weather") {
        btn.addEventListener("click", function (event) {
            event.preventDefault();

            let city = btn.getAttribute("data-city");
            if (!city) {
                const card = btn.closest(".card, .destination-card, article, div");
                const heading = card ? card.querySelector("h2, h3, h4") : null;
                if (heading) {
                    city = heading.textContent.split(",")[0].trim();
                }
            }

            if (city) {
                triggerDestinationLookup(city, true);
            }
        });
    }
}

document.addEventListener("DOMContentLoaded", function () {
    loadDestinationData("Dublin");
});