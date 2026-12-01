// routes/favorites.js — обрані виставки авторизованого користувача
const express = require('express');
const db = require('../db');
const { auth } = require('../middleware/auth');

const router = express.Router();
router.use(auth);

// GET /api/favorites — список обраних виставок користувача
router.get('/', (req, res) => {
  const rows = db.prepare(`SELECT e.* FROM favorites f
      JOIN exhibitions e ON e.id = f.exhibition_id
      WHERE f.user_id = ? ORDER BY e.year DESC`).all(req.user.id);
  res.json(rows);
});

// POST /api/favorites/:id — додати виставку в обране
router.post('/:id', (req, res) => {
  const id = Number(req.params.id);
  if (!db.prepare('SELECT id FROM exhibitions WHERE id = ?').get(id)) {
    return res.status(404).json({ error: 'Виставку не знайдено' });
  }
  db.prepare('INSERT OR IGNORE INTO favorites (user_id, exhibition_id) VALUES (?, ?)').run(req.user.id, id);
  res.status(201).json({ message: 'Додано в обране' });
});

// DELETE /api/favorites/:id — прибрати виставку з обраного
router.delete('/:id', (req, res) => {
  db.prepare('DELETE FROM favorites WHERE user_id = ? AND exhibition_id = ?').run(req.user.id, Number(req.params.id));
  res.status(204).end();
});

module.exports = router;
