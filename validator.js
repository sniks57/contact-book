// Модуль проверки ввода и защиты от XSS
export function validateContact({ name, phone, email }) {
  if (!name || name.trim().length < 2) {
    return 'Введите корректное ФИО (минимум 2 символа).';
  }
  const phoneRegex = /^[\d\s\+\-\(\)]{6,20}$/;
  if (!phone || !phoneRegex.test(phone.trim())) {
    return 'Введите корректный номер телефона.';
  }
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
    return 'Некорректный формат Email.';
  }
  return null;
}

export function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}
