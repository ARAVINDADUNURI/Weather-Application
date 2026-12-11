
const API_KEY = "Weather-API-Key";
const API_BASE_URL = "https://api.openweathermap.org/data/2.5/weather";

const searchInput = document.getElementById("search-input");
const searchBtn = document.getElementById("search-btn");
const locationBtn = document.getElementById("location-btn");
const loading = document.getElementById("loading");
const error = document.getElementById("error");
const errorMessage = document.getElementById("error-message");
const weatherDisplay = document.getElementById("weather-display");

const WEATHER_ICONS = {
    Clear: "img/sun.png",
    Clouds: "img/cloud.png",
    Rain: "img/rain.png",
    Drizzle: "img/rain.png",
    Snow: "img/snow.png",
    Mist: "img/mist.png",
    Fog: "img/mist.png",
    Haze: "img/haze.png",
    Smoke: "img/haze.png",
    Thunderstorm: "img/thunderstorm.png"
};

const WEATHER_BACKGROUNDS = {
    Clear: "clear",
    Clouds: "clouds",
    Rain: "rain",
    Drizzle: "rain",
    Snow: "snow",
    Mist: "mist",
    Fog: "mist",
    Haze: "mist",
    Smoke: "mist",
    Thunderstorm: "thunderstorm"
};

// Show Loading
function showLoading() {
    loading.classList.remove("hidden");
    error.classList.add("hidden");
    weatherDisplay.classList.add("hidden");
}

// Show Error
function showError(message) {
    loading.classList.add("hidden");
    weatherDisplay.classList.add("hidden");
    error.classList.remove("hidden");
    errorMessage.textContent = message;
}

// Show Weather
function showWeather() {
    loading.classList.add("hidden");
    error.classList.add("hidden");
    weatherDisplay.classList.remove("hidden");
}

// Fetch Weather By Coordinates
async function fetchWeatherByCoords(lat, lon) {
    const url = `${API_BASE_URL}?lat=${lat}&lon=${lon}&units=metric&appid=${API_KEY}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("Unable to fetch weather data");
    }

    return await response.json();
}

// Fetch Weather By City
async function fetchWeatherByCity(city) {
    const url = `${API_BASE_URL}?q=${encodeURIComponent(city)}&units=metric&appid=${API_KEY}`;

    const response = await fetch(url);

    if (!response.ok) {
        throw new Error("City not found. Please check the spelling and try again.");
    }

    return await response.json();
}

// Get Current Location Weather
async function getCurrentLocationWeather() {
    showLoading();

    try {
        if (!navigator.geolocation) {
            throw new Error("Geolocation is not supported by your browser.");
        }

        const position = await new Promise((resolve, reject) => {
            navigator.geolocation.getCurrentPosition(resolve, reject, {
                timeout: 10000,
                enableHighAccuracy: true
            });
        });

        const { latitude, longitude } = position.coords;

        const weatherData = await fetchWeatherByCoords(latitude, longitude);

        displayWeather(weatherData);

    } catch (err) {
        console.error("Location error:", err);

        if (err.code === 1) {
            showError("Location access denied. Please enable location services or search for a city.");
        } else if (err.code === 2) {
            showError("Unable to determine your location. Please search for a city.");
        } else if (err.code === 3) {
            showError("Location request timed out. Please search for a city.");
        } else {
            showError(err.message || "Unable to get your location. Please search for a city.");
        }
    }
}

// Search Weather
async function searchWeather() {
    const city = searchInput.value.trim();

    if (!city) {
        showError("Please enter a city name.");
        return;
    }

    showLoading();

    try {
        const weatherData = await fetchWeatherByCity(city);

        displayWeather(weatherData);

        searchInput.value = "";

    } catch (err) {
        console.error("Search error:", err);

        showError(err.message || "Unable to find weather data for this city.");
    }
}

// Format Time
function formatTime(timestamp, timezone) {
    const date = new Date((timestamp + timezone) * 1000);

    const hours = date.getUTCHours().toString().padStart(2, "0");
    const minutes = date.getUTCMinutes().toString().padStart(2, "0");

    return `${hours}:${minutes}`;
}

// Get Current Date And Time
function getCurrentDateTime() {
    const now = new Date();

    const options = {
        weekday: "long",
        year: "numeric",
        month: "long",
        day: "numeric",
        hour: "2-digit",
        minute: "2-digit"
    };

    return now.toLocaleDateString("en-US", options);
}

// Display Weather
function displayWeather(data) {

    document.getElementById("city-name").textContent =
        `${data.name}, ${data.sys.country}`;

    document.getElementById("date-time").textContent =
        getCurrentDateTime();

    const weatherCondition = data.weather[0].main;

    const weatherIcon =
        WEATHER_ICONS[weatherCondition] || "img/sun.png";

    document.getElementById("weather-icon").src = weatherIcon;

    document.getElementById("temp").textContent =
        Math.round(data.main.temp);

    document.getElementById("weather-description").textContent =
        data.weather[0].description;

    // Update Weather Details
    document.getElementById("feels-like").textContent =
        `${Math.round(data.main.feels_like)}°C`;

    document.getElementById("humidity").textContent =
        `${data.main.humidity}%`;

    document.getElementById("wind-speed").textContent =
        `${data.wind.speed} m/s`;

    document.getElementById("pressure").textContent =
        `${data.main.pressure} hPa`;

    document.getElementById("visibility").textContent =
        `${(data.visibility / 1000).toFixed(1)} km`;

    document.getElementById("cloudiness").textContent =
        `${data.clouds.all}%`;

    // Update Sun Times
    document.getElementById("sunrise").textContent =
        formatTime(data.sys.sunrise, data.timezone);

    document.getElementById("sunset").textContent =
        formatTime(data.sys.sunset, data.timezone);

    // Update Background
    updateBackground(weatherCondition);

    // Show Weather Display
    showWeather();
}

// Update Background
function updateBackground(condition) {
    document.body.className = "";

    const bgClass = WEATHER_BACKGROUNDS[condition] || "clear";

    document.body.classList.add(bgClass);
}

// Event Listeners
searchBtn.addEventListener("click", searchWeather);

searchInput.addEventListener("keypress", (e) => {
    if (e.key === "Enter") {
        searchWeather();
    }
});

locationBtn.addEventListener("click", getCurrentLocationWeather);

// Initialize App
window.addEventListener("load", () => {
    getCurrentLocationWeather();
});
