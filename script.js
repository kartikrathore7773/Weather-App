const cityinput = document.querySelector(".city-input");
const searchbtn = document.querySelector(".search-btn");

const notFoundSection = document.querySelector(".not-found");
const searchCitySection = document.querySelector(".search-city");
const weatherInfoSection = document.querySelector(".weather-info");
const errorMessageSection = document.querySelector(".error-message");

const countryTxt = document.querySelector(".country-txt");
const tempTxt = document.querySelector(".temp-txt");
const conditionTxt = document.querySelector(".condition-txt");
const humidityValueTxt = document.querySelector(".humidity-value-txt");
const windValueTxt = document.querySelector(".wind-value-txt");
const weatherSummaryImg = document.querySelector(".weather-summary-img");
const currentDateTxt = document.querySelector(".current-date-txt");
const forecastItemsContainer = document.querySelector(".forecast-items-container");
const loader = document.querySelector(".loader");

const apikey = "10fc4892c79a5c8999cf3f1265be2186";

searchbtn.addEventListener("click", () => {
  if (cityinput.value.trim() !== "") {
    updateWeatherinfo(cityinput.value.trim());
    cityinput.value = "";
    cityinput.blur();
  }
});

cityinput.addEventListener("keydown", (event) => {
  if (event.key === "Enter" && cityinput.value.trim() !== "") {
    updateWeatherinfo(cityinput.value.trim());
    cityinput.value = "";
    cityinput.blur();
  }
});

async function getFetchData(endpoint, city) {
  const apiurl = `https://api.openweathermap.org/data/2.5/${endpoint}?q=${city}&appid=${apikey}&units=metric`;
  const response = await fetch(apiurl);
  return response.json();
}

function getWeatherIcon(id) {
  if (id <= 232) return "thunderstorm.svg";
  if (id <= 321) return "drizzle.svg";
  if (id <= 531) return "rain.svg";
  if (id <= 622) return "snow.svg";
  if (id <= 781) return "atmoosphere.svg";
  if (id === 800) return "clear.svg";
  return "clouds.svg";
}

function getCurrentDate() {
  const currentDate = new Date();
  const options = { weekday: "short", month: "short", day: "2-digit" };
  return currentDate.toLocaleDateString("en-GB", options);
}

async function updateWeatherinfo(city) {
  loader.style.display = "block";
  try {
    const weatherData = await getFetchData("weather", city);

    if (weatherData.cod != 200) {
      showDisplaySection(notFoundSection);
      return;
    }

    const {
      name: country,
      main: { temp, humidity },
      weather: [{ id, main }],
      wind: { speed },
    } = weatherData;

    countryTxt.textContent = country;
    tempTxt.textContent = Math.round(temp) + "°C";
    conditionTxt.textContent = main;
    humidityValueTxt.textContent = humidity + "%";
    windValueTxt.textContent = speed + " M/s";
    currentDateTxt.textContent = getCurrentDate();
    weatherSummaryImg.src = `assets/weather/${getWeatherIcon(id)}`;

    await updateForecastInfo(city);
    showDisplaySection(weatherInfoSection);
  } catch {
    showDisplaySection(errorMessageSection);
  } finally {
    loader.style.display = "none";
  }
}

async function updateForecastInfo(city) {
  const forecastData = await getFetchData("forecast", city);

  const timeTaken = "12:00:00";
  const todayDate = new Date().toISOString().split("T")[0];

  forecastItemsContainer.innerHTML = "";

  forecastData.list.forEach((forecastWeather) => {
    if (
      forecastWeather.dt_txt.includes(timeTaken) &&
      !forecastWeather.dt_txt.includes(todayDate)
    ) {
      updateForecastItems(forecastWeather);
    }
  });
}

function updateForecastItems(weatherData) {
  const { dt_txt: date, weather: [{ id }], main: { temp } } = weatherData;
  const dateTaken = new Date(date);
  const dateOption = { day: "2-digit", month: "short" };
  const dateResult = dateTaken.toLocaleDateString("en-US", dateOption);

  const forecastItem = `
    <div class="forcast-items">
      <h5 class="forecast-item-date regular-txt">${dateResult}</h5>
      <img src="assets/weather/${getWeatherIcon(id)}" class="forecast-item-img">
      <h5 class="forecast-item-temp">${Math.round(temp)} °C</h5>
    </div>`;

  forecastItemsContainer.insertAdjacentHTML("beforeend", forecastItem);
}

function showDisplaySection(section) {
  weatherInfoSection.style.display = "none";
  notFoundSection.style.display = "none";
  searchCitySection.style.display = "none";
  errorMessageSection.style.display = "none";

  section.style.display = "flex";
}
