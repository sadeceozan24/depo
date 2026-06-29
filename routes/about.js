const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const settings = {};
  db.prepare('SELECT key, value FROM site_settings').all().forEach(r => { settings[r.key] = r.value; });
  res.render('about', { title: 'Hakkımızda', settings, activePage: 'about' });
});

module.exports = router;
