const API_BASE_URL = 'http://127.0.0.1:8000/api';

function getAppBase() {
  if (document.body && document.body.dataset.base) {
    return document.body.dataset.base;
  }
  return window.location.pathname.includes('/Content/') ? '../' : './';
}

function clearAuthStorage() {
  localStorage.removeItem('token');
  localStorage.removeItem('userRole');
  localStorage.removeItem('userName');
  localStorage.removeItem('userId');
}

function escapeHtml(value) {
  if (value === null || value === undefined) return '';
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function refreshIcons() {
  if (window.lucide && typeof window.lucide.createIcons === 'function') {
    window.lucide.createIcons();
  }
}

function normalizeTypeKey(type) {
  return String(type || '').trim().toLowerCase();
}

function getTypeLabel(type) {
  const t = String(type || '').trim();
  if (!t) return 'Media';
  return t
    .toLowerCase()
    .replace(/[-_]+/g, ' ')
    .replace(/\b\w/g, (ch) => ch.toUpperCase());
}

/**
 * Deduplicate media types case-insensitively (e.g. "movie" + "Movie" -> single { key: "movie", label: "Movie" }).
 */
function getUniqueNormalizedTypes(items) {
  const map = new Map();
  (items || []).forEach((item) => {
    const key = normalizeTypeKey(item?.type);
    if (!key) return;
    if (!map.has(key)) {
      map.set(key, { key, label: getTypeLabel(item.type) });
    }
  });
  return Array.from(map.values()).sort((a, b) => a.label.localeCompare(b.label));
}

function showAlert(el, message, type = 'error') {
  if (!el) return;
  const styles = {
    error: 'bg-rose-500/10 text-rose-200 border border-rose-500/20',
    success: 'bg-emerald-500/10 text-emerald-200 border border-emerald-500/20',
    info: 'bg-indigo-500/10 text-indigo-200 border border-indigo-500/20',
  };
  el.textContent = message;
  el.className = `px-4 py-3 rounded-xl text-sm ${styles[type] || styles.error}`;
}

function hideAlert(el) {
  if (!el) return;
  el.textContent = '';
  el.className = 'hidden';
}

function clearFieldErrors(container = document) {
  container.querySelectorAll('[data-error-for]').forEach((el) => {
    el.textContent = '';
    el.classList.add('hidden');
  });
  container.querySelectorAll('[data-invalid="true"]').forEach((el) => {
    el.classList.remove('ring-1', 'ring-rose-500');
    el.removeAttribute('data-invalid');
  });
}

function renderFieldErrors(errors, container = document) {
  if (!errors || typeof errors !== 'object') return;

  Object.entries(errors).forEach(([field, messages]) => {
    const text = Array.isArray(messages) ? messages[0] : String(messages);
    const errorEl = container.querySelector(`[data-error-for="${field}"]`);
    const inputEl = container.querySelector(`[name="${field}"]`);

    if (errorEl) {
      errorEl.textContent = text;
      errorEl.classList.remove('hidden');
    }
    if (inputEl) {
      inputEl.classList.add('ring-1', 'ring-rose-500');
      inputEl.setAttribute('data-invalid', 'true');
    }
  });
}

let flipplayToastTimer = null;

function showToast(message, type = 'success') {
  let toast = document.getElementById('globalToast');
  if (!toast) {
    toast = document.createElement('div');
    toast.id = 'globalToast';
    toast.setAttribute('role', 'status');
    toast.setAttribute('aria-live', 'polite');
    document.body.appendChild(toast);
  }

  const iconNames = {
    success: 'check-circle-2',
    error: 'alert-circle',
    info: 'info',
  };
  const iconColors = {
    success: 'text-emerald-400',
    error: 'text-rose-400',
    info: 'text-indigo-400',
  };

  toast.className = 'fixed bottom-6 right-6 z-[70] max-w-sm px-4 py-3 rounded-xl bg-[#141926]/95 border border-white/[0.08] text-slate-100 shadow-2xl backdrop-blur-md flex items-center gap-2.5 text-sm';
  toast.innerHTML = `<i data-lucide="${iconNames[type] || 'info'}" class="w-4 h-4 flex-shrink-0 ${iconColors[type] || 'text-indigo-400'}"></i><span>${escapeHtml(message)}</span>`;
  refreshIcons();

  clearTimeout(flipplayToastTimer);
  flipplayToastTimer = setTimeout(() => {
    toast.classList.add('hidden');
  }, 3000);
}

async function apiFetch(endpoint, options = {}) {
  const token = localStorage.getItem('token');
  const isFormData = options.body instanceof FormData;

  const headers = {
    Accept: 'application/json',
    ...(options.headers || {}),
  };

  if (!isFormData && !headers['Content-Type']) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  let response;
  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
    });
  } catch {
    const err = new Error('Tidak dapat terhubung ke server API. Pastikan backend Laravel berjalan di http://127.0.0.1:8000.');
    err.status = 0;
    err.errors = null;
    throw err;
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  const isLoginEndpoint = endpoint.startsWith('/auth/login');
  const isLogoutEndpoint = endpoint.startsWith('/auth/logout');

  if (response.status === 401 && !isLoginEndpoint && !isLogoutEndpoint) {
    clearAuthStorage();
    const expiredMsg = 'Sesi Anda telah berakhir. Silakan login kembali.';
    sessionStorage.setItem('authNotice', expiredMsg);
    alert(expiredMsg);
    window.location.href = `${getAppBase()}login.html`;

    const err = new Error(data?.message || expiredMsg);
    err.status = 401;
    err.errors = null;
    throw err;
  }

  if (!response.ok) {
    const err = new Error(data?.message || `Terjadi kesalahan (HTTP ${response.status}).`);
    err.status = response.status;
    err.errors = data?.errors || null;
    err.data = data;
    throw err;
  }

  return data;
}

