// app.js — Клієнтська логіка застосунку
(function () {
    'use strict';

    // ============================================
    // Стан додатку
    // ============================================
    let currentUser = null;
    let currentTab = 'my-files';
    let sortField = 'date';
    let sortOrder = 'desc';
    let searchQuery = '';
    let currentShareFileId = null;

    // ============================================
    // DOM елементи
    // ============================================
    const $ = (sel) => document.querySelector(sel);
    const $$ = (sel) => document.querySelectorAll(sel);

    const authScreen = $('#auth-screen');
    const appScreen = $('#app-screen');
    const sharedLinkScreen = $('#shared-link-screen');
    const loginForm = $('#login-form');
    const registerForm = $('#register-form');
    const fileList = $('#file-list');
    const emptyState = $('#empty-state');
    const searchInput = $('#search-input');
    const sortSelect = $('#sort-select');
    const shareModal = $('#share-modal');
    const toastContainer = $('#toast-container');

    // ============================================
    // Утиліти
    // ============================================

    // Форматування розміру файлу
    function formatSize(bytes) {
        if (bytes === 0) return '0 Б';
        const units = ['Б', 'КБ', 'МБ', 'ГБ'];
        const i = Math.floor(Math.log(bytes) / Math.log(1024));
        return (bytes / Math.pow(1024, i)).toFixed(i > 0 ? 1 : 0) + ' ' + units[i];
    }

    // Форматування дати
    function formatDate(dateStr) {
        const d = new Date(dateStr);
        const pad = (n) => String(n).padStart(2, '0');
        return `${pad(d.getDate())}.${pad(d.getMonth() + 1)}.${d.getFullYear()} ${pad(d.getHours())}:${pad(d.getMinutes())}`;
    }

    // Іконка за типом файлу
    function getFileIcon(mimeType, fileName) {
        const ext = fileName.split('.').pop().toLowerCase();
        if (mimeType.startsWith('image/')) return { icon: '🖼️', cls: 'type-image' };
        if (mimeType.startsWith('video/')) return { icon: '🎬', cls: 'type-video' };
        if (mimeType.startsWith('audio/')) return { icon: '🎵', cls: 'type-audio' };
        if (['zip', 'rar', '7z', 'tar', 'gz'].includes(ext)) return { icon: '📦', cls: 'type-archive' };
        if (['js', 'py', 'html', 'css', 'json', 'xml', 'java', 'c', 'cpp'].includes(ext)) return { icon: '💻', cls: 'type-code' };
        if (['pdf', 'doc', 'docx', 'xls', 'xlsx', 'ppt', 'pptx', 'txt', 'rtf'].includes(ext)) return { icon: '📄', cls: 'type-document' };
        return { icon: '📁', cls: 'type-other' };
    }

    // Короткий тип файлу
    function shortMimeType(mime) {
        if (!mime) return '—';
        const map = {
            'text/plain': 'Текст',
            'application/pdf': 'PDF',
            'image/jpeg': 'JPEG',
            'image/png': 'PNG',
            'image/gif': 'GIF',
            'application/zip': 'ZIP',
            'application/json': 'JSON',
            'text/html': 'HTML',
            'text/css': 'CSS',
            'application/javascript': 'JS',
        };
        return map[mime] || mime.split('/').pop().toUpperCase();
    }

    // API запит
    async function api(url, options = {}) {
        try {
            const res = await fetch(url, {
                headers: { 'Content-Type': 'application/json', ...options.headers },
                ...options,
            });
            const data = await res.json();
            if (!res.ok) throw new Error(data.error || 'Помилка сервера');
            return data;
        } catch (err) {
            showToast(err.message, 'error');
            throw err;
        }
    }

    // Toast повідомлення
    function showToast(message, type = 'info') {
        const toast = document.createElement('div');
        toast.className = `toast ${type}`;
        toast.textContent = message;
        toastContainer.appendChild(toast);
        setTimeout(() => {
            toast.style.opacity = '0';
            toast.style.transform = 'translateX(40px)';
            toast.style.transition = '0.3s ease';
            setTimeout(() => toast.remove(), 300);
        }, 3000);
    }

    // ============================================
    // Перевірка спільного посилання
    // ============================================
    function checkSharedLink() {
        const path = window.location.pathname;
        const match = path.match(/^\/shared\/(.+)$/);
        if (match) {
            showSharedLinkPage(match[1]);
            return true;
        }
        return false;
    }

    async function showSharedLinkPage(token) {
        authScreen.classList.remove('active');
        appScreen.classList.remove('active');
        sharedLinkScreen.classList.add('active');

        try {
            const data = await api(`/api/share/${token}`);
            const file = data.file;
            const iconInfo = getFileIcon(file.mime_type, file.original_name);

            $('#shared-file-name').textContent = file.original_name;
            $('#shared-file-meta').textContent = `${formatSize(file.size)} • ${shortMimeType(file.mime_type)}`;
            $('#shared-file-card .shared-file-icon').textContent = iconInfo.icon;

            const actionsDiv = $('#shared-file-actions');
            actionsDiv.innerHTML = '';

            if (data.permission === 'download') {
                const btn = document.createElement('button');
                btn.className = 'btn btn-primary';
                btn.textContent = '⬇️ Завантажити файл';
                btn.onclick = () => { window.location.href = `/api/share/${token}/download`; };
                actionsDiv.appendChild(btn);
            } else {
                const info = document.createElement('p');
                info.style.cssText = 'color: var(--text-secondary); font-size: 0.85rem;';
                info.textContent = 'Цей файл доступний тільки для перегляду';
                actionsDiv.appendChild(info);
            }
        } catch (err) {
            $('#shared-file-name').textContent = 'Посилання недійсне';
            $('#shared-file-meta').textContent = 'Файл не знайдено або посилання застаріло';
            $('#shared-file-actions').innerHTML = '';
        }
    }

    // ============================================
    // Авторизація
    // ============================================
    async function checkAuth() {
        try {
            const data = await api('/api/auth/me');
            currentUser = data.user;
            showApp();
        } catch {
            showAuth();
        }
    }

    function showAuth() {
        authScreen.classList.add('active');
        appScreen.classList.remove('active');
    }

    function showApp() {
        authScreen.classList.remove('active');
        appScreen.classList.add('active');
        $('#user-name').textContent = currentUser.username;
        $('#user-avatar').textContent = currentUser.username[0].toUpperCase();
        loadFiles();
    }

    // Вхід
    loginForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = $('#login-username').value.trim();
        const password = $('#login-password').value;
        try {
            const data = await api('/api/auth/login', {
                method: 'POST',
                body: JSON.stringify({ username, password }),
            });
            currentUser = data.user;
            showToast(`Вітаємо, ${currentUser.username}!`, 'success');
            showApp();
        } catch { /* помилка вже показана в toast */ }
    });

    // Реєстрація
    registerForm.addEventListener('submit', async (e) => {
        e.preventDefault();
        const username = $('#reg-username').value.trim();
        const email = $('#reg-email').value.trim();
        const password = $('#reg-password').value;
        try {
            const data = await api('/api/auth/register', {
                method: 'POST',
                body: JSON.stringify({ username, email, password }),
            });
            currentUser = data.user;
            showToast('Реєстрація успішна!', 'success');
            showApp();
        } catch { /* помилка вже показана */ }
    });

    // Перемикання форм
    $('#show-register').addEventListener('click', (e) => {
        e.preventDefault();
        loginForm.classList.remove('active');
        registerForm.classList.add('active');
    });
    $('#show-login').addEventListener('click', (e) => {
        e.preventDefault();
        registerForm.classList.remove('active');
        loginForm.classList.add('active');
    });

    // Демо-акаунти
    $$('.demo-chip').forEach(chip => {
        chip.addEventListener('click', () => {
            $('#login-username').value = chip.dataset.user;
            $('#login-password').value = chip.dataset.pass;
        });
    });

    // Вихід
    $('#logout-btn').addEventListener('click', async () => {
        await api('/api/auth/logout', { method: 'POST' });
        currentUser = null;
        showToast('Ви вийшли з системи', 'info');
        showAuth();
    });

    // ============================================
    // Файли
    // ============================================
    async function loadFiles() {
        if (currentTab === 'my-files') {
            await loadMyFiles();
        } else {
            await loadSharedFiles();
        }
    }

    async function loadMyFiles() {
        try {
            const params = new URLSearchParams({
                sort: sortField,
                order: sortOrder,
            });
            if (searchQuery) params.set('search', searchQuery);
            const data = await api(`/api/files?${params}`);
            renderFiles(data.files, true);
        } catch { /* помилка в toast */ }
    }

    async function loadSharedFiles() {
        try {
            const data = await api('/api/files/shared');
            let files = data.files;

            // Клієнтська фільтрація пошуку
            if (searchQuery) {
                const q = searchQuery.toLowerCase();
                files = files.filter(f => f.original_name.toLowerCase().includes(q));
            }

            renderFiles(files, false);
        } catch { /* помилка в toast */ }
    }

    function renderFiles(files, isOwner) {
        fileList.innerHTML = '';
        if (files.length === 0) {
            emptyState.classList.remove('hidden');
            return;
        }
        emptyState.classList.add('hidden');

        files.forEach((file, index) => {
            const iconInfo = getFileIcon(file.mime_type, file.original_name);
            const item = document.createElement('div');
            item.className = 'file-item';
            item.style.animationDelay = `${index * 0.03}s`;

            let actionsHTML = '';
            if (isOwner) {
                actionsHTML = `
                    <button class="file-action-btn" title="Завантажити" onclick="window.__download(${file.id})">
                        <svg viewBox="0 0 24 24" fill="none" width="16" height="16"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="7,10 12,15 17,10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                    </button>
                    <button class="file-action-btn" title="Спільний доступ" onclick="window.__share(${file.id}, '${file.original_name.replace(/'/g, "\\'")}')">
                        <svg viewBox="0 0 24 24" fill="none" width="16" height="16"><circle cx="18" cy="5" r="3" stroke="currentColor" stroke-width="2"/><circle cx="6" cy="12" r="3" stroke="currentColor" stroke-width="2"/><circle cx="18" cy="19" r="3" stroke="currentColor" stroke-width="2"/><line x1="8.59" y1="13.51" x2="15.42" y2="17.49" stroke="currentColor" stroke-width="2"/><line x1="15.41" y1="6.51" x2="8.59" y2="10.49" stroke="currentColor" stroke-width="2"/></svg>
                    </button>
                    <button class="file-action-btn danger" title="Видалити" onclick="window.__delete(${file.id})">
                        <svg viewBox="0 0 24 24" fill="none" width="16" height="16"><polyline points="3,6 5,6 21,6" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><path d="M19 6v14a2 2 0 01-2 2H7a2 2 0 01-2-2V6m3 0V4a2 2 0 012-2h4a2 2 0 012 2v2" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>
                    </button>
                `;
            } else {
                // Файли спільні зі мною
                const permBadge = file.permission === 'download'
                    ? '<span class="permission-badge download">Завантаження</span>'
                    : '<span class="permission-badge read">Перегляд</span>';

                actionsHTML = permBadge;
                if (file.permission === 'download') {
                    actionsHTML += `
                        <button class="file-action-btn" title="Завантажити" onclick="window.__download(${file.id})">
                            <svg viewBox="0 0 24 24" fill="none" width="16" height="16"><path d="M21 15v4a2 2 0 01-2 2H5a2 2 0 01-2-2v-4" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><polyline points="7,10 12,15 17,10" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/><line x1="12" y1="15" x2="12" y2="3" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg>
                        </button>
                    `;
                }
            }

            const ownerLabel = !isOwner && file.owner_name ? `<span class="file-owner">від ${file.owner_name}</span>` : '';

            item.innerHTML = `
                <div class="file-name-cell">
                    <div class="file-icon ${iconInfo.cls}">${iconInfo.icon}</div>
                    <div>
                        <div class="file-name" title="${file.original_name}">${file.original_name}</div>
                        ${ownerLabel}
                    </div>
                </div>
                <span class="file-size">${formatSize(file.size)}</span>
                <span class="file-type">${shortMimeType(file.mime_type)}</span>
                <span class="file-date">${formatDate(file.uploaded_at)}</span>
                <div class="file-actions">${actionsHTML}</div>
            `;
            fileList.appendChild(item);
        });
    }

    // ============================================
    // Глобальні функції для подій в HTML
    // ============================================

    // Завантаження файлу з сервера
    window.__download = (fileId) => {
        window.location.href = `/api/files/${fileId}/download`;
    };

    // Видалення файлу
    window.__delete = async (fileId) => {
        if (!confirm('Ви впевнені, що хочете видалити цей файл?')) return;
        try {
            await api(`/api/files/${fileId}`, { method: 'DELETE' });
            showToast('Файл видалено', 'success');
            loadFiles();
        } catch { /* помилка в toast */ }
    };

    // Спільний доступ
    window.__share = (fileId, fileName) => {
        currentShareFileId = fileId;
        $('#share-file-name').textContent = fileName;
        shareModal.classList.remove('hidden');
        loadShareInfo(fileId);
        loadUsers();
    };

    // ============================================
    // Завантаження файлу на сервер
    // ============================================
    $('#upload-btn').addEventListener('click', () => {
        $('#file-input').click();
    });

    $('#file-input').addEventListener('change', async (e) => {
        const files = e.target.files;
        if (!files.length) return;

        // Показуємо прогрес
        const overlay = document.createElement('div');
        overlay.className = 'upload-overlay';
        overlay.innerHTML = `
            <div class="upload-progress">
                <div class="upload-spinner"></div>
                <p>Завантаження файлів...</p>
            </div>
        `;
        document.body.appendChild(overlay);

        for (const file of files) {
            const formData = new FormData();
            formData.append('file', file);
            try {
                await fetch('/api/files/upload', { method: 'POST', body: formData });
            } catch (err) {
                showToast(`Помилка завантаження ${file.name}`, 'error');
            }
        }

        overlay.remove();
        e.target.value = '';
        showToast('Файли завантажено!', 'success');
        loadFiles();
    });

    // ============================================
    // Таби
    // ============================================
    $$('.tab').forEach(tab => {
        tab.addEventListener('click', () => {
            $$('.tab').forEach(t => t.classList.remove('active'));
            tab.classList.add('active');
            currentTab = tab.dataset.tab;

            // Показати/сховати кнопку завантаження
            const uploadBtn = $('#upload-btn');
            if (currentTab === 'shared-with-me') {
                uploadBtn.style.display = 'none';
            } else {
                uploadBtn.style.display = '';
            }

            loadFiles();
        });
    });

    // ============================================
    // Пошук та сортування
    // ============================================
    let searchTimeout;
    searchInput.addEventListener('input', () => {
        clearTimeout(searchTimeout);
        searchTimeout = setTimeout(() => {
            searchQuery = searchInput.value.trim();
            loadFiles();
        }, 300);
    });

    sortSelect.addEventListener('change', () => {
        sortField = sortSelect.value;
        loadFiles();
    });

    $('#sort-order-btn').addEventListener('click', () => {
        sortOrder = sortOrder === 'desc' ? 'asc' : 'desc';
        const btn = $('#sort-order-btn');
        btn.style.transform = sortOrder === 'asc' ? 'rotate(180deg)' : '';
        loadFiles();
    });

    // ============================================
    // Модальне вікно спільного доступу
    // ============================================
    $('#share-modal-close').addEventListener('click', () => shareModal.classList.add('hidden'));
    $('.modal-overlay').addEventListener('click', () => shareModal.classList.add('hidden'));

    async function loadUsers() {
        try {
            const data = await api('/api/users');
            const select = $('#share-user-select');
            select.innerHTML = '<option value="">Оберіть користувача...</option>';
            data.users.forEach(u => {
                select.innerHTML += `<option value="${u.id}">${u.username} (${u.email})</option>`;
            });
        } catch { /* помилка в toast */ }
    }

    async function loadShareInfo(fileId) {
        try {
            const data = await api(`/api/files/${fileId}/shares`);

            // Список користувачів з доступом
            const shareList = $('#share-list');
            if (data.shares.length === 0) {
                shareList.innerHTML = '<p class="share-empty">Нікому ще не надано доступ</p>';
            } else {
                shareList.innerHTML = data.shares.map(s => `
                    <div class="share-item">
                        <div class="share-item-info">
                            <span>${s.shared_with_name}</span>
                            <span class="permission-badge ${s.permission}">${s.permission === 'download' ? 'Завантаження' : 'Перегляд'}</span>
                        </div>
                        <button class="btn btn-danger btn-sm" onclick="window.__revokeShare(${fileId}, ${s.id})">Скасувати</button>
                    </div>
                `).join('');
            }

            // Список посилань
            const linksList = $('#share-links-list');
            if (data.links.length === 0) {
                linksList.innerHTML = '';
            } else {
                linksList.innerHTML = data.links.map(l => `
                    <div class="share-link-item">
                        <span class="share-link-url" onclick="navigator.clipboard.writeText(window.location.origin + '/shared/${l.token}').then(() => window.__toast('Посилання скопійовано!', 'success'))">${window.location.origin}/shared/${l.token}</span>
                        <span class="permission-badge ${l.permission}">${l.permission === 'download' ? 'Завантаж.' : 'Перегляд'}</span>
                        <button class="btn btn-danger btn-sm" onclick="window.__deleteLink(${l.id})">✕</button>
                    </div>
                `).join('');
            }
        } catch { /* помилка в toast */ }
    }

    // Toast з глобальним доступом
    window.__toast = showToast;

    // Надати доступ
    $('#share-user-btn').addEventListener('click', async () => {
        const userId = $('#share-user-select').value;
        const permission = $('#share-permission-select').value;
        if (!userId) {
            showToast('Оберіть користувача', 'error');
            return;
        }
        try {
            await api(`/api/files/${currentShareFileId}/share`, {
                method: 'POST',
                body: JSON.stringify({ userId: Number(userId), permission }),
            });
            showToast('Доступ надано!', 'success');
            loadShareInfo(currentShareFileId);
        } catch { /* помилка в toast */ }
    });

    // Скасувати доступ
    window.__revokeShare = async (fileId, shareId) => {
        try {
            await api(`/api/files/${fileId}/share/${shareId}`, { method: 'DELETE' });
            showToast('Доступ скасовано', 'success');
            loadShareInfo(fileId);
        } catch { /* помилка в toast */ }
    };

    // Створити посилання
    $('#create-link-btn').addEventListener('click', async () => {
        const permission = $('#link-permission-select').value;
        try {
            await api(`/api/files/${currentShareFileId}/share-link`, {
                method: 'POST',
                body: JSON.stringify({ permission }),
            });
            showToast('Посилання створено!', 'success');
            loadShareInfo(currentShareFileId);
        } catch { /* помилка в toast */ }
    });

    // Видалити посилання
    window.__deleteLink = async (linkId) => {
        try {
            await api(`/api/share-link/${linkId}`, { method: 'DELETE' });
            showToast('Посилання видалено', 'success');
            loadShareInfo(currentShareFileId);
        } catch { /* помилка в toast */ }
    };

    // ============================================
    // Ініціалізація
    // ============================================
    if (!checkSharedLink()) {
        checkAuth();
    }
})();
