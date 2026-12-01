// server.js — точка входу RESTful-додатку «Військові виставки України»
const express = require('express');
const path = require('path');

const authRoutes = require('./routes/auth');
const exhibitionRoutes = require('./routes/exhibitions');
const favoriteRoutes = require('./routes/favorites');

const app = express();
const PORT = process.env.PORT || 3000;

app.use(express.json());                                  // розбір JSON у тілі запиту
app.use(express.static(path.join(__dirname, 'public')));  // HTML, CSS, JS клієнта

// Журнал запитів у консоль
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} ${req.method} ${req.url}`);
  next();
});

// Маршрути REST API
app.use('/api/auth', authRoutes);
app.use('/api/exhibitions', exhibitionRoutes);
app.use('/api/favorites', favoriteRoutes);

// Невідомий маршрут API
app.use('/api', (req, res) => res.status(404).json({ error: 'Маршрут не знайдено' }));

// Централізована обробка помилок
app.use((err, req, res, next) => {
  console.error(err);
  res.status(500).json({ error: 'Внутрішня помилка сервера' });
});

app.listen(PORT, () => console.log(`Сервер запущено: http://localhost:${PORT}`));
