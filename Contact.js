// 1. Модель данных контакта (Model)
export class Contact {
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
