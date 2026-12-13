document.addEventListener('click', (event) => {
    if (!event.target.classList.contains('dishButton')) return;

    const card     = event.target.closest('.dish');
    const dishId   = Number(card.dataset.dish);
    const category = card.dataset.category;

    const order = loadOrder();

    // Тоггл: повторное нажатие — удаление
    if (order[category] === dishId) {
        setDishInOrder(category, null);
    } else {
        setDishInOrder(category, dishId);
    }

    // Перерисовать весь контейнер категории
    const container = document.querySelector(`.selection[data-category="${category}"]`);
    const activeFilter = document.querySelector(
        `.filters[data-category="${category}"] .filterButton.active`
    );
    const fullList = getDishesByCategory(category);
    const list = activeFilter
        ? fullList.filter(d => d.kind === activeFilter.dataset.kind)
        : fullList;

    renderDishes(container, list, loadOrder());
    updateStickyPanel();
});

// Обновить sticky-панель внизу/сбоку
function updateStickyPanel() {
    const panel = document.getElementById('stickyPanel');
    if (!panel) return;

    const order = loadOrder();

    if (Object.keys(order).length === 0) {
        panel.hidden = true;
        return;
    }

    panel.hidden = false;
    const total = calcTotal(order);
    const valid = isOrderValid(order);
    const link  = panel.querySelector('.checkoutLink');

    panel.querySelector('.totalPrice').textContent = `${total}р`;

    if (valid) {
        link.classList.remove('disabled');
        link.setAttribute('href', 'checkout.html');
        link.setAttribute('aria-disabled', 'false');
    } else {
        link.classList.add('disabled');
        link.removeAttribute('href');
        link.setAttribute('aria-disabled', 'true');
        link.title = getOrderError(order) || '';
    }
}
