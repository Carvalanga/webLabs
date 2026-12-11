// Страница «Оформить заказ»: состав заказа из localStorage, удаление блюд
// из заказа и отправка формы на сервер.

const checkoutOrder = createEmptyOrder();

const dishesContainer = document.getElementById('orderDishes');
const emptyOrderText = document.getElementById('emptyOrder');
const orderForm = document.getElementById('orderForm');
const deliveryTimeInput = document.getElementById('deliveryTime');

// Карточки блюд, которые пользователь добавил в заказ.
function renderComposition() {
  const selectedDishes = ORDER_CATEGORIES
    .filter(category => checkoutOrder[category])
    .map(category => checkoutOrder[category]);

  const isEmpty = selectedDishes.length === 0;

  dishesContainer.hidden = isEmpty;
  emptyOrderText.hidden = !isEmpty;

  renderDishes(dishesContainer, selectedDishes, { buttonText: 'Удалить', action: 'remove' });
}

// Удаление блюда из заказа: убираем его из localStorage,
// перерисовываем карточки и пересчитываем стоимость.
dishesContainer.addEventListener('click', (event) => {
  const button = event.target.closest('.dishButton');

  if (!button) return;

  const card = button.closest('.dish');
  const dish = getDishById(Number(card.dataset.id));

  if (!dish) return;

  checkoutOrder[dish.category] = null;

  saveOrder(checkoutOrder);

  renderComposition();
  renderOrderSummary(checkoutOrder);
});

// Поле времени доставки нужно только для доставки к указанному времени.
function syncDeliveryTimeField() {
  const deliveryType = orderForm.querySelector('input[name="delivery_type"]:checked');
  const byTime = Boolean(deliveryType) && deliveryType.value === 'by_time';

  deliveryTimeInput.disabled = !byTime;
  deliveryTimeInput.required = byTime;

  if (!byTime) {
    deliveryTimeInput.value = '';
  }
}

function bindOrderForm() {
  orderForm.querySelectorAll('input[name="delivery_type"]').forEach(input => {
    input.addEventListener('change', syncDeliveryTimeField);
  });

  orderForm.addEventListener('reset', () => {
    // После сброса формы восстанавливаем исходное состояние поля времени.
    setTimeout(syncDeliveryTimeField, 0);
  });

  syncDeliveryTimeField();

  orderForm.addEventListener('submit', async (event) => {
    event.preventDefault();

    // Перед отправкой проверяем, что состав заказа соответствует одному из комбо.
    const orderError = getOrderError(checkoutOrder);

    if (orderError) {
      showNotification(orderError);
      return;
    }

    const timeError = getDeliveryTimeError(orderForm);

    if (timeError) {
      showNotification(timeError);
      return;
    }

    if (!API_KEY) {
      showNotification('Не указан API-ключ. Вставьте его в файл assets/js/config.js и попробуйте снова.');
      return;
    }

    const submitButton = orderForm.querySelector('button[type="submit"]');

    submitButton.disabled = true;

    try {
      await sendOrder(buildOrderPayload(checkoutOrder, orderForm));

      // Заказ оформлен: данные о выбранных блюдах больше не нужны.
      clearOrder();

      showNotification(
        'Заказ успешно оформлен! Мы свяжемся с вами для подтверждения.',
        () => { window.location.href = 'createLunch.html'; }
      );
    } catch (error) {
      // Если оформить заказ не удалось, данные в localStorage остаются.
      showNotification(error.message);
    } finally {
      submitButton.disabled = false;
    }
  });
}

async function initCheckoutPage() {
  try {
    await loadDishes();
  } catch (error) {
    console.error(error);
    emptyOrderText.hidden = true;
    showNotification('Не удалось загрузить список блюд. Попробуйте обновить страницу.');
    return;
  }

  const savedOrder = buildOrderFromIds(readOrderIds());

  ORDER_CATEGORIES.forEach(category => {
    checkoutOrder[category] = savedOrder[category];
  });

  renderComposition();
  renderOrderSummary(checkoutOrder);
  bindOrderForm();
}

initCheckoutPage();
