// Работа с заказом пользователя: хранение выбранных блюд в localStorage
// и проверка соответствия заказа одному из доступных комбо.

// Ключ, под которым в localStorage хранится массив идентификаторов блюд.
const ORDER_STORAGE_KEY = 'lunch-order';

// Категории блюд в том порядке, в котором они отображаются пользователю.
const ORDER_CATEGORIES = ['soup', 'main', 'salad', 'drink', 'dessert'];

// Названия позиций заказа и текст, который показывается, если блюдо не выбрано.
const ORDER_TITLES = {
  soup:    { title: 'Суп',            emptyText: 'Не выбран'  },
  main:    { title: 'Главное блюдо',  emptyText: 'Не выбрано' },
  salad:   { title: 'Салат/стартер',  emptyText: 'Не выбран'  },
  drink:   { title: 'Напиток',        emptyText: 'Не выбран'  },
  dessert: { title: 'Десерт',         emptyText: 'Не выбран'  },
};

// Доступные комбо (см. задание к ЛР 6). Десерт можно добавить к любому ланчу,
// поэтому в комбо он не входит.
const COMBO_TEMPLATES = [
  ['soup', 'main', 'salad', 'drink'],
  ['soup', 'main', 'drink'],
  ['soup', 'salad', 'drink'],
  ['main', 'salad', 'drink'],
  ['main', 'drink'],
];

// Пустой заказ: у каждой категории пока ничего не выбрано.
function createEmptyOrder() {
  const order = {};

  ORDER_CATEGORIES.forEach(category => {
    order[category] = null;
  });

  return order;
}

// Чтение идентификаторов выбранных блюд из localStorage.
// В хранилище лежат только идентификаторы, например [1, 7, 19].
function readOrderIds() {
  try {
    const raw = localStorage.getItem(ORDER_STORAGE_KEY);

    if (!raw) return [];

    const ids = JSON.parse(raw);

    if (!Array.isArray(ids)) return [];

    return ids.filter(id => Number.isInteger(id));
  } catch (error) {
    // Если в хранилище лежит что-то нечитаемое, считаем заказ пустым.
    console.error('Не удалось прочитать заказ из localStorage:', error);

    return [];
  }
}

// Сохранение идентификаторов выбранных блюд в localStorage.
function writeOrderIds(ids) {
  localStorage.setItem(ORDER_STORAGE_KEY, JSON.stringify(ids));
}

// Полный список идентификаторов выбранных блюд (по порядку категорий).
function getOrderIds(order) {
  return ORDER_CATEGORIES
    .filter(category => order[category])
    .map(category => order[category].id);
}

// Сохранение текущего состава заказа в localStorage.
function saveOrder(order) {
  writeOrderIds(getOrderIds(order));
}

// Удаление заказа из localStorage (например, после успешного оформления).
function clearOrder() {
  localStorage.removeItem(ORDER_STORAGE_KEY);
}

// Восстановление заказа по идентификаторам и уже загруженному списку блюд.
function buildOrderFromIds(ids) {
  const order = createEmptyOrder();

  ids.forEach(id => {
    const dish = getDishById(id);

    if (dish && order[dish.category] !== undefined) {
      order[dish.category] = dish;
    }
  });

  return order;
}

// Ни одного блюда не выбрано.
function isOrderEmpty(order) {
  return ORDER_CATEGORIES.every(category => !order[category]);
}

// Стоимость заказа.
function getOrderTotal(order) {
  return ORDER_CATEGORIES.reduce((total, category) => {
    const dish = order[category];

    return dish ? total + dish.price : total;
  }, 0);
}

// Категории, которые входят в комбо (десерт в них не участвует).
const COMBO_CATEGORIES = ['soup', 'main', 'salad', 'drink'];

// Соответствует ли состав заказа одному из доступных комбо.
// Десерт на проверку не влияет: его можно добавить к любому ланчу.
function isComboValid(order) {
  const chosenCategories = COMBO_CATEGORIES.filter(category => order[category]);

  return COMBO_TEMPLATES.some(template =>
    template.length === chosenCategories.length
    && template.every(category => chosenCategories.includes(category))
  );
}

// Текст ошибки для пользователя или null, если заказ можно оформлять.
function getOrderError(order) {
  if (isOrderEmpty(order)) {
    return 'Ничего не выбрано. Выберите блюда для заказа.';
  }

  if (isComboValid(order)) {
    return null;
  }

  if (!order.drink) {
    return 'Добавьте напиток: заказ должен соответствовать одному из комбо.';
  }

  return 'Добавьте главное блюдо или суп и салат/стартер: заказ должен соответствовать одному из комбо.';
}
