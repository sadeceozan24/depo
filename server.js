const express = require('express');
const session = require('express-session');
const path = require('path');

const app = express();

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'views'));

app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

app.use(session({
  secret: 'aquapure-secret-2024',
  resave: false,
  saveUninitialized: false,
  cookie: { maxAge: 24 * 60 * 60 * 1000 }
}));

app.use('/', require('./routes/index'));
app.use('/urunler', require('./routes/products'));
app.use('/hizmetler', require('./routes/services'));
app.use('/hakkimizda', require('./routes/about'));
app.use('/iletisim', require('./routes/contact'));
app.use('/admin', require('./routes/admin'));

app.use((req, res) => {
  res.status(404).send('<h1>404 - Sayfa Bulunamadı</h1><a href="/">Ana Sayfaya Dön</a>');
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`AquaPure sitesi http://localhost:${PORT} adresinde çalışıyor`);
  console.log(`Admin paneli: http://localhost:${PORT}/admin/login`);
});
