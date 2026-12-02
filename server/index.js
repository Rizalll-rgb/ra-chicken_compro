import express from 'express';
import mysql from 'mysql2/promise';
import cors from 'cors';
import jwt from 'jsonwebtoken';
import dotenv from 'dotenv';
import path from 'path';
import { fileURLToPath } from 'url';
import multer from 'multer';
import fs from 'fs';

// Muat berkas .env
dotenv.config();

// Konfigurasi Folder Upload (Di dalam public/uploads agar bisa dilayani Vite)
const uploadDir = path.join(process.cwd(), '../public/uploads');
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
  console.log('Membuat folder upload:', uploadDir);
}

const app = express();
const PORT = process.env.PORT || 5000;
const JWT_SECRET = process.env.JWT_SECRET || 'your-jwt-secret-key';
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'your-admin-password';

// Middleware
app.use(cors({
  origin: [
    'http://localhost:5173', 
    'http://127.0.0.1:5173',
    'https://ra-chicken.com',
    'https://www.ra-chicken.com',
    'http://ra-chicken.com',
    'http://www.ra-chicken.com'
  ], // Izinkan domain lokal dan domain produksi ra-chicken.com
  methods: ['GET', 'POST', 'PUT', 'DELETE'],
  allowedHeaders: ['Content-Type', 'Authorization']
}));
app.use(express.json());

// Konfigurasi Penyimpanan Multer
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },
  filename: (req, file, cb) => {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    const sanitizedFilename = file.originalname.replace(/[^a-zA-Z0-9.]/g, '_');
    cb(null, uniqueSuffix + '-' + sanitizedFilename);
  }
});

const upload = multer({
  storage: storage,
  limits: { fileSize: 2 * 1024 * 1024 }, // Maksimal 2MB
  fileFilter: (req, file, cb) => {
    if (file.mimetype.startsWith('image/')) {
      cb(null, true);
    } else {
      cb(new Error('Hanya berkas gambar JPG/PNG/JPEG/WEBP yang diperbolehkan!'), false);
    }
  }
});

// Inisialisasi MySQL Connection Pool
const dbConfig = {
  host: process.env.DB_HOST || 'localhost',
  port: Number(process.env.DB_PORT) || 3306,
  user: process.env.DB_USER || 'root',
  password: process.env.DB_PASSWORD || '',
  database: process.env.DB_NAME || 'rachicken_db',
  waitForConnections: true,
  connectionLimit: 10,
  queueLimit: 0
};

let pool;
try {
  pool = mysql.createPool(dbConfig);
  console.log(`Menghubungkan ke MySQL pool di ${dbConfig.host}:${dbConfig.port}...`);
} catch (error) {
  console.error('Inisialisasi Pool MySQL Gagal:', error.message);
}

// Middleware untuk memverifikasi JWT Token Admin
const authenticateToken = (req, res, next) => {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) {
    return res.status(401).json({ message: 'Akses ditolak. Token tidak ditemukan.' });
  }

  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) {
      return res.status(403).json({ message: 'Token kedaluwarsa atau tidak valid.' });
    }
    req.user = user;
    next();
  });
};

// ----------------------------------------------------
// ROOT ENDPOINT: TES KONEKSI (UMUM)
// ----------------------------------------------------
app.get('/', (req, res) => {
  res.send('Server API RA Chicken Berhasil Berjalan. Silakan akses katalog di /api/products');
});

// ----------------------------------------------------
// ENDPOINT 1: AMBIL SEMUA PRODUK (UMUM)
// ----------------------------------------------------
app.get('/api/products', async (req, res) => {
  try {
    const [rows] = await pool.query('SELECT * FROM products ORDER BY name ASC');
    res.json(rows);
  } catch (error) {
    console.error('Database Error (GET /api/products):', error.message);
    res.status(500).json({ message: 'Gagal mengambil data dari database MySQL.', error: error.message });
  }
});

