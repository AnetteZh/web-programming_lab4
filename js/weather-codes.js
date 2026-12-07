const weatherDescriptions = {
    0:  { text: 'Clear',                    icon: 'fa-solid fa-sun' },
    1:  { text: 'Mostly clear',    icon: 'fa-solid fa-cloud-sun' },
    2:  { text: 'Partly cloudy',   icon: 'fa-solid fa-cloud-sun' },
    3:  { text: 'Cloudy',                icon: 'fa-solid fa-cloud' },
    45: { text: 'Fog',                   icon: 'fa-solid fa-smog' },
    48: { text: 'Drizzle and fog',        icon: 'fa-solid fa-smog' },
    51: { text: 'Light drizzle',        icon: 'fa-solid fa-cloud-rain' },
    53: { text: 'Drizzle',                  icon: 'fa-solid fa-cloud-rain' },
    55: { text: 'Heavy drizzle',          icon: 'fa-solid fa-cloud-showers-heavy' },
    56: { text: 'Icy drizzle',          icon: 'fa-solid fa-cloud-rain' },
    57: { text: 'Heavy icy drizzle',  icon: 'fa-solid fa-cloud-showers-heavy' },
    61: { text: 'Light rain',         icon: 'fa-solid fa-cloud-rain' },
    63: { text: 'Rain',                   icon: 'fa-solid fa-cloud-rain' },
    65: { text: 'Heavy rain',           icon: 'fa-solid fa-cloud-showers-heavy' },
    66: { text: 'Icy rain',           icon: 'fa-solid fa-cloud-showers-water' },
    67: { text: 'Heavy icy rain',   icon: 'fa-solid fa-cloud-showers-heavy' },
    71: { text: 'Light snow',          icon: 'fa-solid fa-snowflake' },
    73: { text: 'Snow',                    icon: 'fa-solid fa-snowflake' },
    75: { text: 'Heavy snow',            icon: 'fa-solid fa-cloud-snow' },
    77: { text: 'Snow grains',           icon: 'fa-solid fa-snowflake' },
    80: { text: 'Light shower',        icon: 'fa-solid fa-cloud-sun-rain' },
    81: { text: 'Shower',                  icon: 'fa-solid fa-cloud-showers-heavy' },
    82: { text: 'Heavy shower',          icon: 'fa-solid fa-cloud-showers-heavy' },
    85: { text: 'Snowfall',                icon: 'fa-solid fa-cloud-snow' },
    86: { text: 'Heavy snowfall',        icon: 'fa-solid fa-cloud-snow' },
    95: { text: 'Storm',                   icon: 'fa-solid fa-cloud-bolt' },
    96: { text: 'Hailstorm',          icon: 'fa-solid fa-cloud-meatball' },
    99: { text: 'Heavy hailstorm',  icon: 'fa-solid fa-cloud-meatball' }
};

export function getWeatherInfo(code) {
    return weatherDescriptions[code] || {
        text: 'No description',
        icon: 'fa-solid fa-temperature-half'
    };
}