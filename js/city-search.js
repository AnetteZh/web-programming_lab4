import { searchCities } from './api.js';

export function setupCitySearch() {
    const form = document.querySelector('#city-form');
    const input = document.querySelector('#city-input');
    const suggestions = document.querySelector('#city-suggestions');
    const error = document.querySelector('#city-error');

    let selectedCity = null;
    let searchTimer = null;
    let requestNumber = 0;

    function clearSuggestions() {
        suggestions.replaceChildren();
        suggestions.classList.remove('is-visible');
    }

    function showSearchError(message) {
        error.textContent = message;
    }

    function showSuggestions(cities) {
        suggestions.replaceChildren();

        if (cities.length === 0) {
            const emptyItem = document.createElement('li');
            emptyItem.className = 'suggestion-empty';
            emptyItem.textContent = 'Город не найден. Попробуйте другое название.';
            suggestions.appendChild(emptyItem);
            suggestions.classList.add('is-visible');
            return;
        }

        cities.forEach((city) => {
            const item = document.createElement('li');
            const button = document.createElement('button');

            button.type = 'button';
            button.className = 'suggestion-button';
            button.textContent = city.label;

            button.addEventListener('click', () => {
                selectedCity = city;
                input.value = city.label;
                clearSuggestions();
                showSearchError('');
            });

            item.appendChild(button);
            suggestions.appendChild(item);
        });

        suggestions.classList.add('is-visible');
    }

    input.addEventListener('input', () => {
        selectedCity = null;
        showSearchError('');
        clearSuggestions();

        const query = input.value.trim();
        requestNumber += 1;
        const currentRequestNumber = requestNumber;

        clearTimeout(searchTimer);

        if (query.length < 2) {
            return;
        }

        searchTimer = setTimeout(async () => {
            try {
                const cities = await searchCities(query);

                // Игнорируем ответ от предыдущего запроса, если пользователь уже изменил текст.
                if (currentRequestNumber !== requestNumber) {
                    return;
                }

                showSuggestions(cities);
            } catch (requestError) {
                if (currentRequestNumber === requestNumber) {
                    showSearchError('Не удалось загрузить список городов. Проверьте интернет.');
                }
            }
        }, 350);
    });

    input.addEventListener('keydown', (event) => {
        if (event.key === 'Escape') {
            clearSuggestions();
        }
    });

    document.addEventListener('click', (event) => {
        if (!event.target.closest('.search-field')) {
            clearSuggestions();
        }
    });

    return {
        form,
        getSelectedCity() {
            return selectedCity;
        },
        clear() {
            selectedCity = null;
            input.value = '';
            showSearchError('');
            clearSuggestions();
            requestNumber += 1;
            clearTimeout(searchTimer);
        },
        showError: showSearchError
    };
}
