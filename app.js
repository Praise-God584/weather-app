// =============================
// CONFIGURATION
// =============================
const apiUrl = "https://api.openweathermap.org/data/2.5/forecast";
const apiKey =  "b6efe96c46254681cc507399e8302737"; // Never expose real API keys in production

// =============================
// DOM ELEMENTS
// =============================
const searchBtn = document.getElementById("searchBtn");
const cityInput = document.getElementById("cityInput");
const clearBtn = document.getElementById("clearBtn");
const weatherContainer = document.getElementById("weatherContainer");
const spinner = document.getElementById("spinner");

// =============================
// LOCAL STORAGE (SEARCH HISTORY)
// =============================
let searchHistory =
  JSON.parse(localStorage.getItem("weatherHistory")) || [];

// =============================
// SPINNER CONTROL
// =============================
function showSpinner() {
  spinner.classList.remove("hidden");
}

function hideSpinner() {
  spinner.classList.add("hidden");
}

// =============================
// FETCH WEATHER DATA
// =============================
async function fetchWeatherData(city) {
  if (!city) {
    throw new Error("City name cannot be empty");
  }
  const response = await fetch(
    `${apiUrl}?q=${city}&appid=${apiKey}&units=imperial`
  );

  if (!response.ok) {
    throw new Error("City not found");
  }

  return response.json();
}

// =============================
// WEATHER ICON
// =============================
function getWeatherIcon(iconCode) {
  return `https://openweathermap.org/img/wn/${iconCode}@2x.png`;
}

// =============================
// BACKGROUND CONTROLLER
// =============================
function changeBackground(condition) {
  const body = document.body;
  const weather = condition.toLowerCase();

  const backgrounds = {
    clear: "https://images.unsplash.com/photo-1501973801540-537f08ccae7b",
    clouds: "https://images.unsplash.com/photo-1499346030926-9a72daac6c63",
    rain: "https://images.unsplash.com/photo-1501696461441-0b8c3c64f1df",
    drizzle: "https://images.unsplash.com/photo-1501696461441-0b8c3c64f1df",
    thunderstorm:
      "https://images.unsplash.com/photo-1500673922987-e212871fec22",
    snow: "https://images.unsplash.com/photo-1608889175123-8ee362201f90",
    default: "https://images.unsplash.com/photo-1507525428034-b723cf961d3e",
  };

  body.style.backgroundImage = `url('${
    backgrounds[weather] || backgrounds.default
  }')`;
  body.style.backgroundSize = "cover";
  body.style.backgroundPosition = "center";
}

// =============================
// DISPLAY CURRENT WEATHER
// =============================
function displayCurrentWeather(data) {
  const current = data.list[0];
  const iconUrl = getWeatherIcon(current.weather[0].icon);

  weatherContainer.innerHTML = `
        <h2>${data.city.name}</h2>
        <img src="${iconUrl}" alt="Weather Icon">
        <p><strong>${current.main.temp}°F</strong></p>
        <p>${current.weather[0].description}</p>
        <p>Humidity: ${current.main.humidity}%</p>
        <p>Wind Speed: ${current.wind.speed} mph</p>
    `;

  changeBackground(current.weather[0].main);
}

// =============================
// DISPLAY 5-DAY FORECAST
// =============================
function displayForecast(data) {
  const dailyData = data.list
    .filter((item) => item.dt_txt.includes("12:00:00"))
    .slice(0, 5);

  let forecastHTML = `
        <h3 class="forecast-title">5-Day Forecast</h3>
        <div class="forecast-grid">
    `;

  dailyData.forEach((day) => {
    const iconUrl = getWeatherIcon(day.weather[0].icon);
    const date = new Date(day.dt_txt);

    const formattedDate = date.toLocaleDateString("en-US", {
      weekday: "short",
      month: "short",
      day: "numeric",
    });

    forecastHTML += `
            <div class="forecast-card">
                <img src="${iconUrl}" alt="Weather Icon">
                <div class="forecast-info">
                    <p class="forecast-date">${formattedDate}</p>
                    <p class="forecast-temp">${Math.round(
                      day.main.temp
                    )}°F</p>
                    <p class="forecast-desc">${day.weather[0].main}</p>
                </div>
            </div>
        `;
  });

  forecastHTML += `</div>`;
  weatherContainer.innerHTML += forecastHTML;
}

// =============================
// CLEAR DISPLAY
// =============================
function clearWeather() {
  weatherContainer.innerHTML = "";
}

// =============================
// SAVE SEARCH HISTORY
// =============================
function saveToHistory(city) {
  const formattedCity = city.toLowerCase();

  if (!searchHistory.includes(formattedCity)) {
    searchHistory.push(formattedCity);
    localStorage.setItem(
      "weatherHistory",
      JSON.stringify(searchHistory)
    );
  }
}

// =============================
// MAIN CONTROLLER
// =============================
async function getWeather(city) {
  try {
    clearWeather();
    showSpinner();

    const data = await fetchWeatherData(city);

    displayCurrentWeather(data);
    displayForecast(data);
    saveToHistory(city);
  } catch (error) {
    weatherContainer.innerHTML = `
            <p style="color:red; font-weight:bold;">
                ${error.message}
            </p>
        `;
  } finally {
    hideSpinner();
  }
}

// =============================
// EVENT HANDLERS
// =============================
function handleSearch() {
  const city = cityInput.value.trim();

  if (!city) {
    alert("Please enter a city name");
    return;
  }

  getWeather(city);
}

searchBtn.addEventListener("click", handleSearch);

cityInput.addEventListener("keypress", (event) => {
  if (event.key === "Enter") {
    handleSearch();
  }
});

clearBtn.addEventListener("click", () => {
  clearWeather();
  cityInput.value = "";
  changeBackground("default");
});

const historyContainer = document.getElementById("historyContainer");

historyBtn.addEventListener("click", () => {
  historyContainer.innerHTML = ""; // Clear previous display

  if (searchHistory.length === 0) {
    historyContainer.innerHTML = "<p>No search history yet!</p>";
    return;
  }

  const title = document.createElement("h3");
  title.textContent = "Search History";
  historyContainer.appendChild(title);

  searchHistory.forEach((city) => {
    const button = document.createElement("button");
    button.textContent = city;
    button.classList.add("history-item");

    // Make history clickable
    button.addEventListener("click", () => {
      getWeather(city);
    });

    historyContainer.appendChild(button);
  });
});


