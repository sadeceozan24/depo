const Database = require('better-sqlite3');
const path = require('path');

const db = new Database(path.join(__dirname, 'site.db'));

db.exec(`
  CREATE TABLE IF NOT EXISTS products (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    description TEXT,
    price REAL NOT NULL,
    image TEXT,
    category TEXT,
    whatsapp_message TEXT,
    is_active INTEGER DEFAULT 1,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS services (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    title TEXT NOT NULL,
    description TEXT,
    icon TEXT,
    order_index INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS contact_messages (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT,
    email TEXT,
    phone TEXT,
    message TEXT,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );

  CREATE TABLE IF NOT EXISTS site_settings (
    key TEXT PRIMARY KEY,
    value TEXT
  );
`);

// Seed site_settings
const insertSetting = db.prepare(`INSERT OR IGNORE INTO site_settings (key, value) VALUES (?, ?)`);
const settings = [
  ['whatsapp_number', '905321234567'],
  ['company_name', 'AquaPure Su Arıtma'],
  ['company_address', 'Atatürk Cad. No:42, Şişli, İstanbul'],
  ['company_email', 'info@aquapure.com.tr'],
  ['company_phone', '0212 555 66 77'],
  ['hero_title', 'Temiz Su, Sağlıklı Yaşam'],
  ['hero_subtitle', 'Ev ve işyeriniz için en kaliteli su arıtma çözümleri. Sertifikalı ürünler, profesyonel montaj, 7/24 teknik destek.'],
];
settings.forEach(([k, v]) => insertSetting.run(k, v));

// Seed products
const productCount = db.prepare('SELECT COUNT(*) as c FROM products').get().c;
if (productCount === 0) {
  const ins = db.prepare(`INSERT INTO products (name, description, price, category, whatsapp_message, is_active) VALUES (?, ?, ?, ?, ?, 1)`);
  ins.run('AquaPure Pro 7 Aşamalı', '7 aşamalı ileri filtrasyon teknolojisiyle suyunuzu en saf hale getirir. RO membran + UV sterilizasyon dahil.', 3499, 'Ev Tipi', 'Merhaba, AquaPure Pro 7 Aşamalı ürünü hakkında bilgi almak istiyorum.');
  ins.run('EcoFilter Kompakt', 'Küçük mutfaklara özel kompakt tasarım. 5 aşamalı filtrasyon, kolay montaj, düşük enerji tüketimi.', 1899, 'Ev Tipi', 'Merhaba, EcoFilter Kompakt ürünü hakkında bilgi almak istiyorum.');
  ins.run('IndustroPure 500L', 'Endüstriyel kullanım için günlük 500 litre kapasiteli profesyonel arıtma sistemi.', 12500, 'Endüstriyel', 'Merhaba, IndustroPure 500L ürünü hakkında bilgi almak istiyorum.');
  ins.run('Sediment Filtre Seti', '3\'lü sediment filtre seti. 5 mikron - 1 mikron - Karbon blok kombinasyonu. 6 aylık kullanım.', 299, 'Arıtma Filtresi', 'Merhaba, Sediment Filtre Seti hakkında bilgi almak istiyorum.');
}

// Seed services
const serviceCount = db.prepare('SELECT COUNT(*) as c FROM services').get().c;
if (serviceCount === 0) {
  const ins = db.prepare(`INSERT INTO services (title, description, icon, order_index) VALUES (?, ?, ?, ?)`);
  ins.run('Ücretsiz Keşif & Montaj', 'Uzman ekibimiz evinize gelir, su analizini yapar ve sistemi kurar. Montaj tamamen ücretsizdir.', '🔧', 1);
  ins.run('Periyodik Bakım', 'Yılda 1 kez ücretsiz filtre kontrolü ve sistem bakımı yapıyoruz. Cihazınız her zaman verimli çalışır.', '⚙️', 2);
  ins.run('7/24 Teknik Destek', 'Herhangi bir sorunuzda WhatsApp veya telefon üzerinden anında teknik destek alabilirsiniz.', '📞', 3);
  ins.run('Filtre Değişimi', 'Zamanı gelen filtreleri kapınıza kadar getirip değiştiriyoruz. Randevu sistemiyle kolay planlama.', '🔄', 4);
  ins.run('Su Analizi', 'Ücretsiz su kalite analizi ile hangi sisteme ihtiyacınız olduğunu bilimsel olarak belirliyoruz.', '🧪', 5);
}

module.exports = db;