async function resolveUserId() {
  let userId = localStorage.getItem('userId');
  if (userId) return userId;

  const token = localStorage.getItem('token');
  if (!token) return null;

  const me = await apiFetch('/auth/me', { method: 'GET' });
  if (me?.user?.id) {
    userId = String(me.user.id);
    localStorage.setItem('userId', userId);
    return userId;
  }
  return null;
}

async function fetchUserCollection() {
  const token = localStorage.getItem('token');
  if (!token) return [];

  const userId = await resolveUserId();
  if (!userId) return [];

  const response = await apiFetch(`/users/${userId}/collection`, { method: 'GET' });
  return Array.isArray(response?.data?.collection) ? response.data.collection : [];
}

async function fetchSavedMediaIds() {
  const token = localStorage.getItem('token');
  if (!token) return new Set();

  try {
    const items = await fetchUserCollection();
    return new Set(items.map((item) => Number(item.id)));
  } catch (err) {
    if (err.status === 401) throw err;
    return new Set();
  }
}

async function toggleSavedMedia(mediaId, isCurrentlySaved) {
  const token = localStorage.getItem('token');
  if (!token) {
    sessionStorage.setItem('authNotice', 'Silakan masuk terlebih dahulu untuk menyimpan media ke koleksi.');
    showToast('Masuk diperlukan untuk menyimpan ke koleksi.', 'info');
    setTimeout(() => {
      window.location.href = `${getAppBase()}login.html`;
    }, 650);
    return { redirected: true, saved: false };
  }

  const userId = await resolveUserId();
  if (!userId) throw new Error('ID pengguna tidak ditemukan.');

  const numericId = Number(mediaId);
  if (isCurrentlySaved) {
    const result = await apiFetch(`/users/${userId}/collection/${numericId}`, {
      method: 'DELETE',
    });
    return { saved: false, message: result?.message || 'Dihapus dari koleksi.' };
  } else {
    const result = await apiFetch(`/users/${userId}/collection`, {
      method: 'POST',
      body: JSON.stringify({ media_id: numericId }),
    });
    return { saved: true, message: result?.message || 'Disimpan ke koleksi.' };
  }
}
