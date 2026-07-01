// database.js — Модуль бази даних (SQLite)
const Database = require('better-sqlite3');
const bcrypt = require('bcryptjs');
const path = require('path');
const fs = require('fs');

const DB_PATH = path.join(__dirname, 'data', 'filemanager.db');

// Створюємо папку для БД якщо не існує
if (!fs.existsSync(path.dirname(DB_PATH))) {
    fs.mkdirSync(path.dirname(DB_PATH), { recursive: true });
}

const db = new Database(DB_PATH);

// Увімкнення WAL режиму для кращої продуктивності
db.pragma('journal_mode = WAL');
db.pragma('foreign_keys = ON');

// ============================================
// Створення таблиць
// ============================================
db.exec(`
    -- Таблиця користувачів
    CREATE TABLE IF NOT EXISTS users (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        username TEXT UNIQUE NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password_hash TEXT NOT NULL,
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP
    );

    -- Таблиця файлів
    CREATE TABLE IF NOT EXISTS files (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        owner_id INTEGER NOT NULL,
        original_name TEXT NOT NULL,
        stored_name TEXT NOT NULL,
        size INTEGER NOT NULL,
        mime_type TEXT DEFAULT 'application/octet-stream',
        uploaded_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (owner_id) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Таблиця спільного доступу (між користувачами)
    CREATE TABLE IF NOT EXISTS shares (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        file_id INTEGER NOT NULL,
        shared_by INTEGER NOT NULL,
        shared_with INTEGER NOT NULL,
        permission TEXT NOT NULL DEFAULT 'read',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE CASCADE,
        FOREIGN KEY (shared_by) REFERENCES users(id) ON DELETE CASCADE,
        FOREIGN KEY (shared_with) REFERENCES users(id) ON DELETE CASCADE
    );

    -- Таблиця посилань для спільного доступу
    CREATE TABLE IF NOT EXISTS share_links (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        file_id INTEGER NOT NULL,
        token TEXT UNIQUE NOT NULL,
        permission TEXT NOT NULL DEFAULT 'read',
        created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (file_id) REFERENCES files(id) ON DELETE CASCADE
    );
`);

// ============================================
// Підготовлені запити
// ============================================

// Користувачі
const stmts = {
    createUser: db.prepare(
        'INSERT INTO users (username, email, password_hash) VALUES (?, ?, ?)'
    ),
    getUserByUsername: db.prepare(
        'SELECT * FROM users WHERE username = ?'
    ),
    getUserById: db.prepare(
        'SELECT id, username, email, created_at FROM users WHERE id = ?'
    ),
    getAllUsers: db.prepare(
        'SELECT id, username, email FROM users'
    ),

    // Файли
    createFile: db.prepare(
        'INSERT INTO files (owner_id, original_name, stored_name, size, mime_type) VALUES (?, ?, ?, ?, ?)'
    ),
    getFileById: db.prepare(
        'SELECT files.*, users.username AS owner_name FROM files JOIN users ON files.owner_id = users.id WHERE files.id = ?'
    ),
    getFilesByOwner: db.prepare(
        'SELECT * FROM files WHERE owner_id = ? ORDER BY uploaded_at DESC'
    ),
    deleteFile: db.prepare(
        'DELETE FROM files WHERE id = ? AND owner_id = ?'
    ),

    // Спільний доступ
    createShare: db.prepare(
        'INSERT INTO shares (file_id, shared_by, shared_with, permission) VALUES (?, ?, ?, ?)'
    ),
    getSharesByFile: db.prepare(
        `SELECT shares.*, users.username AS shared_with_name
         FROM shares JOIN users ON shares.shared_with = users.id
         WHERE shares.file_id = ?`
    ),
    getFilesSharedWithUser: db.prepare(
        `SELECT files.*, users.username AS owner_name, shares.permission, shares.id AS share_id
         FROM shares
         JOIN files ON shares.file_id = files.id
         JOIN users ON files.owner_id = users.id
         WHERE shares.shared_with = ?
         ORDER BY shares.created_at DESC`
    ),
    deleteShare: db.prepare(
        'DELETE FROM shares WHERE id = ? AND shared_by = ?'
    ),
    checkShare: db.prepare(
        'SELECT * FROM shares WHERE file_id = ? AND shared_with = ?'
    ),

    // Посилання
    createShareLink: db.prepare(
        'INSERT INTO share_links (file_id, token, permission) VALUES (?, ?, ?)'
    ),
    getShareLink: db.prepare(
        'SELECT share_links.*, files.original_name, files.stored_name, files.size, files.mime_type FROM share_links JOIN files ON share_links.file_id = files.id WHERE share_links.token = ?'
    ),
    getShareLinksByFile: db.prepare(
        'SELECT * FROM share_links WHERE file_id = ?'
    ),
    deleteShareLink: db.prepare(
        'DELETE FROM share_links WHERE id = ?'
    ),
};

// ============================================
// Заповнення демо-даними
// ============================================
function seedDemoData() {
    const userCount = db.prepare('SELECT COUNT(*) AS cnt FROM users').get().cnt;
    if (userCount > 0) return; // Дані вже існують

    console.log('📦 Заповнення бази демо-даними...');

    const hash1 = bcrypt.hashSync('admin123', 10);
    const hash2 = bcrypt.hashSync('user123', 10);
    const hash3 = bcrypt.hashSync('user234', 10);

    stmts.createUser.run('admin', 'admin@example.com', hash1);
    stmts.createUser.run('user1', 'user1@example.com', hash2);
    stmts.createUser.run('user2', 'user2@example.com', hash3);

    // Демо-файли
    const uploadsDir = path.join(__dirname, 'uploads');
    if (!fs.existsSync(uploadsDir)) {
        fs.mkdirSync(uploadsDir, { recursive: true });
    }

    const demoFiles = [
        { owner: 1, name: 'Звіт_проекту.txt', content: 'Це демонстраційний звіт проекту.\nАвтор: admin\nДата: 2026-02-27' },
        { owner: 1, name: 'Нотатки.txt', content: 'Нотатки зі зустрічі:\n1. Обговорення плану\n2. Розподіл завдань' },
        { owner: 2, name: 'Домашнє_завдання.txt', content: 'Домашнє завдання з програмування.\nЗавдання 1: Створити масив...' },
        { owner: 3, name: 'Рецепти.txt', content: 'Рецепт борщу:\n1. Буряк\n2. Картопля\n3. Капуста' },
    ];

    for (const demo of demoFiles) {
        const storedName = `demo_${Date.now()}_${Math.random().toString(36).slice(2)}.txt`;
        const filePath = path.join(uploadsDir, storedName);
        fs.writeFileSync(filePath, demo.content, 'utf-8');
        const size = Buffer.byteLength(demo.content, 'utf-8');
        stmts.createFile.run(demo.owner, demo.name, storedName, size, 'text/plain');
    }

    // Демо спільний доступ: admin ділиться першим файлом з user1
    stmts.createShare.run(1, 1, 2, 'read');

    console.log('✅ Демо-дані створено: 3 користувачі, 4 файли, 1 спільний доступ');
}

seedDemoData();

module.exports = { db, stmts };
