// db.js — підключення до бази даних SQLite та початкове наповнення
const { DatabaseSync } = require('node:sqlite');
const path = require('path');
const bcrypt = require('bcryptjs');

const db = new DatabaseSync(path.join(__dirname, 'milexpo.db'));

// Створення таблиць, якщо їх ще немає
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id        INTEGER PRIMARY KEY AUTOINCREMENT,
    login     TEXT UNIQUE NOT NULL,
    password  TEXT NOT NULL,
    role      TEXT NOT NULL DEFAULT 'user'
  );
  CREATE TABLE IF NOT EXISTS exhibitions (
    id           INTEGER PRIMARY KEY AUTOINCREMENT,
    name         TEXT NOT NULL,
    city         TEXT NOT NULL,
    venue        TEXT,
    category     TEXT NOT NULL,
    organizer    TEXT,
    year         INTEGER NOT NULL,
    participants INTEGER DEFAULT 0,
    description  TEXT
  );
  CREATE TABLE IF NOT EXISTS favorites (
    user_id       INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
    exhibition_id INTEGER NOT NULL REFERENCES exhibitions(id) ON DELETE CASCADE,
    PRIMARY KEY (user_id, exhibition_id)
  );
`);

// Початкові дані: найбільші військові виставки та форуми України
const seed = [
  ['Зброя та безпека – 2019', 'Київ', 'Міжнародний виставковий центр, Броварський просп., 15', 'Озброєння та військова техніка',
    'ТОВ «Міжнародний виставковий центр» під патронатом Кабінету Міністрів України', 2019, 368,
    'XVI Міжнародна спеціалізована виставка. Понад 320 українських та 48 іноземних учасників із 16 країн; національні павільйони США, Польщі, Туреччини та Чехії.'],
  ['Зброя та безпека – 2021', 'Київ', 'Міжнародний виставковий центр, Броварський просп., 15', 'Озброєння та військова техніка',
    'ТОВ «Міжнародний виставковий центр» під патронатом Кабінету Міністрів України', 2021, 300,
    'XVII виставка, перенесена з 2020 року через пандемію COVID-19. Проводилася одночасно з авіакосмічним салоном «Авіасвіт-XXI».'],
  ['Авіасвіт-XXI', 'Київ', 'Міжнародний виставковий центр, Броварський просп., 15', 'Авіація та космос',
    'ТОВ «Міжнародний виставковий центр»', 2021, 143,
    'XII Міжнародний авіакосмічний салон — єдина в Україні подія у галузі авіаційних і космічних технологій. Проводиться раз на два роки.'],
  ['Форум оборонних індустрій DFNC1', 'Київ', 'Київ', 'Оборонна промисловість',
    'Мінстратегпром, Міністерство оборони, МЗС України', 2023, 252,
    'Перший Міжнародний форум оборонних індустрій: 252 компанії з понад 30 країн. Створено Альянс оборонних індустрій.'],
  ['Форум оборонних індустрій DFNC2', 'Київ', 'Київ', 'Оборонна промисловість',
    'Міністерство оборони, Мінстратегпром, МЗС України', 2024, 300,
    'Другий Міжнародний форум оборонних індустрій за участі представників десятків країн і сотень оборонних компаній.'],
  ['Форум оборонних індустрій DFNC3', 'Київ', 'Київ', 'Оборонна промисловість',
    'Міністерство оборони України', 2025, 900,
    'Третій форум: близько 900 українських та іноземних компаній, 120 державних установ, 50 міністерств оборони; близько 2000 учасників.'],
  ['Brave1 Defense Tech Valley 2024', 'Київ', 'Київ', 'Оборонні технології',
    'Кластер Brave1, Мінцифри України', 2024, 650,
    'Перший міжнародний інвестиційний саміт оборонних інновацій: понад 1300 учасників, 100+ інвесторів і 650 розробників.'],
  ['Brave1 Defense Tech Valley 2025', 'Львів', 'Lviv Arena', 'Оборонні технології',
    'Кластер Brave1, Мінцифри України', 2025, 230,
    'Наймасштабніша виставка оборонних технологій в історії незалежної України: 230+ виробників, понад 5000 відвідувачів із 50+ країн.'],
  ['Brave1 Defense Tech Innovations Forum', 'Київ', 'Київ', 'Оборонні технології',
    'Кластер Brave1', 2025, 0,
    'Масштабний захід Brave1 для демонстрації українських оборонних технологій, проведений 17–19 лютого 2025 року.'],
];

const count = db.prepare('SELECT COUNT(*) AS c FROM exhibitions').get().c;
if (count === 0) {
  const ins = db.prepare(`INSERT INTO exhibitions
    (name, city, venue, category, organizer, year, participants, description)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?)`);
  seed.forEach(row => ins.run(...row));
}

// Обліковий запис адміністратора за замовчуванням
const admin = db.prepare('SELECT id FROM users WHERE login = ?').get('admin');
if (!admin) {
  db.prepare('INSERT INTO users (login, password, role) VALUES (?, ?, ?)')
    .run('admin', bcrypt.hashSync('admin12345', 10), 'admin');
}

module.exports = db;
