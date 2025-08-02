

const express = require('express');
const cors = require('cors');

const app = express();


const path = require('path');

// ليخدم الملفات الستاتيكية من public/
app.use(express.static(path.join(__dirname, 'public')));

// لإرسال index.html عند زيارة '/'
app.get('/', (req, res) => {
  res.sendFile(path.join(__dirname, 'public', 'index.html'));
});
app.use(cors());
app.use(express.json());

let cars = [];
let nextId = 1;

/**
 * POST /api/login ➜ تسجيل دخول تجريبي بـ "admin" + "1234"
 */
app.post('/api/login', (req, res) => {
  const { username, password } = req.body;
  if (username === 'admin' && password === '1234') {
    return res.json({ token: 'dummy-token' });
  }
  return res.status(401).json({ error: 'Unauthorized' });
});

/**
 * GET /api/cars?q=… ➜ عرض كل السيارات أو البحث بالـ model أو brand
 * - إزالة السطر `res.json({ name:… })`
 * - دعم خاصية البحث عبر query param `q`
 * 
 * بارميتر `q` تقارن النص الأسفل Case-insensitive باستخدام Array.filter 
 * حسب أمثلة GFG حول البحث باستخدام Query Parameters :contentReference[oaicite:0]{index=0}
 */
app.get('/api/cars', (req, res) => {
  const q = req.query.q?.trim().toLowerCase();
  const result = q
    ? cars.filter(c =>
        (c.brand || '').toLowerCase().includes(q) ||
        (c.model || '').toLowerCase().includes(q)
      )
    : cars;
  return res.json(result);
});

/**
 * POST /api/cars ➜ إضافة سيارة جديدة
 */
app.post('/api/cars', (req, res) => {
  const { model, brand, status } = req.body;
  if (!model || !brand || !status) {
    return res.status(400).json({ error: 'Missing fields' });
  }
  const car = { id: nextId++, model, brand, status };
  cars.push(car);
  return res.status(201).json(car);
});

/**
 * PUT /api/cars/:id ➜ تعديل كامل لبيانات السيارة
 * - تطبق مبدأ PUT لتحديث كامل (الصيغة المقبولة حاليًا)
 * - استخدام return للمخرجات المبكرة كما هو موصى به لـ Express :contentReference[oaicite:1]{index=1}
 */
app.put('/api/cars/:id', (req, res) => {
  const carId = Number(req.params.id);
  const car = cars.find(c => c.id === carId);
  if (!car) return res.status(404).json({ error: 'Car not found' });

  const { model, brand, status } = req.body;
  car.model = model ?? car.model;
  car.brand = brand ?? car.brand;
  if (status != null) car.status = status;
  return res.json(car);
});

/**
 * PATCH /api/cars/:id/status ➜ تغيير الحالة فقط (toggling)
 * - استخدام PATCH لتحديث جزئي Attribute واحد (status فقط) وهو الأفضل حسب REST design :contentReference[oaicite:2]{index=2}
 */
app.patch('/api/cars/:id/status', (req, res) => {
  const carId = Number(req.params.id);
  const car = cars.find(c => c.id === carId);
  if (!car) return res.status(404).json({ error: 'Car not found' });

  car.status = (car.status === 'available') ? 'rented' : 'available';
  return res.json(car);
});

/**
 * DELETE /api/cars/:id ➜ حذف سيارة
 */
app.delete('/api/cars/:id', (req, res) => {
  const carId = Number(req.params.id);
  const initialLength = cars.length;
  cars = cars.filter(c => c.id !== carId);
  if (cars.length === initialLength) return res.status(404).json({ error: 'Not found' });
  return res.status(204).end();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`Server listening on port ${PORT}`));

module.exports = app;
