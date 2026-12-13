let currentOrder = {};

document.addEventListener('DOMContentLoaded', async () => {
    try {
        await loadDishes();
    } catch (e) {
        showNotification('Не удалось загрузить блюда: ' + e.message);
        return;
    }
    currentOrder = loadOrder();
    renderComposition();
    renderFormOrderList();
    setupForm();
});

function renderComposition() {
    const box = document.getElementById('orderComposition');
    const ids = Object.values(currentOrder).filter(Boolean);

    if (ids.length === 0) {
        box.innerHTML = `
            <p>Ничего не выбрано. Чтобы добавить блюда в заказ,
            перейдите на страницу <a href="createLunch.html">Собрать ланч</a>.</p>`;
        return;
    }

    const list = ids.map(id => getDishById(id)).filter(Boolean);

    box.innerHTML = `
        <div class="selection checkoutSelection">
            ${list.map(dish => `
                <article class="dish" data-dish="${dish.id}" data-category="${dish.category}">
                    <img src="${dish.image}" alt="${dish.name}">
                    <p class="price">${dish.price}р</p>
                    <h3 class="dishName">${dish.name}</h3>
                    <p class="dishData">${dish.count}</p>
                    <button class="dishButton removeButton">Удалить</button>
                </article>
            `).join('')}
        </div>`;

    box.querySelectorAll('.removeButton').forEach(btn => {
        btn.addEventListener('click', () => {
            const card = btn.closest('.dish');
            const category = card.dataset.category;
            removeDishFromOrder(category);
            currentOrder = loadOrder();
            renderComposition();
            renderFormOrderList();
        });
    });
}

const titles = {
    soup:    'Суп',
    main:    'Главное блюдо',
    salad:   'Салат или стартер',
    drink:   'Напиток',
    dessert: 'Десерт',
};

function renderFormOrderList() {
    const box = document.getElementById('orderList');
    const totalBox = document.getElementById('totalPrice');
    const categories = ['soup', 'main', 'salad', 'drink', 'dessert'];
    const selected = categories.filter(c => currentOrder[c]);

    if (selected.length === 0) {
        box.innerHTML = '<b>Ничего не выбрано</b>';
        totalBox.textContent = '';
        return;
    }

    box.innerHTML = categories.map(cat => {
        const dish = currentOrder[cat] ? getDishById(currentOrder[cat]) : null;
        const label = cat === 'main' ? 'Не выбрано' : 'Не выбран';
        if (!dish) {
            return `<p>${titles[cat]}: <i>${label}</i></p>`;
        }
        return `<p>${titles[cat]}: ${dish.name} — ${dish.price}р</p>`;
    }).join('');

    totalBox.textContent = `Итоговая стоимость заказа: ${calcTotal(currentOrder)}р`;
}

function setupForm() {
    const form = document.getElementById('checkoutForm');
    const timeInput = form.querySelector('[name="delivery_time"]');
    const deliveryRadios = form.querySelectorAll('[name="delivery_type"]');

    function syncTimeState() {
        const type = form.querySelector('[name="delivery_type"]:checked').value;
        timeInput.disabled = type !== 'by_time';
        timeInput.required = type === 'by_time';
    }
    deliveryRadios.forEach(r => r.addEventListener('change', syncTimeState));
    syncTimeState();

    form.addEventListener('submit', async (e) => {
        e.preventDefault();

        // Валидация состава заказа
        const err = getOrderError(currentOrder);
        if (err) {
            showNotification(err);
            return;
        }

        // Валидация полей формы
        const fd = new FormData(form);
        const data = {
            full_name:        fd.get('full_name')?.trim(),
            email:            fd.get('email')?.trim(),
            phone:            fd.get('phone')?.trim(),
            delivery_address: fd.get('delivery_address')?.trim(),
            delivery_type:    fd.get('delivery_type'),
            comment:          fd.get('comment')?.trim() || '',
            subscribe:        fd.get('subscribe') ? 1 : 0,
        };

        if (!data.full_name || !data.email || !data.phone || !data.delivery_address) {
            showNotification('Заполните все обязательные поля');
            return;
        }

        if (data.delivery_type === 'by_time') {
            const time = fd.get('delivery_time');
            if (!time) {
                showNotification('Укажите время доставки');
                return;
            }
            // Проверка: время в диапазоне 07:00–23:00 и не раньше текущего
            const [h, m] = time.split(':').map(Number);
            const now = new Date();
            const nowMinutes = now.getHours() * 60 + now.getMinutes();
            const chosenMinutes = h * 60 + m;
            if (chosenMinutes < 7 * 60 || chosenMinutes > 23 * 60) {
                showNotification('Время доставки должно быть с 7:00 до 23:00');
                return;
            }
            if (chosenMinutes <= nowMinutes) {
                showNotification('Время доставки не может быть раньше текущего');
                return;
            }
            if (m % 5 !== 0) {
                showNotification('Время доставки должно быть кратно 5 минутам');
                return;
            }
            data.delivery_time = time;
        }

        // ID блюд
        if (currentOrder.soup)    data.soup_id        = currentOrder.soup;
        if (currentOrder.main)    data.main_course_id = currentOrder.main;
        if (currentOrder.salad)   data.salad_id       = currentOrder.salad;
        if (currentOrder.drink)   data.drink_id       = currentOrder.drink;
        if (currentOrder.dessert) data.dessert_id     = currentOrder.dessert;

        try {
            const response = await fetch(
                `${API_URL.replace('/dishes', '/orders')}?api_key=${API_KEY}`,
                {
                    method: 'POST',
                    headers: { 'Content-Type': 'application/json' },
                    body: JSON.stringify(data),
                }
            );

            if (!response.ok) {
                let msg = `Ошибка сервера: ${response.status}`;
                try {
                    const errData = await response.json();
                    if (errData.error) msg = errData.error;
                } catch {}
                throw new Error(msg);
            }

            await response.json();
            clearOrder();
            showNotification('Заказ успешно оформлен!', () => {
                window.location.href = 'createLunch.html';
            });
        } catch (e) {
            showNotification('Не удалось оформить заказ: ' + e.message);
        }
    });
}

function showNotification(text, onClose) {
    const overlay = document.createElement('div');
    overlay.className = 'notification';
    overlay.innerHTML = `
        <div class="notificationBox">
            <p>${text}</p>
            <button type="button" class="notificationButton">Окей</button>
        </div>`;
    document.body.append(overlay);
    overlay.querySelector('.notificationButton').addEventListener('click', () => {
        overlay.remove();
        if (onClose) onClose();
    });
}
