let allOrders = [];

document.addEventListener('DOMContentLoaded', init);

async function init() {
    try {
        await loadDishes(); // Вызываем функцию из dishes.js
        await fetchOrders();
        renderOrders();
    } catch (error) {
        document.getElementById('ordersList').innerHTML = `<p style="color:red;">Ошибка: ${error.message}</p>`;
    }
}

async function fetchOrders() {
    const response = await fetch(`https://amd.dedyn.io:15243/labs/api/orders?api_key=${API_KEY}`);
    if (!response.ok) throw new Error('Не удалось загрузить заказы');
    allOrders = await response.json();
}

function getDishNameById(id) {
    if (!id) return null;
    const dish = dishes.find(d => d.id === Number(id));
    return dish ? dish.name : null;
}

function renderOrders() {
    const container = document.getElementById('ordersList');

    if (!allOrders || allOrders.length === 0) {
        container.innerHTML = '<p>У вас пока нет оформленных заказов.</p>';
        return;
    }

    // Сортировка по убыванию даты
    allOrders.sort((a, b) => new Date(b.created_at) - new Date(a.created_at));

    let html = `
        <table class="ordersTable">
            <thead>
                <tr>
                    <th>№</th>
                    <th>Дата оформления</th>
                    <th>Состав заказа</th>
                    <th>Стоимость</th>
                    <th>Время доставки</th>
                    <th>Действия</th>
                </tr>
            </thead>
            <tbody>
    `;

    allOrders.forEach((order, index) => {
        const dishIds = [order.soup_id, order.main_course_id, order.salad_id, order.drink_id, order.dessert_id].filter(Boolean);
        const dishNames = dishIds.map(getDishNameById).filter(Boolean).join(', ');

        let totalPrice = 0;
        dishIds.forEach(id => {
            const dish = dishes.find(d => d.id === Number(id));
            if (dish) totalPrice += dish.price;
        });

        const dateStr = new Date(order.created_at).toLocaleString('ru-RU', { dateStyle: 'short', timeStyle: 'short' });

        let deliveryStr = "Как можно скорее (с 7:00 до 23:00)";
        if (order.delivery_type === 'by_time' && order.delivery_time) {
            deliveryStr = `Ко времени: ${order.delivery_time}`;
        }

        html += `
            <tr>
                <td>${index + 1}</td>
                <td>${dateStr}</td>
                <td>${dishNames || '—'}</td>
                <td>${totalPrice}р</td>
                <td>${deliveryStr}</td>
                <td>
                    <div class="actionButtons">
                        <button class="actionBtn btn-details" data-id="${order.id}">Подробнее</button>
                        <button class="actionBtn btn-edit" data-id="${order.id}">Редактирование</button>
                        <button class="actionBtn danger btn-delete" data-id="${order.id}">Удаление</button>
                    </div>
                </td>
            </tr>
        `;
    });

    html += `</tbody></table>`;
    container.innerHTML = html;

    // Привязываем обработчики событий
    container.querySelectorAll('.btn-details').forEach(btn => {
        btn.addEventListener('click', () => showDetails(Number(btn.dataset.id)));
    });
    container.querySelectorAll('.btn-edit').forEach(btn => {
        btn.addEventListener('click', () => showEdit(Number(btn.dataset.id)));
    });
    container.querySelectorAll('.btn-delete').forEach(btn => {
        btn.addEventListener('click', () => showDelete(Number(btn.dataset.id)));
    });
}

// --- МОДАЛЬНЫЕ ОКНА ---

const overlay = document.getElementById('modalOverlay');
const modalContent = document.getElementById('modalContent');

document.getElementById('modalClose').addEventListener('click', closeModal);

function closeModal() {
    overlay.hidden = true;
    modalContent.innerHTML = '';
}

// 1. Подробнее
function showDetails(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) return;

    const dishIds = [order.soup_id, order.main_course_id, order.salad_id, order.drink_id, order.dessert_id].filter(Boolean);
    const dishNames = dishIds.map(getDishNameById).filter(Boolean).join(', ');
    let totalPrice = 0;
    dishIds.forEach(id => {
        const dish = dishes.find(d => d.id === Number(id));
        if (dish) totalPrice += dish.price;
    });

    const deliveryType = order.delivery_type === 'now' ? 'Как можно скорее' : 'Ко времени';
    const deliveryTime = order.delivery_time ? ` (${order.delivery_time})` : '';

    modalContent.innerHTML = `
        <h2>Информация о заказе №${order.id}</h2>
        <div class="detailRow"><b>Состав заказа:</b> ${dishNames || '—'}</div>
        <div class="detailRow"><b>Стоимость:</b> ${totalPrice}р</div>
        <div class="detailRow"><b>Дата оформления:</b> ${new Date(order.created_at).toLocaleString('ru-RU')}</div>
        <div class="detailRow"><b>Имя:</b> ${order.full_name}</div>
        <div class="detailRow"><b>Email:</b> ${order.email}</div>
        <div class="detailRow"><b>Телефон:</b> ${order.phone}</div>
        <div class="detailRow"><b>Адрес доставки:</b> ${order.delivery_address}</div>
        <div class="detailRow"><b>Доставка:</b> ${deliveryType}${deliveryTime}</div>
        <div class="detailRow"><b>Комментарий:</b> ${order.comment || '—'}</div>
        <div class="modalActions">
            <button class="primary" id="btnOk">Ок</button>
        </div>
    `;
    overlay.hidden = false;

    document.getElementById('btnOk').addEventListener('click', closeModal);
}

