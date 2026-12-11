// Страница «Собрать ланч»: выбор блюд, сохранение заказа в localStorage
// и панель перехода к оформлению заказа.

const lunchOrder = createEmptyOrder();

const lunchContainers = document.querySelectorAll('.selection');
const orderPanel = document.getElementById('orderPanel');
const panelTotal = document.getElementById('panelTotal');
const panelHint = document.getElementById('panelHint');
const checkoutLink = document.getElementById('checkoutLink');

// Выделяем карточки блюд, которые уже есть в заказе.
function markSelectedCards() {
  document.querySelectorAll('.dish').forEach(card => {
    const dish = lunchOrder[card.dataset.category];
    const isSelected = Boolean(dish) && dish.id === Number(card.dataset.id);

    card.classList.toggle('selected', isSelected);

    const button = card.querySelector('.dishButton');

    if (button) {
      button.textContent = isSelected ? 'Выбрано' : 'Добавить';
    }
  });
}

// Панель перехода к оформлению заказа.
function renderOrderPanel() {
  const isEmpty = isOrderEmpty(lunchOrder);

  // Если пользователь не добавил ни одного блюда, панель скрыта.
  orderPanel.hidden = isEmpty;

  if (isEmpty) return;

  panelTotal.textContent = `Стоимость заказа: ${getOrderTotal(lunchOrder)}₽`;

  // Ссылка недоступна, пока состав заказа не соответствует одному из комбо.
  const error = getOrderError(lunchOrder);

  checkoutLink.classList.toggle('disabled', Boolean(error));
  checkoutLink.setAttribute('aria-disabled', error ? 'true' : 'false');
  checkoutLink.tabIndex = error ? -1 : 0;

  panelHint.hidden = !error;
  panelHint.textContent = error || '';
}

// Добавление блюда в заказ (в каждой категории может быть только одно блюдо).
function addDishToOrder(dish) {
  lunchOrder[dish.category] = dish;

  saveOrder(lunchOrder);
  markSelectedCards();
  renderOrderPanel();
}

// Фильтры по виду блюда.
function applyFilter(button) {
  const filters = button.closest('.filters');
  const category = filters.dataset.category;
  const container = document.querySelector(`.selection[data-category="${category}"]`);
  const wasActive = button.classList.contains('active');

  filters.querySelectorAll('.filterButton').forEach(filter => filter.classList.remove('active'));

  if (wasActive) {
    renderDishes(container, getDishesByCategory(category));
  } else {
    button.classList.add('active');

    const filtered = getDishesByCategory(category)
      .filter(dish => dish.kind === button.dataset.kind);

    renderDishes(container, filtered);
  }

  markSelectedCards();
}

document.addEventListener('click', (event) => {
  const filterButton = event.target.closest('.filterButton');

  if (filterButton) {
    applyFilter(filterButton);
    return;
  }

  const dishButton = event.target.closest('.dishButton');

  if (!dishButton) return;

  const card = dishButton.closest('.dish');
  const dish = getDishById(Number(card.dataset.id));

  if (dish) {
    addDishToOrder(dish);
  }
});

// Если ссылка недоступна, вместо перехода показываем причину.
checkoutLink.addEventListener('click', (event) => {
  if (!checkoutLink.classList.contains('disabled')) return;

  event.preventDefault();

  const error = getOrderError(lunchOrder);

  if (error) {
    showNotification(error);
  }
});

async function initLunchPage() {
  try {
    await loadDishes();
  } catch (error) {
    console.error(error);
    showNotification('Не удалось загрузить список блюд. Попробуйте обновить страницу.');
    return;
  }

  lunchContainers.forEach(container => {
    renderDishes(container, getDishesByCategory(container.dataset.category));
  });

  // Учитываем заказ, который пользователь собрал ранее (данные из localStorage).
  const savedOrder = buildOrderFromIds(readOrderIds());

  ORDER_CATEGORIES.forEach(category => {
    lunchOrder[category] = savedOrder[category];
  });

  markSelectedCards();
  renderOrderPanel();
}

initLunchPage();
