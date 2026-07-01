// server.js — Головний сервер застосунку
const express = require('express');
const session = require('express-session');
const multer = require('multer');
const bcrypt = require('bcryptjs');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');
const { db, stmts } = require('./database');

const app = express();
const PORT = 3000;

// ============================================
// Налаштування Multer (завантаження файлів)
// ============================================
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

const storage = multer.diskStorage({
    destination: (req, file, cb) => cb(null, uploadsDir),
    filename: (req, file, cb) => {
        const unique = Date.now() + '_' + Math.random().toString(36).slice(2);
        const ext = path.extname(file.originalname);
        cb(null, unique + ext);
    }
});
const upload = multer({ storage, limits: { fileSize: 50 * 1024 * 1024 } }); // 50MB ліміт

// ============================================
// Middleware
// ============================================
app.use(express.json());
app.use(express.static(path.join(__dirname, 'public')));
app.use(session({
    secret: process.env.SESSION_SECRET || 'filevault-local-dev-secret',
    resave: false,
    saveUninitialized: false,
    cookie: { maxAge: 24 * 60 * 60 * 1000 } // 24 години
}));

// Перевірка авторизації
function requireAuth(req, res, next) {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Необхідна авторизація' });
    }
    next();
}

// ============================================
// AUTH — Авторизація
// ============================================

// Реєстрація
app.post('/api/auth/register', (req, res) => {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
        return res.status(400).json({ error: 'Заповніть усі поля' });
    }
    if (password.length < 4) {
        return res.status(400).json({ error: 'Пароль має бути мінімум 4 символи' });
    }
    const existing = stmts.getUserByUsername.get(username);
    if (existing) {
        return res.status(400).json({ error: 'Користувач з таким іменем вже існує' });
    }
    try {
        const hash = bcrypt.hashSync(password, 10);
        const result = stmts.createUser.run(username, email, hash);
        req.session.userId = result.lastInsertRowid;
        res.json({ success: true, user: { id: result.lastInsertRowid, username, email } });
    } catch (err) {
        res.status(400).json({ error: 'Помилка реєстрації: ' + err.message });
    }
});

// Вхід
app.post('/api/auth/login', (req, res) => {
    const { username, password } = req.body;
    if (!username || !password) {
        return res.status(400).json({ error: 'Введіть логін та пароль' });
    }
    const user = stmts.getUserByUsername.get(username);
    if (!user || !bcrypt.compareSync(password, user.password_hash)) {
        return res.status(401).json({ error: 'Невірний логін або пароль' });
    }
    req.session.userId = user.id;
    res.json({ success: true, user: { id: user.id, username: user.username, email: user.email } });
});

// Вихід
app.post('/api/auth/logout', (req, res) => {
    req.session.destroy();
    res.json({ success: true });
});

// Поточний користувач
app.get('/api/auth/me', (req, res) => {
    if (!req.session.userId) {
        return res.status(401).json({ error: 'Не авторизовано' });
    }
    const user = stmts.getUserById.get(req.session.userId);
    if (!user) return res.status(401).json({ error: 'Користувача не знайдено' });
    res.json({ user });
});

// ============================================
// FILES — Керування файлами
// ============================================

// Список файлів користувача
app.get('/api/files', requireAuth, (req, res) => {
    const { sort, order, search } = req.query;
    let files = stmts.getFilesByOwner.all(req.session.userId);

    // Пошук за назвою
    if (search) {
        const q = search.toLowerCase();
        files = files.filter(f => f.original_name.toLowerCase().includes(q));
    }

    // Сортування
    if (sort) {
        files.sort((a, b) => {
            let valA, valB;
            switch (sort) {
                case 'name': valA = a.original_name.toLowerCase(); valB = b.original_name.toLowerCase(); break;
                case 'size': valA = a.size; valB = b.size; break;
                case 'date': valA = a.uploaded_at; valB = b.uploaded_at; break;
                case 'type': valA = a.mime_type; valB = b.mime_type; break;
                default: return 0;
            }
            if (valA < valB) return order === 'asc' ? -1 : 1;
            if (valA > valB) return order === 'asc' ? 1 : -1;
            return 0;
        });
    }

    res.json({ files });
});

// Завантаження файлу на сервер
app.post('/api/files/upload', requireAuth, upload.single('file'), (req, res) => {
    if (!req.file) {
        return res.status(400).json({ error: 'Файл не обрано' });
    }
    const { originalname, filename, size, mimetype } = req.file;
    // Декодуємо ім'я файлу з latin1 (multer) в utf8
    const decodedName = Buffer.from(originalname, 'latin1').toString('utf8');
    const result = stmts.createFile.run(req.session.userId, decodedName, filename, size, mimetype);
    const file = stmts.getFileById.get(result.lastInsertRowid);
    res.json({ success: true, file });
});

// Видалення файлу
app.delete('/api/files/:id', requireAuth, (req, res) => {
    const file = stmts.getFileById.get(req.params.id);
    if (!file) return res.status(404).json({ error: 'Файл не знайдено' });
    if (file.owner_id !== req.session.userId) {
        return res.status(403).json({ error: 'Немає прав на видалення' });
    }
    // Видаляємо фізичний файл
    const filePath = path.join(uploadsDir, file.stored_name);
    if (fs.existsSync(filePath)) fs.unlinkSync(filePath);
    stmts.deleteFile.run(file.id, req.session.userId);
    res.json({ success: true });
});

