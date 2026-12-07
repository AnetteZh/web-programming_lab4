import { getWeather } from './api.js';
import { loadAppData, saveAppData } from './storage.js';
import { setupCitySearch } from './city-search.js';
import {
    setCityFormMode,
    showCityForm,
    setWeatherSectionVisible,
    setAppMessage,
    setRefreshButtonLoading,
    renderCityTabs,
    renderForecast
} from './ui.js';

const refreshButton = document.querySelector('#refresh-button');
const citySearch = setupCitySearch();

let appData = loadAppData();
let formMode = 'primary';

// Здесь храним состояния запросов только до закрытия страницы
const weatherStates = new Map();
const requestNumbers = new Map();

function createId() {
    if (window.crypto && typeof window.crypto.randomUUID === 'function') {
        return window.crypto.randomUUID();
    }

    return `city-${Date.now()}-${Math.floor(Math.random() * 100000)}`;
}

function getLocations() {
    if (!appData.primaryLocation) {
        return [];
    }

    const primary = {
        ...appData.primaryLocation,
        isPrimary: true
    };

    const cities = appData.cities.map((city) => ({
        ...city,
        isPrimary: false
    }));

    return [primary, ...cities];
}

function saveState() {
    saveAppData(appData);
}

function getActiveLocation() {
    const locations = getLocations();
    const activeLocation = locations.find(
        (location) => location.id === appData.activeLocationId
    );

    return activeLocation || locations[0] || null;
}

function renderScreen() {
    const locations = getLocations();
    setWeatherSectionVisible(locations.length > 0);

    if (locations.length === 0) {
        renderCityTabs([], null, selectLocation, removeCity);
        renderForecast(null, null, () => {});
        return;
    }

    const activeLocation = getActiveLocation();

    if (activeLocation.id !== appData.activeLocationId) {
        appData.activeLocationId = activeLocation.id;
        saveState();
    }

    renderCityTabs(
        locations,
        activeLocation.id,
        selectLocation,
        removeCity
    );

    renderForecast(
        activeLocation,
        weatherStates.get(activeLocation.id),
        () => loadWeather(activeLocation)
    );
}

function selectLocation(locationId) {
    appData.activeLocationId = locationId;
    saveState();
    renderScreen();
}

function removeCity(locationId) {
    appData.cities = appData.cities.filter((city) => city.id !== locationId);
    weatherStates.delete(locationId);
    requestNumbers.delete(locationId);

    if (appData.activeLocationId === locationId) {
        appData.activeLocationId = appData.primaryLocation.id;
    }

    saveState();
    renderScreen();
}

async function loadWeather(location) {
    const requestNumber = (requestNumbers.get(location.id) || 0) + 1;
    requestNumbers.set(location.id, requestNumber);

    weatherStates.set(location.id, { status: 'loading' });

    if (appData.activeLocationId === location.id) {
        renderScreen();
    }

    try {
        const data = await getWeather(location.latitude, location.longitude);

        // Старый ответ не должен перезаписывать результат более нового запроса
        if (requestNumbers.get(location.id) !== requestNumber) {
            return;
        }

        const locationStillExists = getLocations().some(
            (item) => item.id === location.id
        );

        if (!locationStillExists) {
            return;
        }

        weatherStates.set(location.id, {
            status: 'success',
            data
        });
    } catch (error) {
        if (requestNumbers.get(location.id) !== requestNumber) {
            return;
        }

        weatherStates.set(location.id, {
            status: 'error',
            message: error.message
        });
    }

    if (appData.activeLocationId === location.id) {
        renderScreen();
    }
}

async function refreshAllWeather() {
    const locations = getLocations();

    if (locations.length === 0) {
        return;
    }

    setRefreshButtonLoading(true);
    await Promise.all(locations.map((location) => loadWeather(location)));
    setRefreshButtonLoading(false);
}

function makePrimaryLocation(city) {
    return {
        id: 'primary-location',
        type: 'city',
        name: city.label,
        latitude: city.latitude,
        longitude: city.longitude
    };
}

function makeCurrentLocation(latitude, longitude) {
    return {
        id: 'primary-location',
        type: 'current',
        name: 'Current location',
        latitude,
        longitude
    };
}

function cityAlreadyAdded(city) {
    return getLocations().some((location) => (
        location.latitude === city.latitude &&
        location.longitude === city.longitude
    ));
}

function handleCityFormSubmit(event) {
    event.preventDefault();

    const selectedCity = citySearch.getSelectedCity();

    if (!selectedCity) {
        citySearch.showError('Choose the city from the list.');
        return;
    }

    if (formMode === 'primary') {
        appData.primaryLocation = makePrimaryLocation(selectedCity);
        appData.cities = [];
        appData.activeLocationId = appData.primaryLocation.id;
        formMode = 'add';

        setCityFormMode('add');
        setAppMessage('');
        citySearch.clear();
        saveState();
        renderScreen();
        loadWeather(appData.primaryLocation);
        return;
    }

    if (cityAlreadyAdded(selectedCity)) {
        citySearch.showError('This city is already in your list.');
        return;
    }

    const newCity = {
        id: createId(),
        type: 'city',
        name: selectedCity.label,
        latitude: selectedCity.latitude,
        longitude: selectedCity.longitude
    };

    appData.cities.push(newCity);
    appData.activeLocationId = newCity.id;

    citySearch.clear();
    saveState();
    renderScreen();
    loadWeather(newCity);
}

function showManualCityForm(message) {
    formMode = 'primary';
    setAppMessage(message);
    setCityFormMode('primary');
    showCityForm(true);
    setWeatherSectionVisible(false);
}

function startFirstLaunch() {
    setCityFormMode('primary');
    showCityForm(false);
    setWeatherSectionVisible(false);
    setAppMessage('Identifying your current location');

    if (!navigator.geolocation) {
        showManualCityForm('Browser does not support location determination. Set it manually.');
        return;
    }

    navigator.geolocation.getCurrentPosition(
        (position) => {
            const location = makeCurrentLocation(
                position.coords.latitude,
                position.coords.longitude
            );

            appData.primaryLocation = location;
            appData.cities = [];
            appData.activeLocationId = location.id;
            formMode = 'add';

            setAppMessage('');
            setCityFormMode('add');
            showCityForm(true);
            saveState();
            renderScreen();
            loadWeather(location);
        },
        () => {
            showManualCityForm('Unable to get the location. Set it manually.');
        },
        {
            enableHighAccuracy: false,
            timeout: 10000,
            maximumAge: 300000
        }
    );
}

citySearch.form.addEventListener('submit', handleCityFormSubmit);
refreshButton.addEventListener('click', refreshAllWeather);

if (appData.primaryLocation) {
    formMode = 'add';
    setCityFormMode('add');
    showCityForm(true);
    setAppMessage('');
    renderScreen();
    refreshAllWeather();
} else {
    startFirstLaunch();
}
