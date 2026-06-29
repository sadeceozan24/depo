const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const services = db.prepare('SELECT * FROM services ORDER BY order_index ASC').all();
  const settings = {};
  db.prepare('SELECT key, value FROM site_settings').all().forEach(r => { settings[r.key] = r.value; });
  res.render('services', { title: 'Hizmetlerimiz', services, settings, activePage: 'services' });
});

module.exports = router;
