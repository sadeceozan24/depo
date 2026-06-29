const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const products = db.prepare('SELECT * FROM products WHERE is_active = 1 LIMIT 3').all();
  const settings = {};
  db.prepare('SELECT key, value FROM site_settings').all().forEach(r => { settings[r.key] = r.value; });
  res.render('index', { title: 'Ana Sayfa', products, settings, activePage: 'home' });
});

module.exports = router;
