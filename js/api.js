const GEOCODING_URL = 'https://geocoding-api.open-meteo.com/v1/search';
const FORECAST_URL = 'https://api.open-meteo.com/v1/forecast';

async function getJson(url) {
    let response;

    try {
        response = await fetch(url);
    } catch (error) {
        throw new Error('Unable to connect to server. Check your Internet connection.');
    }

    const data = await response.json();

    if (!response.ok || data.error) {
        throw new Error(data.reason || 'Server returned error. Try again.');
    }

    return data;
}

// Ищем города по введённому пользователем названию
export async function searchCities(query) {
    const url = new URL(GEOCODING_URL);
    url.searchParams.set('name', query.trim());
    url.searchParams.set('count', '7');
    url.searchParams.set('language', 'ru');
    url.searchParams.set('format', 'json');

    const data = await getJson(url);

    if (!Array.isArray(data.results)) {
        return [];
    }

    return data.results
        .filter((item) => Number.isFinite(item.latitude) && Number.isFinite(item.longitude))
        .map((item) => {
            const parts = [item.name, item.admin1, item.country]
                .filter(Boolean)
                .filter((part, index, array) => array.indexOf(part) === index);

            return {
                name: item.name,
                label: parts.join(', '),
                latitude: item.latitude,
                longitude: item.longitude
            };
        });
}

// Получаем прогноз на три дня для переданных координат
export async function getWeather(latitude, longitude) {
    const url = new URL(FORECAST_URL);
    url.searchParams.set('latitude', String(latitude));
    url.searchParams.set('longitude', String(longitude));
    url.searchParams.set('daily', [
        'weather_code',
        'temperature_2m_max',
        'temperature_2m_min',
        'precipitation_probability_max',
        'wind_speed_10m_max'
    ].join(','));
    url.searchParams.set('forecast_days', '3');
    url.searchParams.set('timezone', 'auto');

    const data = await getJson(url);

    if (!data.daily || !Array.isArray(data.daily.time)) {
        throw new Error('Could not get data. Refresh the page.');
    }

    return data.daily;
}
