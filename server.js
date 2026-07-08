require('dotenv').config();
const express = require('express');
const multer = require('multer');
const fs = require('fs');
const path = require('path');
const crypto = require('crypto');

const app = express();
const PORT = process.env.PORT || 3000;
const ADMIN_PASSWORD = process.env.ADMIN_PASSWORD || 'alushaj2026';

const DATA_FILE = path.join(__dirname, 'data', 'gallery.json');
const UPLOADS_DIR = path.join(__dirname, 'public', 'uploads');

// Make sure the folders we need actually exist
fs.mkdirSync(UPLOADS_DIR, { recursive: true });
fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
if (!fs.existsSync(DATA_FILE)) fs.writeFileSync(DATA_FILE, '[]');

function readGallery() {
  try {
    return JSON.parse(fs.readFileSync(DATA_FILE, 'utf-8'));
  } catch (e) {
    return [];
  }
}

function writeGallery(items) {
  fs.writeFileSync(DATA_FILE, JSON.stringify(items, null, 2));
}

// --- Middleware ---
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));

// Simple password check for admin actions.
// The admin page sends the password in the "x-admin-password" header.
function requireAdmin(req, res, next) {
  const provided = req.header('x-admin-password');
  if (!provided || provided !== ADMIN_PASSWORD) {
    return res.status(401).json({ error: 'Fjalëkalimi është i pasaktë.' });
  }
  next();
}

// Where uploaded gallery photos get stored on disk
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOADS_DIR),
  filename: (req, file, cb) => {
    const ext = path.extname(file.originalname).toLowerCase() || '.jpg';
    const name = `${Date.now()}-${crypto.randomBytes(4).toString('hex')}${ext}`;
    cb(null, name);
  }
});
const upload = multer({
  storage,
  limits: { fileSize: 8 * 1024 * 1024 }, // 8MB per photo
  fileFilter: (req, file, cb) => {
    const ok = /image\/(jpeg|png|webp|gif)/.test(file.mimetype);
    cb(ok ? null : new Error('Only image files are allowed'), ok);
  }
});

// --- Public API ---

// List gallery photos (used by the website's Gallery section)
app.get('/api/gallery', (req, res) => {
  res.json(readGallery());
});

// Check a password without uploading anything (used by the admin login screen)
app.post('/api/admin/verify', (req, res) => {
  const { password } = req.body || {};
  if (password === ADMIN_PASSWORD) return res.json({ ok: true });
  res.status(401).json({ ok: false });
});

// --- Admin-only API ---

// Add a new gallery photo
app.post('/api/admin/gallery', requireAdmin, upload.single('photo'), (req, res) => {
  if (!req.file) return res.status(400).json({ error: 'Nuk u ngarkua asnjë foto.' });

  const items = readGallery();
  const entry = {
    id: crypto.randomUUID(),
    path: `uploads/${req.file.filename}`,
    caption: (req.body.caption || '').slice(0, 200),
    uploadedAt: new Date().toISOString()
  };
  items.unshift(entry);
  writeGallery(items);
  res.status(201).json(entry);
});

// Update a caption
app.patch('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  const items = readGallery();
  const item = items.find(i => i.id === req.params.id);
  if (!item) return res.status(404).json({ error: 'Not found' });
  item.caption = (req.body.caption || '').slice(0, 200);
  writeGallery(items);
  res.json(item);
});

// Delete a gallery photo
app.delete('/api/admin/gallery/:id', requireAdmin, (req, res) => {
  const items = readGallery();
  const idx = items.findIndex(i => i.id === req.params.id);
  if (idx === -1) return res.status(404).json({ error: 'Not found' });

  const [removed] = items.splice(idx, 1);
  writeGallery(items);

  // Only delete the actual file if it lives in /uploads (don't delete seed images from /images)
  if (removed.path && removed.path.startsWith('uploads/')) {
    const filePath = path.join(__dirname, 'public', removed.path);
    fs.unlink(filePath, () => {});
  }
  res.json({ ok: true });
});

app.listen(PORT, () => {
  console.log(`Alushaj Garden site running at http://localhost:${PORT}`);
  console.log(`Admin panel at http://localhost:${PORT}/admin.html`);
});
