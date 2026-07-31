const weatherForm=document.getElementById("weatherForm");
const cityInput=document.getElementById("cityInput");

const cityName=document.getElementById("cityName");
const weatherIcon=document.getElementById("weatherIcon");
const temperature=document.getElementById("temperature");
const description=document.getElementById("description");
const humidity=document.getElementById("humidity");
const wind=document.getElementById("wind");
const searchBtn=document.getElementById("searchBtn"); 
const errorMessage=document.getElementById("errorMessage");  
const locationBtn = document.getElementById("locationBtn");
const historyList = document.getElementById("historyList");
const feelsLike = document.getElementById("feelsLike");
const sunrise=document.getElementById("sunrise");
const sunset=document.getElementById("sunset");
const forecastContainer = document.getElementById("forecastContainer");
const themeBtn=document.getElementById("themeBtn");


const API_KEY="c71b5dc35468cf29b72f3fe9cddcbc22";

const recentSearches=[];

const savedSearches = localStorage.getItem("recentSearches");
// Load saved theme
const savedTheme = localStorage.getItem("theme");

if(savedTheme === "dark"){

    document.body.classList.add("dark-mode");
    themeBtn.textContent="☀️ Light Mode";

}

if (savedSearches) {

    recentSearches.push(...JSON.parse(savedSearches));

    displayRecentSearches();

}

weatherForm.addEventListener('submit',function(event){
    event.preventDefault()
    const city=cityInput.value.trim();
    if(city===""){
        alert("Enter the cityname");
        return;
    }
    getWeather(city);

    // console.log(city);
})

locationBtn.addEventListener("click", getCurrentLocation);

themeBtn.addEventListener("click",toggleTheme);



async function fetchWeather(url) {
          searchBtn.textContent = "⏳ Searching...";
       searchBtn.disabled = true;

    errorMessage.style.display = "none";

    try {

         const response = await fetch(url);

        if (!response.ok) {
            throw new Error("City not found");
        }

        const data = await response.json();
        const weatherMain = data.weather[0].main;

     if(!document.body.classList.contains("dark-mode")){

      if(weatherMain==="Clear"){

              document.body.style.background=
              "linear-gradient(135deg,#4facfe,#00f2fe)";

        }

          else if(weatherMain==="Clouds"){

                document.body.style.background=
              "linear-gradient(135deg,#757f9a,#d7dde8)";

}

      else if(weatherMain==="Rain"){

    document.body.style.background=
    "linear-gradient(135deg,#4b6cb7,#182848)";

}

else if(weatherMain==="Snow"){

    document.body.style.background=
    "linear-gradient(135deg,#e6dada,#274046)";

}

else{

    document.body.style.background=
    "linear-gradient(135deg,#3a6073,#16222a)";

}

}

            const sunriseTime = new Date(data.sys.sunrise * 1000);
            const sunsetTime = new Date(data.sys.sunset * 1000);

        // console.log(data);

        cityName.textContent = data.name;
        temperature.textContent = `${data.main.temp}°C`;
        description.textContent = data.weather[0].description;
        humidity.textContent = `${data.main.humidity}%`;
        wind.textContent = `${(data.wind.speed * 3.6).toFixed(1)} km/h`;
        feelsLike.textContent=`${Math.round(data.main.feels_like)}°C`;
        sunrise.textContent = sunriseTime.toLocaleTimeString([], {
                hour: "2-digit",
               minute: "2-digit"
          });

       sunset.textContent = sunsetTime.toLocaleTimeString([], {
              hour: "2-digit",
              minute: "2-digit"
          });


        weatherIcon.src = `https://openweathermap.org/img/wn/${data.weather[0].icon}@2x.png`;
        weatherIcon.alt = data.weather[0].description;

        cityInput.value = "";

    } catch (error) {

        errorMessage.textContent = error.message;
        errorMessage.style.display = "block";

        cityName.textContent = "";
        temperature.textContent = "";
        feelsLike.textContent="";
        description.textContent = "";
        humidity.textContent = "";
        wind.textContent = "";
        weatherIcon.src = "";
        sunrise.textContent="";
        sunset.textContent="";

    } finally {

        searchBtn.textContent = "Search";
        searchBtn.disabled = false;

    }

}



async function getWeather(city) {
   const url = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${API_KEY}`;

  updateRecentSearches(city);
//    console.log(recentSearches);

   await fetchWeather(url);
   await getForecast(city);

}

async function getWeatherByCoordinates(latitude, longitude) {
 const url = `https://api.openweathermap.org/data/2.5/weather?lat=${latitude}&lon=${longitude}&units=metric&appid=${API_KEY}`;
    await fetchWeather(url);

}

function getCurrentLocation() {

    if (!navigator.geolocation) {
        alert("Geolocation is not supported.");
        return;
    }

    navigator.geolocation.getCurrentPosition(function(position) {

        const latitude = position.coords.latitude;
        const longitude = position.coords.longitude;

        getWeatherByCoordinates(latitude, longitude);

    });

}

function updateRecentSearches(city){
    if(recentSearches.includes(city)){
        const index=recentSearches.indexOf(city);
        recentSearches.splice(index,1);
    }
    recentSearches.unshift(city);


    if(recentSearches.length>5){
        recentSearches.pop();
    }


    displayRecentSearches();

    localStorage.setItem(
    "recentSearches",
    JSON.stringify(recentSearches)
);
    // console.log(recentSearches);
}

function displayRecentSearches() {
    historyList.innerHTML="";

   for(let city of recentSearches){
    const li=document.createElement("li");
    li.textContent=city;
    li.addEventListener('click',function(){
        getWeather(city);
    })
    historyList.appendChild(li);
    
   }

}

async function getForecast(city){
     const url = `https://api.openweathermap.org/data/2.5/forecast?q=${city}&units=metric&appid=${API_KEY}`;
    const response=await fetch(url);
    const data=await response.json();
    // console.log(data);
    // console.log("getForecast is running");
    displayForecast(data);
}

function displayForecast(data) {
    forecastContainer.innerHTML="";
    const forecastList = data.list;

    for(let i=0; i<forecastList.length; i+=8){
        const item=forecastList[i];
        const card=document.createElement("div");
        card.classList.add("forecast-card");

        const date = new Date(item.dt_txt);
        const day = date.toLocaleDateString("en-US", {
    weekday: "short"
});

card.innerHTML = `
    <h3>${day}</h3>
    <img src="https://openweathermap.org/img/wn/${item.weather[0].icon}@2x.png" alt="Weather Icon">
    <p>${Math.round(item.main.temp)}°C</p>
`;

forecastContainer.appendChild(card);

    }

}

function toggleTheme(){

    document.body.classList.toggle("dark-mode");

    if(document.body.classList.contains("dark-mode")){

        themeBtn.textContent="☀️ Light Mode";
        localStorage.setItem("theme","dark");

    }
    else{

        themeBtn.textContent="🌙 Dark Mode";
        localStorage.setItem("theme","light");

          if(cityName.textContent){
            getWeather(cityName.textContent);
        }

    }

}



