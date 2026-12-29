(function () {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  const userName = localStorage.getItem('userName');

  const navCreatorStudioItem = document.getElementById('navCreatorStudioItem');
  const navGuestActions = document.getElementById('navGuestActions');
  const navUserActions = document.getElementById('navUserActions');
  const navUserLabel = document.getElementById('navUserLabel');
  const navLogoutBtn = document.getElementById('navLogoutBtn');
  const homeCreatorLink = document.getElementById('homeCreatorLink');

  const mobileCreatorStudioItem = document.getElementById('mobileCreatorStudioItem');
  const mobileGuestActions = document.getElementById('mobileGuestActions');
  const mobileUserActions = document.getElementById('mobileUserActions');
  const mobileUserLabel = document.getElementById('mobileUserLabel');
  const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const menuIcon = document.getElementById('menuIcon');

  const kategoriDropdownBtn = document.getElementById('kategoriDropdownBtn');
  const kategoriDropdownMenu = document.getElementById('kategoriDropdownMenu');
  const kategoriDropdownIcon = document.getElementById('kategoriDropdownIcon');

  function updateNavbarAuth() {
    const isCreator = Boolean(token) && userRole === 'creator';

    if (token) {
      if (navGuestActions) navGuestActions.classList.add('hidden');
      if (navUserActions) navUserActions.classList.remove('hidden');
      if (mobileGuestActions) mobileGuestActions.classList.add('hidden');
      if (mobileUserActions) mobileUserActions.classList.remove('hidden');

      const displayName = userName || 'Pengguna';
      const initial = displayName.trim().charAt(0).toUpperCase() || 'U';
      const badgeClass = isCreator
        ? 'bg-pink-500/20 text-pink-300 border-pink-500/30'
        : 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';

      const userHtml = `
        <span class="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-pink-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">${escapeHtml(initial)}</span>
        <span class="text-sm font-medium text-slate-200 max-w-[115px] truncate">${escapeHtml(displayName)}</span>
        <span class="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded-full border whitespace-nowrap ${badgeClass}">${escapeHtml(userRole || 'user')}</span>
      `;

      if (navUserLabel) navUserLabel.innerHTML = userHtml;
      if (mobileUserLabel) mobileUserLabel.innerHTML = userHtml;
    } else {
      if (navGuestActions) navGuestActions.classList.remove('hidden');
      if (navUserActions) navUserActions.classList.add('hidden');
      if (mobileGuestActions) mobileGuestActions.classList.remove('hidden');
      if (mobileUserActions) mobileUserActions.classList.add('hidden');
    }

    if (navCreatorStudioItem) navCreatorStudioItem.classList.toggle('hidden', !isCreator);
    if (mobileCreatorStudioItem) mobileCreatorStudioItem.classList.toggle('hidden', !isCreator);
    if (homeCreatorLink) homeCreatorLink.classList.toggle('hidden', !isCreator);
  }

  function closeKategoriDropdown() {
    if (!kategoriDropdownMenu) return;
    kategoriDropdownMenu.classList.add('hidden');
    if (kategoriDropdownBtn) kategoriDropdownBtn.setAttribute('aria-expanded', 'false');
    if (kategoriDropdownIcon) kategoriDropdownIcon.classList.remove('rotate-180');
  }

  if (kategoriDropdownBtn && kategoriDropdownMenu) {
    kategoriDropdownBtn.addEventListener('click', (event) => {
      event.stopPropagation();
      const willOpen = kategoriDropdownMenu.classList.contains('hidden');
      kategoriDropdownMenu.classList.toggle('hidden', !willOpen);
      kategoriDropdownBtn.setAttribute('aria-expanded', String(willOpen));
      if (kategoriDropdownIcon) kategoriDropdownIcon.classList.toggle('rotate-180', willOpen);
    });

    document.addEventListener('click', (event) => {
      if (!kategoriDropdownMenu.contains(event.target) && !kategoriDropdownBtn.contains(event.target)) {
        closeKategoriDropdown();
      }
    });

    document.addEventListener('keydown', (event) => {
      if (event.key === 'Escape') {
        closeKategoriDropdown();
      }
    });
  }

  document.querySelectorAll('.mobile-link').forEach((link) => {
    link.addEventListener('click', () => {
      if (mobileMenu) mobileMenu.classList.add('hidden');
      if (menuIcon) {
        menuIcon.classList.add('fa-bars');
        menuIcon.classList.remove('fa-xmark');
      }
    });
  });

  async function handleLogout(button) {
    if (button) {
      button.disabled = true;
      button.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-xs"></i><span>Keluar...</span>';
    }

    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch (err) {
      console.warn('Logout warning:', err.message);
    } finally {
      clearAuthStorage();
      window.location.href = './login.html';
    }
  }

  if (navLogoutBtn) {
    navLogoutBtn.addEventListener('click', () => handleLogout(navLogoutBtn));
  }
  if (mobileLogoutBtn) {
    mobileLogoutBtn.addEventListener('click', () => handleLogout(mobileLogoutBtn));
  }

  updateNavbarAuth();
})();
