import { getWeatherInfo } from './weather-codes.js';

const cityFormSection = document.querySelector('#city-form-section');
const cityFormTitle = document.querySelector('#city-form-title');
const citySubmit = document.querySelector('#city-submit');
const weatherSection = document.querySelector('#weather-section');
const cityTabs = document.querySelector('#city-tabs');
const forecastPanel = document.querySelector('#forecast-panel');
const appMessage = document.querySelector('#app-message');
const refreshButton = document.querySelector('#refresh-button');

function createElement(tagName, className, text) {
    const element = document.createElement(tagName);

    if (className) {
        element.className = className;
    }

    if (text !== undefined) {
        element.textContent = text;
    }

    return element;
}

export function setCityFormMode(mode) {
    cityFormSection.hidden = false;

    if (mode === 'primary') {
        cityFormTitle.textContent = 'Enter your city';
        citySubmit.textContent = 'Show weather';
    } else {
        cityFormTitle.textContent = 'Add a city';
        citySubmit.textContent = 'Add city';
    }
}

export function showCityForm(isVisible) {
    cityFormSection.hidden = !isVisible;
}

export function setWeatherSectionVisible(isVisible) {
    weatherSection.hidden = !isVisible;
    refreshButton.hidden = !isVisible;
}

export function setAppMessage(message) {
    appMessage.textContent = message;
}

export function setRefreshButtonLoading(isLoading) {
    refreshButton.disabled = isLoading;

    if (isLoading) {
        refreshButton.replaceChildren('Refreshing...');
        return;
    }

    const icon = createElement('i', 'fa-solid fa-rotate');
    icon.setAttribute('aria-hidden', 'true');

    refreshButton.replaceChildren(icon, ' Refresh');
}

export function renderCityTabs(locations, activeLocationId, onSelect, onRemove) {
    cityTabs.replaceChildren();

    locations.forEach((location) => {
        const group = createElement('div', 'city-tab-group');
        const tab = createElement('button', 'city-tab', location.name);

        tab.type = 'button';
        tab.classList.toggle('is-active', location.id === activeLocationId);
        tab.setAttribute('aria-pressed', String(location.id === activeLocationId));
        tab.addEventListener('click', () => onSelect(location.id));
        group.appendChild(tab);

        if (!location.isPrimary) {
            const removeButton = createElement('button', 'remove-city-button', '×');
            removeButton.type = 'button';
            removeButton.setAttribute('aria-label', `Remove city ${location.name}`);
            removeButton.addEventListener('click', () => onRemove(location.id));
            group.appendChild(removeButton);
        }

        cityTabs.appendChild(group);
    });
}

function formatDate(dateText) {
    const date = new Date(`${dateText}T12:00:00`);

    if (Number.isNaN(date.getTime())) {
        return dateText;
    }

    return new Intl.DateTimeFormat('en-US', {
        day: 'numeric',
        month: 'long'
    }).format(date);
}

function formatTemperature(value) {
    if (!Number.isFinite(value)) {
        return '—';
    }

    const roundedValue = Math.round(value);
    return `${roundedValue > 0 ? '+' : ''}${roundedValue}°`;
}

function formatValue(value, suffix = '') {
    return Number.isFinite(value) ? `${Math.round(value)}${suffix}` : '—';
}

function addWeatherDetail(list, label, value) {
    const row = createElement('div', 'weather-detail');
    const term = createElement('dt', '', label);
    const description = createElement('dd', '', value);

    row.append(term, description);
    list.appendChild(row);
}

function createWeatherIcon(iconClass) {
    const wrapper = createElement('div', 'weather-symbol');
    const icon = createElement('i', iconClass);

    icon.setAttribute('aria-hidden', 'true');
    wrapper.appendChild(icon);

    return wrapper;
}

function createDayCard(daily, index) {
    const card = createElement('article', 'day-card');
    const dayLabels = ['Today', 'Tomorrow', 'Day after tomorrow'];
    const weather = getWeatherInfo(daily.weather_code[index]);

    card.appendChild(createElement('p', 'day-name', dayLabels[index]));
    card.appendChild(createElement('p', 'day-date', formatDate(daily.time[index])));
    card.appendChild(createWeatherIcon(weather.icon));
    card.appendChild(createElement('p', 'weather-description', weather.text));

    const temperature = createElement('p', 'temperature');
    const maximum = createElement('span', '', formatTemperature(daily.temperature_2m_max[index]));
    const minimum = createElement('span', '', ` / ${formatTemperature(daily.temperature_2m_min[index])}`);
    temperature.append(maximum, minimum);
    card.appendChild(temperature);

    const details = createElement('dl', 'weather-details');
    addWeatherDetail(
        details,
        'Precipitation probability',
        `${formatValue(daily.precipitation_probability_max[index], '%')}`
    );
    addWeatherDetail(
        details,
        'Wind',
        `${formatValue(daily.wind_speed_10m_max[index], ' km/h')}`
    );
    card.appendChild(details);

    return card;
}

export function renderForecast(location, weatherState, onRetry) {
    forecastPanel.replaceChildren();

    if (!location) {
        forecastPanel.setAttribute('aria-busy', 'false');
        return;
    }

    forecastPanel.appendChild(createElement('h3', 'forecast-location', location.name));

    if (!weatherState || weatherState.status === 'loading') {
        forecastPanel.setAttribute('aria-busy', 'true');
        forecastPanel.appendChild(
            createElement('p', 'loading-state', 'Loading weather forecast...')
        );
        return;
    }

    if (weatherState.status === 'error') {
        forecastPanel.setAttribute('aria-busy', 'false');
        const errorBlock = createElement('div', 'error-state');
        errorBlock.appendChild(
            createElement('p', '', weatherState.message || 'Failed to load forecast.')
        );

        const retryButton = createElement('button', 'retry-button', 'Retry');
        retryButton.type = 'button';
        retryButton.addEventListener('click', onRetry);
        errorBlock.appendChild(retryButton);
        forecastPanel.appendChild(errorBlock);
        return;
    }

    forecastPanel.setAttribute('aria-busy', 'false');
    forecastPanel.appendChild(
        createElement('p', 'forecast-caption', 'Forecast for today and the next two days')
    );

    const grid = createElement('div', 'forecast-grid');
    const daily = weatherState.data;
    const daysCount = Math.min(3, daily.time.length);

    for (let index = 0; index < daysCount; index += 1) {
        grid.appendChild(createDayCard(daily, index));
    }

    forecastPanel.appendChild(grid);
}