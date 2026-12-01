// routes/exhibitions.js — REST-ресурс «Виставки» (CRUD, пошук, фільтр, сортування)
const express = require('express');
const db = require('../db');
const { auth, adminOnly } = require('../middleware/auth');

const router = express.Router();
const SORT_FIELDS = ['name', 'year', 'participants', 'city'];

// Перевірка даних виставки перед збереженням
function validate(body) {
  const errors = [];
  if (!body.name || !body.name.trim()) errors.push('Назва є обов’язковою');
  if (!body.city || !body.city.trim()) errors.push('Місто є обов’язковим');
  if (!body.category || !body.category.trim()) errors.push('Категорія є обов’язковою');
  const year = Number(body.year);
  if (!Number.isInteger(year) || year < 1991 || year > 2100) errors.push('Рік має бути цілим числом від 1991 до 2100');
  if (body.participants !== undefined && body.participants !== '' &&
      (!Number.isInteger(Number(body.participants)) || Number(body.participants) < 0)) {
    errors.push('Кількість учасників має бути невід’ємним цілим числом');
  }
  return errors;
}

// GET /api/exhibitions — список із пошуком, фільтрацією та сортуванням
router.get('/', (req, res) => {
  const { search, city, category, sort = 'year', order = 'desc' } = req.query;
  const where = [];
  const params = [];
  if (search) {
    where.push('(name LIKE ? OR description LIKE ? OR organizer LIKE ?)');
    params.push(`%${search}%`, `%${search}%`, `%${search}%`);
  }
  if (city) { where.push('city = ?'); params.push(city); }
  if (category) { where.push('category = ?'); params.push(category); }

  const sortField = SORT_FIELDS.includes(sort) ? sort : 'year';
  const sortOrder = order === 'asc' ? 'ASC' : 'DESC';
  const sql = `SELECT * FROM exhibitions
               ${where.length ? 'WHERE ' + where.join(' AND ') : ''}
               ORDER BY ${sortField} ${sortOrder}, name ASC`;
  res.json(db.prepare(sql).all(...params));
});

// GET /api/exhibitions/meta — довідники міст і категорій для фільтрів
router.get('/meta', (req, res) => {
  const cities = db.prepare('SELECT DISTINCT city FROM exhibitions ORDER BY city').all().map(r => r.city);
  const categories = db.prepare('SELECT DISTINCT category FROM exhibitions ORDER BY category').all().map(r => r.category);
  const stats = db.prepare('SELECT COUNT(*) AS total, SUM(participants) AS participants, MAX(year) AS lastYear FROM exhibitions').get();
  res.json({ cities, categories, stats });
});

// GET /api/exhibitions/:id — одна виставка
router.get('/:id', (req, res) => {
  const item = db.prepare('SELECT * FROM exhibitions WHERE id = ?').get(Number(req.params.id));
  if (!item) return res.status(404).json({ error: 'Виставку не знайдено' });
  res.json(item);
});

// POST /api/exhibitions — додати виставку (адміністратор)
router.post('/', auth, adminOnly, (req, res) => {
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ errors });
  const b = req.body;
  const r = db.prepare(`INSERT INTO exhibitions
      (name, city, venue, category, organizer, year, participants, description)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?)`)
    .run(b.name.trim(), b.city.trim(), b.venue || '', b.category.trim(), b.organizer || '',
         Number(b.year), Number(b.participants || 0), b.description || '');
  const created = db.prepare('SELECT * FROM exhibitions WHERE id = ?').get(Number(r.lastInsertRowid));
  res.status(201).json(created);
});

// PUT /api/exhibitions/:id — оновити виставку (адміністратор)
router.put('/:id', auth, adminOnly, (req, res) => {
  const id = Number(req.params.id);
  if (!db.prepare('SELECT id FROM exhibitions WHERE id = ?').get(id)) {
    return res.status(404).json({ error: 'Виставку не знайдено' });
  }
  const errors = validate(req.body);
  if (errors.length) return res.status(400).json({ errors });
  const b = req.body;
  db.prepare(`UPDATE exhibitions SET name=?, city=?, venue=?, category=?, organizer=?,
              year=?, participants=?, description=? WHERE id=?`)
    .run(b.name.trim(), b.city.trim(), b.venue || '', b.category.trim(), b.organizer || '',
         Number(b.year), Number(b.participants || 0), b.description || '', id);
  res.json(db.prepare('SELECT * FROM exhibitions WHERE id = ?').get(id));
});

// DELETE /api/exhibitions/:id — видалити виставку (адміністратор)
router.delete('/:id', auth, adminOnly, (req, res) => {
  const r = db.prepare('DELETE FROM exhibitions WHERE id = ?').run(Number(req.params.id));
  if (r.changes === 0) return res.status(404).json({ error: 'Виставку не знайдено' });
  res.status(204).end();
});

module.exports = router;