// 2. Редактирование
function showEdit(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) return;

    const isByTime = order.delivery_type === 'by_time';

    modalContent.innerHTML = `
        <h2>Редактирование заказа</h2>
        <form id="editForm">
            <label>Имя</label>
            <input type="text" name="full_name" value="${order.full_name || ''}" required>

            <label>Email</label>
            <input type="email" name="email" value="${order.email || ''}" required>

            <label>Телефон</label>
            <input type="tel" name="phone" value="${order.phone || ''}" required>

            <label>Адрес доставки</label>
            <input type="text" name="delivery_address" value="${order.delivery_address || ''}" required>

            <fieldset>
                <legend>Время доставки:</legend>
                <div class="radio-group">
                    <label>
                        <input type="radio" name="delivery_type" value="now" ${!isByTime ? 'checked' : ''}>
                        Как можно скорее
                    </label>
                    <label>
                        <input type="radio" name="delivery_type" value="by_time" ${isByTime ? 'checked' : ''}>
                        К указанному времени
                    </label>
                </div>
            </fieldset>

            <label>Укажите время доставки</label>
            <input type="time" name="delivery_time" value="${order.delivery_time || ''}" ${!isByTime ? 'disabled' : ''}>

            <label>Комментарий к заказу</label>
            <textarea name="comment" rows="3">${order.comment || ''}</textarea>

            <div class="modalActions">
                <button type="submit" class="primary">Сохранить</button>
                <button type="button" id="btnCancelEdit">Отмена</button>
            </div>
        </form>
    `;

    overlay.hidden = false;

    const form = document.getElementById('editForm');
    const timeInput = form.querySelector('[name="delivery_time"]');
    const radios = form.querySelectorAll('[name="delivery_type"]');

    radios.forEach(r => r.addEventListener('change', (e) => {
        timeInput.disabled = e.target.value !== 'by_time';
    }));

    document.getElementById('btnCancelEdit').addEventListener('click', closeModal);

    form.addEventListener('submit', async (e) => {
        e.preventDefault();
        const fd = new FormData(form);

        const deliveryType = fd.get('delivery_type');
        const timeVal = fd.get('delivery_time');

        if (deliveryType === 'by_time' && !timeVal) {
            alert('Укажите время доставки');
            return;
        }

        const payload = {
            full_name: fd.get('full_name'),
            email: fd.get('email'),
            phone: fd.get('phone'),
            delivery_address: fd.get('delivery_address'),
            delivery_type: deliveryType,
            comment: fd.get('comment'),
        };

        if (deliveryType === 'by_time') {
            payload.delivery_time = timeVal;
        }

        try {
            const response = await fetch(`https://amd.dedyn.io:15243/labs/api/orders/${orderId}?api_key=${API_KEY}`, {
                method: 'PUT',
                headers: { 'Content-Type': 'application/json' },
                body: JSON.stringify(payload)
            });

            if (!response.ok) throw new Error('Ошибка при сохранении');

            const updatedOrder = await response.json();
            allOrders = allOrders.map(o => o.id === orderId ? updatedOrder : o);

            closeModal();
            renderOrders();
            showToast('Заказ успешно изменён');
        } catch (err) {
            alert('Не удалось сохранить изменения: ' + err.message);
        }
    });
}

// 3. Удаление
function showDelete(orderId) {
    const order = allOrders.find(o => o.id === orderId);
    if (!order) return;

    modalContent.innerHTML = `
        <h2>Удаление заказа</h2>
        <p>Вы уверены, что хотите удалить заказ №${order.id} от ${new Date(order.created_at).toLocaleString('ru-RU')}?</p>
        <div class="modalActions">
            <button class="primary" id="confirmDelete">Да</button>
            <button type="button" id="btnCancelDelete">Отмена</button>
        </div>
    `;
    overlay.hidden = false;

    document.getElementById('btnCancelDelete').addEventListener('click', closeModal);

    document.getElementById('confirmDelete').addEventListener('click', async () => {
        try {
            const response = await fetch(`https://amd.dedyn.io:15243/labs/api/orders/${orderId}?api_key=${API_KEY}`, {
                method: 'DELETE'
            });

            if (!response.ok) throw new Error('Ошибка при удалении');

            allOrders = allOrders.filter(o => o.id !== orderId);
            closeModal();
            renderOrders();
            showToast('Заказ успешно удалён');
        } catch (err) {
            alert('Не удалось удалить заказ: ' + err.message);
        }
    });
}

// Вспомогательная функция для показа уведомлений
function showToast(message) {
    const toast = document.createElement('div');
    toast.className = 'notification';
    toast.innerHTML = `
        <div class="notificationBox">
            <p>${message}</p>
            <button type="button" class="notificationButton">Окей</button>
        </div>
    `;
    document.body.append(toast);

    toast.querySelector('.notificationButton').addEventListener('click', () => {
        toast.remove();
    });
}
