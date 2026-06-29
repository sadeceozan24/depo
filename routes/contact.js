const express = require('express');
const router = express.Router();
const db = require('../database');

router.get('/', (req, res) => {
  const settings = {};
  db.prepare('SELECT key, value FROM site_settings').all().forEach(r => { settings[r.key] = r.value; });
  res.render('contact', { title: 'İletişim', settings, activePage: 'contact', success: false, error: false });
});

router.post('/', (req, res) => {
  const settings = {};
  db.prepare('SELECT key, value FROM site_settings').all().forEach(r => { settings[r.key] = r.value; });
  const { name, email, phone, message } = req.body;
  if (!name || !message) {
    return res.render('contact', { title: 'İletişim', settings, activePage: 'contact', success: false, error: 'Ad ve mesaj alanları zorunludur.' });
  }
  db.prepare('INSERT INTO contact_messages (name, email, phone, message) VALUES (?, ?, ?, ?)').run(name, email, phone, message);
  res.render('contact', { title: 'İletişim', settings, activePage: 'contact', success: true, error: false });
});

module.exports = router;
