const API_BASE_URL = 'http://127.0.0.1:8000/api';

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

function showAlert(el, message, type = 'error') {
  if (!el) return;
  const styles = {
    error: 'bg-rose-950/50 border-rose-500/40 text-rose-200',
    success: 'bg-emerald-950/50 border-emerald-500/40 text-emerald-200',
    info: 'bg-indigo-950/50 border-indigo-500/40 text-indigo-200',
  };
  el.textContent = message;
  el.className = `p-3.5 rounded-xl border text-sm ${styles[type] || styles.error}`;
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
    el.classList.remove('border-rose-500', 'focus:border-rose-500');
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
      inputEl.classList.add('border-rose-500', 'focus:border-rose-500');
      inputEl.setAttribute('data-invalid', 'true');
    }
  });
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
    window.location.href = './login.html';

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
