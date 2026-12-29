const creatorStudioLink = document.getElementById('creatorStudioLink');
const userInfo = document.getElementById('userInfo');
const loginLink = document.getElementById('loginLink');
const registerLink = document.getElementById('registerLink');
const logoutBtn = document.getElementById('logoutBtn');

const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const resetSearchBtn = document.getElementById('resetSearchBtn');

const pageAlert = document.getElementById('pageAlert');
const loadingBox = document.getElementById('loadingBox');
const emptyBox = document.getElementById('emptyBox');
const mediaGrid = document.getElementById('mediaGrid');

function renderNavbar() {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  const userName = localStorage.getItem('userName');

  if (token) {
    loginLink.classList.add('hidden');
    registerLink.classList.add('hidden');
    logoutBtn.classList.remove('hidden');

    const roleClass = userRole === 'creator' ? 'role-badge creator' : 'role-badge';
    userInfo.innerHTML = `${escapeHtml(userName || 'User')} <span class="${roleClass}">${escapeHtml(userRole || 'user')}</span>`;
    userInfo.classList.remove('hidden');

    if (userRole === 'creator') {
      creatorStudioLink.classList.remove('hidden');
    } else {
      creatorStudioLink.classList.add('hidden');
    }
  } else {
    creatorStudioLink.classList.add('hidden');
    userInfo.classList.add('hidden');
    logoutBtn.classList.add('hidden');
    loginLink.classList.remove('hidden');
    registerLink.classList.remove('hidden');
  }
}

async function handleLogout() {
  logoutBtn.disabled = true;
  logoutBtn.textContent = 'Keluar...';

  try {
    await apiFetch('/auth/logout', { method: 'POST' });
  } catch (err) {
    console.warn('Logout warning:', err.message);
  } finally {
    clearAuthStorage();
    window.location.href = 'login.html';
  }
}

async function loadMedia(keyword = '') {
  hideAlert(pageAlert);
  loadingBox.classList.remove('hidden');
  emptyBox.classList.add('hidden');
  mediaGrid.classList.add('hidden');
  mediaGrid.innerHTML = '';

  const trimmed = keyword.trim();
  const endpoint = trimmed
    ? `/media?title=${encodeURIComponent(trimmed)}`
    : '/media';

  if (trimmed) {
    resetSearchBtn.classList.remove('hidden');
  } else {
    resetSearchBtn.classList.add('hidden');
  }

  try {
    const response = await apiFetch(endpoint, { method: 'GET' });
    const items = Array.isArray(response?.data) ? response.data : [];

    if (items.length === 0) {
      emptyBox.textContent = trimmed
        ? `Tidak ada media yang cocok dengan pencarian "${trimmed}".`
        : 'Belum ada data media yang tersedia.';
      emptyBox.classList.remove('hidden');
      return;
    }

    mediaGrid.innerHTML = items.map((item) => {
      const thumbHtml = item.thumbnail_url
        ? `<img src="${escapeHtml(item.thumbnail_url)}" alt="${escapeHtml(item.title)}" class="media-thumb">`
        : `<div class="media-thumb-placeholder">Tidak ada gambar</div>`;

      const description = item.description ? escapeHtml(item.description) : '-';

      return `
        <article class="media-card">
          ${thumbHtml}
          <div class="media-body">
            <div class="media-meta">
              <span class="type-badge">${escapeHtml(item.type)}</span>
              <span class="media-genre">${escapeHtml(item.genre)}</span>
            </div>
            <h2 class="media-title">${escapeHtml(item.title)}</h2>
            <p class="media-desc">${description}</p>
          </div>
        </article>
      `;
    }).join('');

    mediaGrid.classList.remove('hidden');
  } catch (err) {
    showAlert(pageAlert, err.message || 'Gagal memuat daftar media.', 'error');
  } finally {
    loadingBox.classList.add('hidden');
  }
}

logoutBtn.addEventListener('click', handleLogout);

searchForm.addEventListener('submit', (event) => {
  event.preventDefault();
  loadMedia(searchInput.value);
});

resetSearchBtn.addEventListener('click', () => {
  searchInput.value = '';
  loadMedia('');
});

renderNavbar();
loadMedia('');
