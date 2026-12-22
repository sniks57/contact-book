// 2. Модуль локального хранения (Storage Service)
export const StorageService = {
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