// ----------------------------------------------------
// ENDPOINT 2: LOGIN ADMIN (UMUM)
// ----------------------------------------------------
app.post('/api/admin/login', (req, res) => {
  const { password } = req.body;

  if (!password) {
    return res.status(400).json({ message: 'Sandi wajib diisi.' });
  }

  if (password === ADMIN_PASSWORD) {
    // Generate JWT token (berlaku 24 jam)
    const token = jwt.sign({ role: 'admin' }, JWT_SECRET, { expiresIn: '24h' });
    return res.json({ token });
  } else {
    return res.status(401).json({ message: 'Sandi administrator salah.' });
  }
});

// ----------------------------------------------------
// ENDPOINT UPLOAD GAMBAR: UNTUK ADMIN (DENGAN AUTH)
// ----------------------------------------------------
app.post('/api/upload', authenticateToken, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'Berkas tidak terunggah.' });
  }
  
  // URL relatif yang bisa diakses langsung via frontend (karena folder public dipetakan)
  const imageUrl = `/uploads/${req.file.filename}`;
  res.status(201).json({ message: 'Gambar berhasil diunggah.', imageUrl });
});

// Error handler khusus untuk limitasi berkas/Multer
app.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({ message: 'Ukuran file gambar terlalu besar. Maksimal 2MB.' });
    }
    return res.status(400).json({ message: 'Terjadi kesalahan unggah berkas.', error: err.message });
  } else if (err) {
    return res.status(400).json({ message: err.message });
  }
  next();
});

// ----------------------------------------------------
// ENDPOINT 3: TAMBAH PRODUK BARU (ADMIN ONLY)
// ----------------------------------------------------
app.post('/api/products', authenticateToken, async (req, res) => {
  const { name, category, price, unit, wholesale_price, description, image_url } = req.body;

  if (!name || !category || !price || !unit) {
    return res.status(400).json({ message: 'Kolom Nama, Kategori, Harga, dan Satuan wajib diisi.' });
  }

  try {
    const [result] = await pool.query(
      'INSERT INTO products (name, category, price, unit, wholesale_price, description, image_url) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [name, category, Number(price), unit, wholesale_price || null, description || null, image_url || null]
    );
    res.status(201).json({ message: 'Produk berhasil ditambahkan.', id: result.insertId });
  } catch (error) {
    console.error('Database Error (POST /api/products):', error.message);
    res.status(500).json({ message: 'Gagal menyimpan produk baru ke MySQL.', error: error.message });
  }
});

// ----------------------------------------------------
// ENDPOINT 4: EDIT PRODUK (ADMIN ONLY)
// ----------------------------------------------------
app.put('/api/products/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;
  const { name, category, price, unit, wholesale_price, stock_status, description, image_url } = req.body;

  if (!name || !category || !price || !unit) {
    return res.status(400).json({ message: 'Kolom Nama, Kategori, Harga, dan Satuan wajib diisi.' });
  }

  try {
    const [result] = await pool.query(
      'UPDATE products SET name = ?, category = ?, price = ?, unit = ?, wholesale_price = ?, stock_status = ?, description = ?, image_url = ? WHERE id = ?',
      [name, category, Number(price), unit, wholesale_price || null, stock_status || 'tersedia', description || null, image_url || null, id]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    }

    res.json({ message: 'Produk berhasil diperbarui.' });
  } catch (error) {
    console.error(`Database Error (PUT /api/products/${id}):`, error.message);
    res.status(500).json({ message: 'Gagal mengupdate produk di MySQL.', error: error.message });
  }
});

// ----------------------------------------------------
// ENDPOINT 5: HAPUS PRODUK (ADMIN ONLY)
// ----------------------------------------------------
app.delete('/api/products/:id', authenticateToken, async (req, res) => {
  const { id } = req.params;

  try {
    const [result] = await pool.query('DELETE FROM products WHERE id = ?', [id]);

    if (result.affectedRows === 0) {
      return res.status(404).json({ message: 'Produk tidak ditemukan.' });
    }

    res.json({ message: 'Produk berhasil dihapus.' });
  } catch (error) {
    console.error(`Database Error (DELETE /api/products/${id}):`, error.message);
    res.status(500).json({ message: 'Gagal menghapus produk dari MySQL.', error: error.message });
  }
});

// Jalankan Server
app.listen(PORT, () => {
  console.log(`Server Express RA Chicken berjalan di http://localhost:${PORT}`);
});