// Завантаження файлу з сервера
app.get('/api/files/:id/download', requireAuth, (req, res) => {
    const file = stmts.getFileById.get(req.params.id);
    if (!file) return res.status(404).json({ error: 'Файл не знайдено' });

    // Перевірка прав: власник або має спільний доступ з правом download
    const isOwner = file.owner_id === req.session.userId;
    const share = stmts.checkShare.get(file.id, req.session.userId);
    if (!isOwner && (!share || share.permission !== 'download')) {
        return res.status(403).json({ error: 'Немає прав на завантаження' });
    }

    const filePath = path.join(uploadsDir, file.stored_name);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Файл не знайдено на диску' });
    res.download(filePath, file.original_name);
});

// ============================================
// SHARING — Спільний доступ
// ============================================

// Список файлів, якими поділились зі мною
app.get('/api/files/shared', requireAuth, (req, res) => {
    const files = stmts.getFilesSharedWithUser.all(req.session.userId);
    res.json({ files });
});

// Список користувачів (для вибору при наданні доступу)
app.get('/api/users', requireAuth, (req, res) => {
    const users = stmts.getAllUsers.all().filter(u => u.id !== req.session.userId);
    res.json({ users });
});

// Надати доступ користувачу
app.post('/api/files/:id/share', requireAuth, (req, res) => {
    const { userId, permission } = req.body;
    const file = stmts.getFileById.get(req.params.id);
    if (!file) return res.status(404).json({ error: 'Файл не знайдено' });
    if (file.owner_id !== req.session.userId) {
        return res.status(403).json({ error: 'Тільки власник може ділитися файлом' });
    }
    if (userId === req.session.userId) {
        return res.status(400).json({ error: 'Не можна поділитися файлом із собою' });
    }
    // Перевіряємо чи вже є спільний доступ
    const existing = stmts.checkShare.get(file.id, userId);
    if (existing) {
        return res.status(400).json({ error: 'Доступ вже надано цьому користувачу' });
    }
    const perm = permission === 'download' ? 'download' : 'read';
    stmts.createShare.run(file.id, req.session.userId, userId, perm);
    const shares = stmts.getSharesByFile.all(file.id);
    res.json({ success: true, shares });
});

// Інформація про спільний доступ файлу
app.get('/api/files/:id/shares', requireAuth, (req, res) => {
    const file = stmts.getFileById.get(req.params.id);
    if (!file) return res.status(404).json({ error: 'Файл не знайдено' });
    if (file.owner_id !== req.session.userId) {
        return res.status(403).json({ error: 'Немає прав' });
    }
    const shares = stmts.getSharesByFile.all(file.id);
    const links = stmts.getShareLinksByFile.all(file.id);
    res.json({ shares, links });
});

// Скасувати доступ
app.delete('/api/files/:id/share/:shareId', requireAuth, (req, res) => {
    stmts.deleteShare.run(req.params.shareId, req.session.userId);
    res.json({ success: true });
});

// Створити посилання для спільного доступу
app.post('/api/files/:id/share-link', requireAuth, (req, res) => {
    const file = stmts.getFileById.get(req.params.id);
    if (!file) return res.status(404).json({ error: 'Файл не знайдено' });
    if (file.owner_id !== req.session.userId) {
        return res.status(403).json({ error: 'Тільки власник може створювати посилання' });
    }
    const permission = req.body.permission === 'download' ? 'download' : 'read';
    const token = uuidv4();
    stmts.createShareLink.run(file.id, token, permission);
    res.json({ success: true, link: `/shared/${token}`, token });
});

// Видалити посилання
app.delete('/api/share-link/:id', requireAuth, (req, res) => {
    stmts.deleteShareLink.run(req.params.id);
    res.json({ success: true });
});

// Доступ за посиланням (перегляд інформації)
app.get('/api/share/:token', (req, res) => {
    const data = stmts.getShareLink.get(req.params.token);
    if (!data) return res.status(404).json({ error: 'Посилання не знайдено або недійсне' });
    res.json({
        file: {
            original_name: data.original_name,
            size: data.size,
            mime_type: data.mime_type,
        },
        permission: data.permission,
        token: data.token
    });
});

// Завантаження за посиланням
app.get('/api/share/:token/download', (req, res) => {
    const data = stmts.getShareLink.get(req.params.token);
    if (!data) return res.status(404).json({ error: 'Посилання не знайдено' });
    if (data.permission !== 'download') {
        return res.status(403).json({ error: 'Це посилання лише для перегляду' });
    }
    const filePath = path.join(uploadsDir, data.stored_name);
    if (!fs.existsSync(filePath)) return res.status(404).json({ error: 'Файл не знайдено на диску' });
    res.download(filePath, data.original_name);
});

// Сторінка спільного доступу за посиланням (HTML)
app.get('/shared/:token', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

// ============================================
// Запуск сервера
// ============================================
app.listen(PORT, () => {
    console.log(`🚀 Сервер запущено: http://localhost:${PORT}`);
    console.log(`📁 Файли зберігаються в: ${uploadsDir}`);
    console.log('');
    console.log('Демо-акаунти:');
    console.log('  admin  / admin123');
    console.log('  user1  / user123');
    console.log('  user2  / user234');
});
