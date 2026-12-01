// middleware/auth.js — перевірка JWT-токена та ролі користувача
const jwt = require('jsonwebtoken');
const SECRET = process.env.JWT_SECRET || 'milexpo_secret_key';

function auth(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  if (!token) return res.status(401).json({ error: 'Потрібна авторизація' });
  try {
    req.user = jwt.verify(token, SECRET);
    next();
  } catch {
    res.status(401).json({ error: 'Недійсний або прострочений токен' });
  }
}

function adminOnly(req, res, next) {
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Доступ лише для адміністратора' });
  }
  next();
}

module.exports = { auth, adminOnly, SECRET };
