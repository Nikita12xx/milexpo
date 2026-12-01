# MILEXPO — Найбільші військові виставки України

RESTful-додаток на Node.js (Express + вбудована SQLite) з веб-інтерфейсом HTML/CSS.

## Запуск
1. Встановіть Node.js версії 22.13 або новішої.
2. У папці проєкту виконайте:
   npm install
   npm start
3. Відкрийте у браузері http://localhost:3000

База даних milexpo.db створюється автоматично під час першого запуску.
Адміністратор за замовчуванням: логін admin, пароль admin12345.

## REST API
| Метод | Маршрут | Опис | Доступ |
|---|---|---|---|
| POST | /api/auth/register | Реєстрація | усі |
| POST | /api/auth/login | Вхід, отримання JWT | усі |
| GET | /api/exhibitions?search=&city=&category=&sort=&order= | Список із пошуком, фільтром, сортуванням | усі |
| GET | /api/exhibitions/meta | Довідники та статистика | усі |
| GET | /api/exhibitions/:id | Одна виставка | усі |
| POST | /api/exhibitions | Додати | адміністратор |
| PUT | /api/exhibitions/:id | Змінити | адміністратор |
| DELETE | /api/exhibitions/:id | Видалити | адміністратор |
| GET | /api/favorites | Обране користувача | авторизовані |
| POST | /api/favorites/:id | Додати в обране | авторизовані |
| DELETE | /api/favorites/:id | Прибрати з обраного | авторизовані |
