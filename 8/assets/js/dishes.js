// Загрузка данных о блюдах с сервера.

let dishes = [];

async function loadDishes() {
  const response = await fetch(`${API_BASE_URL}/dishes`);

  if (!response.ok) {
    throw new Error(`Ошибка загрузки блюд: ${response.status}`);
  }

  dishes = await response.json();
}

function getDishesByCategory(category) {
  return dishes.filter(dish => dish.category === category);
}

function getDishById(id) {
  return dishes.find(dish => dish.id === id) || null;
}
