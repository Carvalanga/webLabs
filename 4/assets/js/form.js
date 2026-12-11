const order = {
    soup:  null,
    main:  null,
    drink: null
};

const titles = {
  soup:  'Суп',
  main:  'Главное блюдо',
  drink: 'Напиток',
};

function updateOrder() {
  const box = document.getElementById('orderList');

  if (!order.soup && !order.main && !order.drink) {
    box.innerHTML = 'Ничего не выбрано';
    return;
  }

  box.innerHTML = Object.keys(order).map(category => {
    const dish = order[category];

    if (!dish) {
      return `<p>${titles[category]}: <i>Блюдо не выбрано</i></p>`;
    }

    return `<p>${titles[category]}: ${dish.name} — ${dish.price}р</p>`;
  }).join('');
}

function setTotalPrice() {
    totalBox = document.getElementById("totalPrice");
    if (!order.soup && !order.main && !order.drink)
        return;

    let total = 0;
    if (order.soup) total  += order.soup.price;
    if (order.main) total  += order.main.price;
    if (order.drink) total += order.drink.price;

    totalBox.innerHTML = `Итоговая стоимость заказа ${total}р`;

    return total;
}

function syncHiddenInputs() {
  document.getElementById('input-soup').value  = order.soup  ? order.soup.keyword  : '';
  document.getElementById('input-main').value  = order.main  ? order.main.keyword  : '';
  document.getElementById('input-drink').value = order.drink ? order.drink.keyword : '';

    const total = setTotalPrice();

    document.getElementById('input-total').value = total;
}

document.addEventListener('click', (event) => {
    if (!event.target.classList.contains('dishButton')) return;

    const button   = event.target;
    const card     = button.closest('.dish');
    const keyword  = card.dataset.dish;
    const category = card.dataset.category;

    const dish = dishes.find(d => d.keyword === keyword);
    order[category] = dish;

    const container = card.closest('.selection');
    container.querySelectorAll('.dishButton').forEach(btn => {
        btn.classList.remove('selected');
        btn.textContent = 'Добавить';
    });

    button.classList.add('selected');
    button.textContent = 'Выбрано';

    updateOrder();
    syncHiddenInputs();
});
