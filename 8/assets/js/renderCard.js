// Отрисовка карточек блюд. Формат карточки одинаковый на страницах
// «Собрать ланч» и «Оформить заказ», отличается только кнопка:
// на первой странице — «Добавить», на второй — «Удалить».

function createCardHTML(dish, options = {}) {
  const buttonText = options.buttonText || 'Добавить';
  const action = options.action || 'add';

  return `
    <article class="dish" data-id="${dish.id}" data-dish="${dish.keyword}" data-category="${dish.category}">
      <img src="${dish.image}" alt="${dish.name}">
      <p class="price">${dish.price}₽</p>
      <h3 class="dishName">${dish.name}</h3>
      <p class="dishData">${dish.count}</p>
      <button type="button" class="dishButton" data-action="${action}">${buttonText}</button>
    </article>
  `;
}

function renderDishes(container, list, options = {}) {
  container.innerHTML = list.map(dish => createCardHTML(dish, options)).join('');
}
