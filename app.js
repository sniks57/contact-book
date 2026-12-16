// 1. Модель данных контакта (Model)
class Contact {
  constructor({ id = Date.now().toString(), name, phone, email = '', group = 'Прочее', note = '', createdAt = Date.now() }) {
    this.id = id;
    this.name = name.trim();
    this.phone = phone.trim();
    this.email = email.trim();
    this.group = group;
    this.note = note.trim();
    this.createdAt = createdAt;
  }
}

// 2. Модуль локального хранения (Storage Service)
const StorageService = {
  KEY: 'hexlet_contacts_db',
  load() {
    try {
      const raw = localStorage.getItem(this.KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (e) {
      console.error('Ошибка чтения localStorage:', e);
      return [];
    }
  },
  save(contacts) {
    try {
      localStorage.setItem(this.KEY, JSON.stringify(contacts));
    } catch (e) {
      console.error('Ошибка записи в localStorage:', e);
    }
  }
};

// 3. Валидация данных
function validateContact({ name, phone, email }) {
  if (!name || name.trim().length < 2) return 'Введите корректное ФИО (минимум 2 символа).';
  const phoneRegex = /^[\d\s\+\-\(\)]{6,20}$/;
  if (!phone || !phoneRegex.test(phone.trim())) return 'Введите корректный номер телефона.';
  if (email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) return 'Некорректный формат Email.';
  return null;
}

// 4. Состояние приложения и CRUD-логика
let contacts = StorageService.load();

const form = document.getElementById('contact-form');
const listEl = document.getElementById('contacts-list');
const counterEl = document.getElementById('contacts-counter');
const errorEl = document.getElementById('error-msg');
const searchInput = document.getElementById('search-input');
const filterGroup = document.getElementById('filter-group');
const sortSelect = document.getElementById('sort-select');
const cancelBtn = document.getElementById('cancel-btn');

// Фильтрация, поиск и сортировка
function getProcessedContacts() {
  const query = searchInput.value.toLowerCase().trim();
  const group = filterGroup.value;
  const sortBy = sortSelect.value;

  return contacts
    .filter(c => {
      const matchesGroup = group === 'all' || c.group === group;
      const matchesQuery =
        c.name.toLowerCase().includes(query) ||
        c.phone.toLowerCase().includes(query) ||
        c.email.toLowerCase().includes(query);
      return matchesGroup && matchesQuery;
    })
    .sort((a, b) => {
      if (sortBy === 'name-asc') return a.name.localeCompare(b.name, 'ru');
      if (sortBy === 'name-desc') return b.name.localeCompare(a.name, 'ru');
      return b.createdAt - a.createdAt;
    });
}

function escapeHtml(str) {
  const div = document.createElement('div');
  div.textContent = str;
  return div.innerHTML;
}

// Отрисовка DOM
function render() {
  const items = getProcessedContacts();
  counterEl.textContent = `Всего: ${contacts.length}`;
  listEl.innerHTML = '';

  if (items.length === 0) {
    listEl.innerHTML = '<p style="color:#6b7280;">Контакты не найдены.</p>';
    return;
  }

  items.forEach(contact => {
    const card = document.createElement('article');
    card.className = 'contact-card';
    card.dataset.group = contact.group;
    card.innerHTML = `
      <div>
        <div class="contact-header">
          <h3>${escapeHtml(contact.name)}</h3>
          <span class="contact-group">${escapeHtml(contact.group)}</span>
        </div>
        <div class="contact-info">
          <p><strong>Тел:</strong> ${escapeHtml(contact.phone)}</p>
          ${contact.email ? `<p><strong>Email:</strong> ${escapeHtml(contact.email)}</p>` : ''}
          ${contact.note ? `<p><strong>Заметка:</strong> ${escapeHtml(contact.note)}</p>` : ''}
        </div>
      </div>
      <div class="contact-actions">
        <button class="btn btn-edit" data-action="edit" data-id="${contact.id}">Изменить</button>
        <button class="btn btn-danger" data-action="delete" data-id="${contact.id}">Удалить</button>
      </div>
    `;
    listEl.appendChild(card);
  });
}

// Обработка отправки формы (Создание / Обновление)
form.addEventListener('submit', e => {
  e.preventDefault();
  const id = document.getElementById('contact-id').value;
  const data = {
    name: document.getElementById('name').value,
    phone: document.getElementById('phone').value,
    email: document.getElementById('email').value,
    group: document.getElementById('group').value,
    note: document.getElementById('note').value
  };

  const error = validateContact(data);
  if (error) {
    errorEl.textContent = error;
    errorEl.classList.remove('hidden');
    return;
  }
  errorEl.classList.add('hidden');

  if (id) {
    const index = contacts.findIndex(c => c.id === id);
    if (index !== -1) {
      contacts[index] = new Contact({ ...contacts[index], ...data });
    }
  } else {
    contacts.push(new Contact(data));
  }

  StorageService.save(contacts);
  resetForm();
  render();
});

// Делегирование событий для кнопок редактирования и удаления
listEl.addEventListener('click', e => {
  const btn = e.target.closest('button');
  if (!btn) return;
  const { action, id } = btn.dataset;

  if (action === 'delete') {
    contacts = contacts.filter(c => c.id !== id);
    StorageService.save(contacts);
    render();
  } else if (action === 'edit') {
    const contact = contacts.find(c => c.id === id);
    if (!contact) return;
    document.getElementById('contact-id').value = contact.id;
    document.getElementById('name').value = contact.name;
    document.getElementById('phone').value = contact.phone;
    document.getElementById('email').value = contact.email;
    document.getElementById('group').value = contact.group;
    document.getElementById('note').value = contact.note;
    document.getElementById('form-title').textContent = 'Редактирование контакта';
    cancelBtn.classList.remove('hidden');
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
});

function resetForm() {
  form.reset();
  document.getElementById('contact-id').value = '';
  document.getElementById('form-title').textContent = 'Новый контакт';
  cancelBtn.classList.add('hidden');
  errorEl.classList.add('hidden');
}

cancelBtn.addEventListener('click', resetForm);
searchInput.addEventListener('input', render);
filterGroup.addEventListener('change', render);
sortSelect.addEventListener('change', render);

// Инициализация при загрузке
render();
