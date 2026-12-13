const API_URL = 'https://amd.dedyn.io:15243/labs/api/dishes';
// ЗАМЕНИТЕ на свой ключ из СДО!
const API_KEY = 'SUPER_KEY';

let dishes = [];

async function loadDishes() {
    const response = await fetch(`${API_URL}?api_key=${API_KEY}`);
    if (!response.ok) {
        throw new Error(`Ошибка загрузки блюд: ${response.status}`);
    }
    dishes = await response.json();
}

function getDishById(id) {
    return dishes.find(d => d.id === Number(id));
}
