// routes/auth.js — реєстрація та авторизація користувачів
const express = require('express');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const db = require('../db');
const { SECRET } = require('../middleware/auth');

const router = express.Router();

// POST /api/auth/register — реєстрація нового користувача
router.post('/register', (req, res) => {
  const { login, password } = req.body;
  if (!login || !password) {
    return res.status(400).json({ error: 'Введіть логін та пароль' });
  }
  if (password.length < 8) {
    return res.status(400).json({ error: 'Пароль має містити не менше 8 символів' });
  }
  const exists = db.prepare('SELECT id FROM users WHERE login = ?').get(login);
  if (exists) {
    return res.status(409).json({ error: 'Такий логін вже існує. Придумайте інший' });
  }
  const hash = bcrypt.hashSync(password, 10);
  const result = db.prepare('INSERT INTO users (login, password) VALUES (?, ?)').run(login, hash);
  res.status(201).json({ message: 'Акаунт створено', id: Number(result.lastInsertRowid) });
});

// POST /api/auth/login — вхід і отримання JWT-токена
router.post('/login', (req, res) => {
  const { login, password } = req.body;
  const user = db.prepare('SELECT * FROM users WHERE login = ?').get(login || '');
  if (!user || !bcrypt.compareSync(password || '', user.password)) {
    return res.status(401).json({ error: 'Невірний логін/пароль' });
  }
  const token = jwt.sign({ id: user.id, login: user.login, role: user.role }, SECRET, { expiresIn: '8h' });
  res.json({ message: 'Ви увійшли в акаунт', token, login: user.login, role: user.role });
});

module.exports = router;
