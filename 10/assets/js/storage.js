const STORAGE_KEY = 'lunch_order';

// Храним объект: { soup: id, main: id, salad: id, drink: id, dessert: id }
function loadOrder() {
    try {
        return JSON.parse(localStorage.getItem(STORAGE_KEY)) || {};
    } catch {
        return {};
    }
}

function saveOrder(order) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(order));
}

function clearOrder() {
    localStorage.removeItem(STORAGE_KEY);
}

// Установить блюдо в категорию (или удалить, если id === null)
function setDishInOrder(category, id) {
    const order = loadOrder();
    if (id === null || id === undefined) {
        delete order[category];
    } else {
        order[category] = id;
    }
    saveOrder(order);
    return order;
}

function removeDishFromOrder(category) {
    const order = loadOrder();
    delete order[category];
    saveOrder(order);
    return order;
}

// Проверка, что заказ соответствует одному из комбо
function isOrderValid(order) {
    const has = c => !!order[c];
    const hasMain = has('main');
    const hasSoup = has('soup');
    const hasSalad = has('salad');
    const hasDrink = has('drink');

    // Комбо (по ЛР6):
    // 1. soup + main + salad + drink
    // 2. soup + main + drink
    // 3. soup + salad + drink
    // 4. main + salad + drink
    // 5. main + drink
    // Десерт — опционально

    if (!hasDrink) return false;

    if (hasSoup && hasMain && hasSalad) return true;
    if (hasSoup && hasMain) return true;
    if (hasSoup && hasSalad) return true;
    if (hasMain && hasSalad) return true;
    if (hasMain) return true;

    return false;
}

// Сообщение об ошибке состава заказа (аналогично ЛР6)
function getOrderError(order) {
    const has = c => !!order[c];
    const hasMain = has('main');
    const hasSoup = has('soup');
    const hasSalad = has('salad');
    const hasDrink = has('drink');

    if (!hasMain && !hasSoup && !hasSalad && !hasDrink) {
        return 'Ничего не выбрано. Выберите блюда для заказа';
    }

    const hasFood = hasMain || (hasSoup && hasSalad);

    if (hasFood) {
        return hasDrink ? null : 'Выберите напиток';
    }
    if (hasSoup) return 'Выберите главное блюдо/салат/стартер';
    if (hasSalad) return 'Выберите суп или главное блюдо';
    return 'Выберите главное блюдо';
}

// Стоимость заказа
function calcTotal(order) {
    let total = 0;
    Object.values(order).forEach(id => {
        const dish = getDishById(id);
        if (dish) total += dish.price;
    });
    return total;
}
