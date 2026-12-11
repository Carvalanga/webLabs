// Форма оформления заказа: отображение состава заказа, проверка данных
// и отправка заказа на сервер.

// Соответствие категорий блюд названиям полей API.
const API_ORDER_FIELDS = {
  soup: 'soup_id',
  main: 'main_course_id',
  salad: 'salad_id',
  drink: 'drink_id',
  dessert: 'dessert_id',
};

// Состав заказа в левой части формы: у каждой категории выводится название,
// а под ним — выбранное блюдо с ценой либо текст «Не выбран».
function renderOrderSummary(order) {
  const list = document.getElementById('orderList');

  const items = ORDER_CATEGORIES.map(category => {
    const dish = order[category];
    const { title, emptyText } = ORDER_TITLES[category];

    const value = dish
      ? `${dish.name} ${dish.price}₽`
      : emptyText;

    const valueClass = dish ? 'orderItemValue' : 'orderItemValue orderItemEmpty';

    return `
      <div class="orderItem">
        <p class="orderItemTitle">${title}</p>
        <p class="${valueClass}">${value}</p>
      </div>
    `;
  });

  items.push(`
    <div class="orderItem orderTotal">
      <p class="orderItemTitle">Стоимость заказа</p>
      <p class="orderItemValue">${getOrderTotal(order)}₽</p>
    </div>
  `);

  list.innerHTML = items.join('');
}

// Проверка времени доставки: с 7:00 до 23:00, шаг 5 минут,
// время не должно быть раньше текущего.
function getDeliveryTimeError(form) {
  const deliveryType = form.querySelector('input[name="delivery_type"]:checked');

  if (!deliveryType || deliveryType.value !== 'by_time') {
    return null;
  }

  const value = form.elements.delivery_time.value;

  if (!value) {
    return 'Укажите время доставки.';
  }

  const [hours, minutes] = value.split(':').map(Number);
  const minutesOfDay = hours * 60 + minutes;

  if (minutes % 5 !== 0) {
    return 'Время доставки указывается с шагом 5 минут.';
  }

  if (minutesOfDay < 7 * 60 || minutesOfDay > 23 * 60) {
    return 'Доставка осуществляется с 7:00 до 23:00.';
  }

  const now = new Date();
  const currentMinutes = now.getHours() * 60 + now.getMinutes();

  if (minutesOfDay <= currentMinutes) {
    return 'Укажите время доставки, которое ещё не наступило.';
  }

  return null;
}

// Данные формы, приведённые к формату API.
function buildOrderPayload(order, form) {
  const data = new FormData(form);

  const payload = {
    full_name: String(data.get('full_name') || '').trim(),
    email: String(data.get('email') || '').trim(),
    subscribe: data.get('subscribe') ? 1 : 0,
    phone: String(data.get('phone') || '').trim(),
    delivery_address: String(data.get('delivery_address') || '').trim(),
    delivery_type: data.get('delivery_type') === 'by_time' ? 'by_time' : 'now',
  };

  if (payload.delivery_type === 'by_time') {
    payload.delivery_time = String(data.get('delivery_time') || '');
  }

  const comment = String(data.get('comment') || '').trim();

  if (comment) {
    payload.comment = comment;
  }

  // Идентификаторы выбранных блюд. Необязательные поля не передаём,
  // если блюдо этой категории не выбрано.
  Object.entries(API_ORDER_FIELDS).forEach(([category, field]) => {
    const dish = order[category];

    if (dish) {
      payload[field] = dish.id;
    }
  });

  return payload;
}

// Отправка заказа на сервер. При ошибке выбрасывается Error с текстом
// для пользователя.
async function sendOrder(payload) {
  const url = `${API_BASE_URL}/orders?api_key=${encodeURIComponent(API_KEY)}`;

  let response;

  try {
    response = await fetch(url, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });
  } catch (error) {
    throw new Error('Не удалось отправить запрос. Проверьте подключение к интернету и попробуйте ещё раз.');
  }

  let data = null;

  try {
    data = await response.json();
  } catch (error) {
    data = null;
  }

  if (!response.ok) {
    const message = data && data.error
      ? data.error
      : `Не удалось оформить заказ (код ошибки ${response.status}).`;

    throw new Error(message);
  }

  return data;
}
