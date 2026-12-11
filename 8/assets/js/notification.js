// Уведомления (модальное окно) для сообщений об ошибках и об успешном заказе.

function showNotification(text, onClose) {
  const overlay = document.createElement('div');
  overlay.className = 'notification';

  const box = document.createElement('div');
  box.className = 'notificationBox';

  const message = document.createElement('p');
  // textContent, а не innerHTML: сервер может вернуть текст с символами < >.
  message.textContent = text;

  const button = document.createElement('button');
  button.type = 'button';
  button.className = 'notificationButton';
  button.textContent = 'Окей';

  box.append(message, button);
  overlay.append(box);

  function close() {
    overlay.remove();

    if (typeof onClose === 'function') {
      onClose();
    }
  }

  button.addEventListener('click', close);

  overlay.addEventListener('click', (event) => {
    if (event.target === overlay) {
      close();
    }
  });

  document.body.append(overlay);
}
