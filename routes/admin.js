const express = require('express');
const router = express.Router();
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const db = require('../database');
const requireAdmin = require('../middleware/auth');

const uploadsDir = path.join(__dirname, '../public/uploads');
fs.mkdirSync(uploadsDir, { recursive: true });

const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, uploadsDir),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, Date.now() + ext);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 5 * 1024 * 1024 },
  fileFilter: (req, file, cb) => {
    const allowed = ['.jpg', '.jpeg', '.png', '.webp'];
    if (allowed.includes(path.extname(file.originalname).toLowerCase())) cb(null, true);
    else cb(new Error('Sadece JPG, PNG ve WEBP dosyaları yüklenebilir.'));
  }
});

// Root redirect
router.get('/', (req, res) => {
  if (req.session && req.session.admin) return res.redirect('/admin/dashboard');
  res.redirect('/admin/login');
});

// Login
router.get('/login', (req, res) => {
  if (req.session && req.session.admin) return res.redirect('/admin/dashboard');
  res.render('admin/login', { title: 'Admin Giriş', error: null });
});

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === 'admin123') {
    req.session.admin = true;
    return res.redirect('/admin/dashboard');
  }
  res.render('admin/login', { title: 'Admin Giriş', error: 'Kullanıcı adı veya şifre hatalı.' });
});

router.get('/logout', (req, res) => {
  req.session.destroy();
  res.redirect('/admin/login');
});

// Dashboard
router.get('/dashboard', requireAdmin, (req, res) => {
  const totalProducts = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
  const activeProducts = db.prepare('SELECT COUNT(*) as c FROM products WHERE is_active = 1').get().c;
  const totalMessages = db.prepare('SELECT COUNT(*) as c FROM contact_messages').get().c;
  const recentMessages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC LIMIT 5').all();
  res.render('admin/dashboard', { title: 'Dashboard', totalProducts, activeProducts, totalMessages, recentMessages });
});

// Products list
router.get('/products', requireAdmin, (req, res) => {
  const products = db.prepare('SELECT * FROM products ORDER BY created_at DESC').all();
  res.render('admin/products', { title: 'Ürünler', products });
});

// Add product GET
router.get('/products/add', requireAdmin, (req, res) => {
  res.render('admin/add-product', { title: 'Yeni Ürün Ekle', error: null });
});

// Add product POST
router.post('/products/add', requireAdmin, (req, file, next) => {
  upload.single('image')(req, file, (err) => {
    if (err) {
      return file.render('admin/add-product', { title: 'Yeni Ürün Ekle', error: err.message });
    }
    next();
  });
}, (req, res) => {
  const { name, category, price, description, whatsapp_message, is_active } = req.body;
  if (!name || !price) {
    return res.render('admin/add-product', { title: 'Yeni Ürün Ekle', error: 'Ürün adı ve fiyat zorunludur.' });
  }
  const image = req.file ? '/uploads/' + req.file.filename : null;
  db.prepare(`INSERT INTO products (name, description, price, image, category, whatsapp_message, is_active) VALUES (?, ?, ?, ?, ?, ?, ?)`)
    .run(name, description, parseFloat(price), image, category, whatsapp_message, is_active ? 1 : 0);
  res.redirect('/admin/products');
});

// Edit product GET
router.get('/products/edit/:id', requireAdmin, (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (!product) return res.redirect('/admin/products');
  res.render('admin/edit-product', { title: 'Ürün Düzenle', product, error: null });
});

// Edit product POST
router.post('/products/edit/:id', requireAdmin, (req, res, next) => {
  upload.single('image')(req, res, (err) => {
    if (err) {
      const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
      return res.render('admin/edit-product', { title: 'Ürün Düzenle', product, error: err.message });
    }
    next();
  });
}, (req, res) => {
  const { name, category, price, description, whatsapp_message, is_active } = req.body;
  const id = req.params.id;
  const existing = db.prepare('SELECT * FROM products WHERE id = ?').get(id);
  if (!existing) return res.redirect('/admin/products');

  let image = existing.image;
  if (req.file) {
    if (existing.image) {
      const oldPath = path.join(__dirname, '../public', existing.image);
      if (fs.existsSync(oldPath)) fs.unlinkSync(oldPath);
    }
    image = '/uploads/' + req.file.filename;
  }

  db.prepare(`UPDATE products SET name=?, description=?, price=?, image=?, category=?, whatsapp_message=?, is_active=? WHERE id=?`)
    .run(name, description, parseFloat(price), image, category, whatsapp_message, is_active ? 1 : 0, id);
  res.redirect('/admin/products');
});

// Delete product
router.post('/products/delete/:id', requireAdmin, (req, res) => {
  const product = db.prepare('SELECT * FROM products WHERE id = ?').get(req.params.id);
  if (product && product.image) {
    const imgPath = path.join(__dirname, '../public', product.image);
    if (fs.existsSync(imgPath)) fs.unlinkSync(imgPath);
  }
  db.prepare('DELETE FROM products WHERE id = ?').run(req.params.id);
  res.redirect('/admin/products');
});

// Settings GET
router.get('/settings', requireAdmin, (req, res) => {
  const settings = {};
  db.prepare('SELECT key, value FROM site_settings').all().forEach(r => { settings[r.key] = r.value; });
  res.render('admin/settings', { title: 'Site Ayarları', settings, success: false });
});

// Settings POST
router.post('/settings', requireAdmin, (req, res) => {
  const keys = ['whatsapp_number', 'company_name', 'company_address', 'company_email', 'company_phone', 'hero_title', 'hero_subtitle'];
  const upsert = db.prepare('INSERT INTO site_settings (key, value) VALUES (?, ?) ON CONFLICT(key) DO UPDATE SET value=excluded.value');
  keys.forEach(k => { if (req.body[k] !== undefined) upsert.run(k, req.body[k]); });
  const settings = {};
  db.prepare('SELECT key, value FROM site_settings').all().forEach(r => { settings[r.key] = r.value; });
  res.render('admin/settings', { title: 'Site Ayarları', settings, success: true });
});

// Messages
router.get('/messages', requireAdmin, (req, res) => {
  const messages = db.prepare('SELECT * FROM contact_messages ORDER BY created_at DESC').all();
  res.render('admin/messages', { title: 'Mesajlar', messages });
});

module.exports = router;
