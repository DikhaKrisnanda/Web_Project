(function () {
  const base = getAppBase();
  const activePage = (document.body && document.body.dataset.page) || '';
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  const userName = localStorage.getItem('userName');
  const isLoggedIn = Boolean(token);
  const isCreator = isLoggedIn && userRole === 'creator';
  const isHeroPage = activePage === 'home';

  const headerEl = document.getElementById('siteHeader');
  const footerEl = document.getElementById('siteFooter');

  function navClass(key) {
    const active =
      activePage === key ||
      (key === 'katalog' && ['anime', 'manga', 'drama', 'light-novel'].includes(activePage));
    return active
      ? 'text-white font-semibold'
      : 'text-slate-400 hover:text-white';
  }

  function mobileNavClass(key) {
    const active =
      activePage === key ||
      (key === 'katalog' && ['anime', 'manga', 'drama', 'light-novel'].includes(activePage));
    return active
      ? 'text-white bg-white/[0.08]'
      : 'text-slate-300 hover:text-white hover:bg-white/[0.05]';
  }

  const displayName = userName || (isCreator ? 'Creator' : 'Pengguna');
  const initial = displayName.trim().charAt(0).toUpperCase() || 'U';
  const roleLabel = isCreator ? 'Creator' : 'User';

  if (headerEl) {
    headerEl.className = isHeroPage
      ? 'fixed top-0 left-0 right-0 z-40 glass-nav transition-colors duration-300'
      : 'sticky top-0 z-40 glass-nav transition-colors duration-300';

    const desktopAuth = isLoggedIn
      ? `
        <div class="hidden md:flex items-center gap-3 flex-shrink-0">
          <div class="flex items-center gap-2 pl-1 pr-2.5 py-1 rounded-full bg-white/[0.05]">
            <span class="w-6 h-6 rounded-full bg-indigo-600/80 text-white text-[11px] font-semibold flex items-center justify-center flex-shrink-0">${escapeHtml(initial)}</span>
            <span class="text-xs font-medium text-slate-200 max-w-[115px] truncate">${escapeHtml(displayName)}</span>
            <span class="text-[10px] font-medium uppercase tracking-wider text-slate-400">${escapeHtml(roleLabel)}</span>
          </div>
          <button type="button" id="navLogoutBtn" title="Keluar" class="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white hover:bg-white/[0.08] transition-colors cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed whitespace-nowrap">
            <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            <span>Keluar</span>
          </button>
        </div>
      `
      : `
        <div class="hidden md:flex items-center gap-2 flex-shrink-0">
          <a href="${base}login.html" class="px-3.5 py-1.5 rounded-lg text-sm font-medium transition-colors whitespace-nowrap ${activePage === 'login' ? 'text-white' : 'text-slate-300 hover:text-white'}">
            Masuk
          </a>
          <a href="${base}register.html" class="px-4 py-1.5 rounded-lg text-sm font-semibold bg-indigo-600 hover:bg-indigo-500 text-white transition-colors whitespace-nowrap">
            Daftar
          </a>
        </div>
      `;

    const mobileAuth = isLoggedIn
      ? `
        <div class="pt-3 mt-2 border-t border-white/[0.06] flex items-center justify-between gap-3">
          <div class="flex items-center gap-2.5 min-w-0">
            <span class="w-8 h-8 rounded-full bg-indigo-600/80 text-white text-xs font-semibold flex items-center justify-center flex-shrink-0">${escapeHtml(initial)}</span>
            <div class="min-w-0">
              <p class="text-sm font-medium text-slate-100 truncate">${escapeHtml(displayName)}</p>
              <p class="text-[11px] uppercase tracking-wider text-slate-400">${escapeHtml(roleLabel)}</p>
            </div>
          </div>
          <button type="button" id="mobileLogoutBtn" class="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg text-xs font-medium text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 transition-colors cursor-pointer whitespace-nowrap">
            <i data-lucide="log-out" class="w-3.5 h-3.5"></i>
            <span>Keluar</span>
          </button>
        </div>
      `
      : `
        <div class="pt-3 mt-2 border-t border-white/[0.06] grid grid-cols-2 gap-2">
          <a href="${base}login.html" class="text-center px-3 py-2 rounded-lg text-sm font-medium text-slate-200 bg-white/[0.06] hover:bg-white/[0.1] transition-colors">Masuk</a>
          <a href="${base}register.html" class="text-center px-3 py-2 rounded-lg text-sm font-semibold text-white bg-indigo-600 hover:bg-indigo-500 transition-colors">Daftar</a>
        </div>
      `;

    headerEl.innerHTML = `
      <nav class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4" aria-label="Navigasi Utama FlipPlay">
        <div class="flex items-center gap-8 min-w-0">
          <a href="${base}index.html" class="flex items-center gap-2.5 flex-shrink-0 group">
            <span class="w-8 h-8 rounded-lg bg-indigo-600 flex items-center justify-center text-white group-hover:bg-indigo-500 transition-colors">
              <i data-lucide="play" class="w-4 h-4 fill-current ml-0.5"></i>
            </span>
            <span class="text-lg font-bold tracking-tight text-white whitespace-nowrap">Flip<span class="text-indigo-400">Play</span></span>
          </a>

          <ul class="hidden md:flex items-center gap-5 text-sm font-medium whitespace-nowrap">
            <li>
              <a href="${base}index.html" class="transition-colors ${navClass('home')}">Beranda</a>
            </li>
            <li>
              <a href="${base}katalog.html" class="transition-colors ${navClass('katalog')}">Katalog</a>
            </li>
            ${
              isLoggedIn
                ? `<li>
                    <a href="${base}koleksi.html" class="transition-colors ${navClass('koleksi')}">Koleksi</a>
                  </li>`
                : ''
            }
            ${
              isCreator
                ? `<li>
                    <a href="${base}creator-studio.html" class="transition-colors ${navClass('creator-studio')}">Creator Studio</a>
                  </li>`
                : ''
            }
            <li>
              <a href="${base}index.html#kontak" class="transition-colors text-slate-400 hover:text-white">Kontak</a>
            </li>
          </ul>
        </div>

        ${desktopAuth}

        <button type="button" id="mobileMenuBtn" class="md:hidden p-2 rounded-lg text-slate-300 hover:text-white hover:bg-white/[0.06] transition-colors cursor-pointer" aria-label="Buka menu navigasi" aria-expanded="false">
          <i data-lucide="menu" id="mobileMenuIconOpen" class="w-5 h-5"></i>
          <i data-lucide="x" id="mobileMenuIconClose" class="w-5 h-5 hidden"></i>
        </button>
      </nav>

      <div id="mobileMenu" class="hidden md:hidden border-t border-white/[0.06] bg-[#0B0F19]/95 backdrop-blur-xl px-4 pt-3 pb-4">
        <ul class="space-y-1 text-sm font-medium">
          <li>
            <a href="${base}index.html" class="mobile-nav-link flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors ${mobileNavClass('home')}">
              <i data-lucide="home" class="w-4 h-4"></i>
              <span>Beranda</span>
            </a>
          </li>
          <li>
            <a href="${base}katalog.html" class="mobile-nav-link flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors ${mobileNavClass('katalog')}">
              <i data-lucide="layout-grid" class="w-4 h-4"></i>
              <span>Katalog</span>
            </a>
          </li>
          ${
            isLoggedIn
              ? `<li>
                  <a href="${base}koleksi.html" class="mobile-nav-link flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors ${mobileNavClass('koleksi')}">
                    <i data-lucide="bookmark" class="w-4 h-4"></i>
                    <span>Koleksi</span>
                  </a>
                </li>`
              : ''
          }
          ${
            isCreator
              ? `<li>
                  <a href="${base}creator-studio.html" class="mobile-nav-link flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors ${mobileNavClass('creator-studio')}">
                    <i data-lucide="clapperboard" class="w-4 h-4"></i>
                    <span>Creator Studio</span>
                  </a>
                </li>`
              : ''
          }
          <li>
            <a href="${base}index.html#kontak" class="mobile-nav-link flex items-center gap-2.5 px-3 py-2.5 rounded-lg transition-colors text-slate-300 hover:text-white hover:bg-white/[0.05]">
              <i data-lucide="mail" class="w-4 h-4"></i>
              <span>Kontak</span>
            </a>
          </li>
        </ul>
        ${mobileAuth}
      </div>
    `;
  }

  if (footerEl) {
    footerEl.className = 'bg-[#080B12] border-t border-white/[0.06] text-slate-400';
    footerEl.innerHTML = `
      <div class="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div class="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8 pb-10 border-b border-white/[0.06]">
          <div class="space-y-3">
            <a href="${base}index.html" class="inline-flex items-center gap-2.5">
              <span class="w-7 h-7 rounded-lg bg-indigo-600 flex items-center justify-center text-white">
                <i data-lucide="play" class="w-3.5 h-3.5 fill-current ml-0.5"></i>
              </span>
              <span class="text-base font-bold tracking-tight text-white">Flip<span class="text-indigo-400">Play</span></span>
            </a>
            <p class="text-xs text-slate-500 leading-relaxed max-w-xs">
              Platform hiburan terpadu untuk streaming anime &amp; drama serta bacaan digital manga &amp; light novel.
            </p>
          </div>

          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">Navigasi</h4>
            <ul class="space-y-2 text-sm text-slate-400">
              <li><a href="${base}index.html" class="hover:text-white transition-colors">Beranda</a></li>
              <li><a href="${base}katalog.html" class="hover:text-white transition-colors">Katalog</a></li>
              <li><a href="${base}koleksi.html" class="hover:text-white transition-colors">Koleksi Saya</a></li>
              <li><a href="${base}index.html#kontak" class="hover:text-white transition-colors">Kontak</a></li>
            </ul>
          </div>

          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">Kategori</h4>
            <ul class="space-y-2 text-sm text-slate-400">
              <li><a href="${base}Content/anime.html" class="hover:text-white transition-colors">Anime</a></li>
              <li><a href="${base}Content/manga.html" class="hover:text-white transition-colors">Manga</a></li>
              <li><a href="${base}Content/drama.html" class="hover:text-white transition-colors">Drama</a></li>
              <li><a href="${base}Content/light-novel.html" class="hover:text-white transition-colors">Light Novel</a></li>
            </ul>
          </div>

          <div>
            <h4 class="text-xs font-semibold uppercase tracking-wider text-slate-300 mb-3">Akun</h4>
            <ul class="space-y-2 text-sm text-slate-400">
              ${
                isLoggedIn
                  ? `${isCreator ? `<li><a href="${base}creator-studio.html" class="hover:text-white transition-colors">Creator Studio</a></li>` : ''}
                     <li><a href="${base}koleksi.html" class="hover:text-white transition-colors">Koleksi Saya</a></li>`
                  : `<li><a href="${base}login.html" class="hover:text-white transition-colors">Masuk</a></li>
                     <li><a href="${base}register.html" class="hover:text-white transition-colors">Daftar Akun</a></li>`
              }
            </ul>
            <div class="flex items-center gap-2 mt-4">
              <a href="https://x.com" target="_blank" rel="noopener noreferrer" aria-label="Website" class="w-8 h-8 rounded-lg bg-[#141926] hover:bg-white/[0.1] text-slate-400 hover:text-white flex items-center justify-center transition-colors">
                <i data-lucide="globe" class="w-4 h-4"></i>
              </a>
              <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="Instagram" class="w-8 h-8 rounded-lg bg-[#141926] hover:bg-white/[0.1] text-slate-400 hover:text-white flex items-center justify-center transition-colors">
                <i data-lucide="camera" class="w-4 h-4"></i>
              </a>
              <a href="mailto:support@flipplay.app" aria-label="Email" class="w-8 h-8 rounded-lg bg-[#141926] hover:bg-white/[0.1] text-slate-400 hover:text-white flex items-center justify-center transition-colors">
                <i data-lucide="mail" class="w-4 h-4"></i>
              </a>
            </div>
          </div>
        </div>

        <div class="pt-6 flex flex-col sm:flex-row items-center justify-between gap-2 text-xs text-slate-500">
          <p>&copy; 2026 FlipPlay. Hak cipta dilindungi.</p>
          <a href="mailto:support@flipplay.app" class="hover:text-slate-300 transition-colors">support@flipplay.app</a>
        </div>
      </div>
    `;
  }

  const mobileMenuBtn = document.getElementById('mobileMenuBtn');
  const mobileMenu = document.getElementById('mobileMenu');
  const iconOpen = document.getElementById('mobileMenuIconOpen');
  const iconClose = document.getElementById('mobileMenuIconClose');

  if (mobileMenuBtn && mobileMenu) {
    mobileMenuBtn.addEventListener('click', () => {
      const willOpen = mobileMenu.classList.contains('hidden');
      mobileMenu.classList.toggle('hidden', !willOpen);
      mobileMenuBtn.setAttribute('aria-expanded', String(willOpen));
      if (iconOpen) iconOpen.classList.toggle('hidden', willOpen);
      if (iconClose) iconClose.classList.toggle('hidden', !willOpen);
    });

    mobileMenu.querySelectorAll('.mobile-nav-link').forEach((link) => {
      link.addEventListener('click', () => {
        mobileMenu.classList.add('hidden');
        mobileMenuBtn.setAttribute('aria-expanded', 'false');
        if (iconOpen) iconOpen.classList.remove('hidden');
        if (iconClose) iconClose.classList.add('hidden');
      });
    });
  }

  async function handleLogout(button) {
    if (button) {
      button.disabled = true;
      button.innerHTML = '<i data-lucide="loader-2" class="w-3.5 h-3.5 animate-spin"></i><span>Keluar...</span>';
      refreshIcons();
    }

    try {
      await apiFetch('/auth/logout', { method: 'POST' });
    } catch (err) {
      console.warn('Logout warning:', err.message);
    } finally {
      clearAuthStorage();
      window.location.href = `${base}login.html`;
    }
  }

  const navLogoutBtn = document.getElementById('navLogoutBtn');
  const mobileLogoutBtn = document.getElementById('mobileLogoutBtn');
  if (navLogoutBtn) navLogoutBtn.addEventListener('click', () => handleLogout(navLogoutBtn));
  if (mobileLogoutBtn) mobileLogoutBtn.addEventListener('click', () => handleLogout(mobileLogoutBtn));

  refreshIcons();
})();
