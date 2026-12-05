const STORAGE_KEY = 'weather-app-data';

function isValidLocation(location) {
    return Boolean(
        location &&
        typeof location.id === 'string' &&
        typeof location.name === 'string' &&
        Number.isFinite(location.latitude) &&
        Number.isFinite(location.longitude)
    );
}

// Загружает сохранённые города
// Если данные повреждены, возвращает пустое состояние
export function loadAppData() {
    try {
        const savedText = localStorage.getItem(STORAGE_KEY);

        if (!savedText) {
            return {
                primaryLocation: null,
                cities: [],
                activeLocationId: null
            };
        }

        const savedData = JSON.parse(savedText);

        if (!isValidLocation(savedData.primaryLocation)) {
            return {
                primaryLocation: null,
                cities: [],
                activeLocationId: null
            };
        }

        const cities = Array.isArray(savedData.cities)
            ? savedData.cities.filter(isValidLocation)
            : [];

        const locations = [savedData.primaryLocation, ...cities];
        const activeLocationExists = locations.some(
            (location) => location.id === savedData.activeLocationId
        );

        return {
            primaryLocation: savedData.primaryLocation,
            cities,
            activeLocationId: activeLocationExists
                ? savedData.activeLocationId
                : savedData.primaryLocation.id
        };
    } catch (error) {
        return {
            primaryLocation: null,
            cities: [],
            activeLocationId: null
        };
    }
}

// Сохраняет только выбранные места, а не прогноз погоды
export function saveAppData(data) {
    try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
        return true;
    } catch (error) {
        console.error('Не удалось сохранить города:', error);
        return false;
    }
}
