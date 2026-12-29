(function () {
  const homeSearchForm = document.getElementById('homeSearchForm');
  const homeSearchInput = document.getElementById('homeSearchInput');
  const homeResetSearchBtn = document.getElementById('homeResetSearchBtn');
  const homeRefreshBtn = document.getElementById('homeRefreshBtn');
  const homeTypeFilters = document.getElementById('homeTypeFilters');
  const homeMediaCount = document.getElementById('homeMediaCount');
  const homeCatalogAlert = document.getElementById('homeCatalogAlert');
  const homeCatalogLoading = document.getElementById('homeCatalogLoading');
  const homeCatalogEmpty = document.getElementById('homeCatalogEmpty');
  const homeMediaGrid = document.getElementById('homeMediaGrid');

  const homeDetailModal = document.getElementById('homeDetailModal');
  const homeCloseDetailBtn = document.getElementById('homeCloseDetailBtn');
  const homeModalCover = document.getElementById('homeModalCover');
  const homeModalPlaceholder = document.getElementById('homeModalPlaceholder');
  const homeModalType = document.getElementById('homeModalType');
  const homeModalGenre = document.getElementById('homeModalGenre');
  const homeModalTitle = document.getElementById('homeModalTitle');
  const homeModalDesc = document.getElementById('homeModalDesc');
  const homeModalOpenCover = document.getElementById('homeModalOpenCover');
  const homeModalSaveBtn = document.getElementById('homeModalSaveBtn');

  const navCollectionBtn = document.getElementById('navCollectionBtn');
  const mobileCollectionBtn = document.getElementById('mobileCollectionBtn');
  const collectionModal = document.getElementById('collectionModal');
  const closeCollectionModalBtn = document.getElementById('closeCollectionModalBtn');
  const collectionAlert = document.getElementById('collectionAlert');
  const collectionLoading = document.getElementById('collectionLoading');
  const collectionEmpty = document.getElementById('collectionEmpty');
  const collectionList = document.getElementById('collectionList');

  const homeToast = document.getElementById('homeToast');
  const homeToastText = document.getElementById('homeToastText');
  const homeToastIcon = document.getElementById('homeToastIcon');

  let allMediaItems = [];
  let activeTypeFilter = 'Semua';
  let activeDetailItem = null;
  let toastTimer = null;

  function showToast(message, type = 'success') {
    if (!homeToast || !homeToastText || !homeToastIcon) return;

    const palette = {
      success: 'bg-emerald-950/95 border-emerald-500/40 text-emerald-100',
      error: 'bg-rose-950/95 border-rose-500/40 text-rose-100',
      info: 'bg-indigo-950/95 border-indigo-500/40 text-indigo-100',
    };
    const icons = {
      success: 'fa-solid fa-circle-check text-emerald-400',
      error: 'fa-solid fa-circle-exclamation text-rose-400',
      info: 'fa-solid fa-circle-info text-indigo-400',
    };

    homeToast.className = `fixed bottom-5 right-5 z-[60] max-w-sm px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md flex items-center gap-2.5 text-sm ${palette[type] || palette.info}`;
    homeToastIcon.className = icons[type] || icons.info;
    homeToastText.textContent = message;

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      homeToast.classList.add('hidden');
    }, 3200);
  }

  function getTypeBadgeClass(type) {
    const t = String(type || '').toLowerCase();
    if (t.includes('anime')) return 'bg-pink-500/20 text-pink-300 border-pink-500/30';
    if (t.includes('manga')) return 'bg-cyan-500/20 text-cyan-300 border-cyan-500/30';
    if (t.includes('drama') || t.includes('series')) return 'bg-amber-500/20 text-amber-300 border-amber-500/30';
    if (t.includes('novel')) return 'bg-indigo-500/20 text-indigo-300 border-indigo-500/30';
    return 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30';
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

  function renderTypeFilters() {
    if (!homeTypeFilters) return;
    const uniqueTypes = Array.from(
      new Set(allMediaItems.map((m) => String(m.type || '').trim()).filter(Boolean))
    );
    const pills = ['Semua', ...uniqueTypes];

    if (!pills.includes(activeTypeFilter)) {
      activeTypeFilter = 'Semua';
    }

    homeTypeFilters.innerHTML = pills.map((type) => {
      const isActive = activeTypeFilter === type;
      const cls = isActive
        ? 'bg-indigo-600 text-white border-indigo-500 shadow-sm shadow-indigo-500/25'
        : 'bg-[#0B0F19] text-slate-300 hover:text-white border-[#1F293D] hover:border-slate-600';
      return `<button type="button" data-filter-type="${escapeHtml(type)}" class="px-3.5 py-1.5 rounded-xl text-xs font-semibold border transition-colors cursor-pointer whitespace-nowrap ${cls}">${escapeHtml(type)}</button>`;
    }).join('');
  }

  function renderMediaGrid() {
    if (!homeMediaGrid || !homeCatalogEmpty || !homeMediaCount) return;

    const filtered = activeTypeFilter === 'Semua'
      ? allMediaItems
      : allMediaItems.filter((item) => String(item.type || '').trim() === activeTypeFilter);

    homeMediaCount.textContent = `${filtered.length} Konten`;

    if (filtered.length === 0) {
      homeMediaGrid.classList.add('hidden');
      homeMediaGrid.innerHTML = '';
      const q = homeSearchInput ? homeSearchInput.value.trim() : '';
      homeCatalogEmpty.textContent = q
        ? `Tidak ada konten yang cocok dengan kata kunci "${q}".`
        : 'Belum ada konten media pada filter ini.';
      homeCatalogEmpty.classList.remove('hidden');
      return;
    }

    homeCatalogEmpty.classList.add('hidden');
    homeMediaGrid.innerHTML = filtered.map((item) => {
      const badgeCls = getTypeBadgeClass(item.type);
      const coverHtml = item.thumbnail_url
        ? `<img src="${escapeHtml(item.thumbnail_url)}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500" loading="lazy">`
        : `<div class="w-full h-full bg-slate-800/80 flex flex-col items-center justify-center text-slate-500 text-xs gap-1.5"><i class="fa-regular fa-image text-2xl"></i><span>Tidak ada cover</span></div>`;

      const desc = item.description ? escapeHtml(item.description) : 'Belum ada deskripsi untuk konten ini.';

      return `
        <article class="bg-[#111827] border border-[#1F293D] hover:border-indigo-500/60 rounded-2xl overflow-hidden shadow-lg hover:-translate-y-1 transition-all duration-300 flex flex-col justify-between group">
          <div>
            <figure class="relative aspect-video overflow-hidden bg-slate-900">
              ${coverHtml}
              <div class="absolute inset-0 bg-gradient-to-t from-[#111827] via-transparent to-black/20 pointer-events-none"></div>
              <span class="absolute top-2.5 left-2.5 px-2.5 py-0.5 text-[10px] font-semibold rounded-md border backdrop-blur-md ${badgeCls}">${escapeHtml(item.type)}</span>
              <span class="absolute top-2.5 right-2.5 px-2 py-0.5 text-[10px] font-medium rounded-md bg-black/70 text-slate-200 border border-white/10 backdrop-blur-md">#${escapeHtml(item.id)}</span>
            </figure>
            <div class="p-4 space-y-2">
              <div class="flex items-center gap-2 text-[11px] text-slate-400">
                <i class="fa-solid fa-tag text-indigo-400 text-[10px]"></i>
                <span class="truncate">${escapeHtml(item.genre)}</span>
              </div>
              <h4 class="text-base font-bold text-white group-hover:text-indigo-300 transition-colors line-clamp-1" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</h4>
              <p class="text-xs text-slate-400 line-clamp-2 leading-relaxed">${desc}</p>
            </div>
          </div>
          <div class="px-4 pb-4 pt-3 border-t border-slate-800/80 flex items-center gap-2">
            <button type="button" data-action="detail" data-id="${escapeHtml(item.id)}" class="flex-1 px-3 py-2 rounded-xl text-xs font-semibold bg-indigo-600/20 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 hover:border-transparent transition-colors cursor-pointer">
              Lihat Detail
            </button>
            <button type="button" data-action="save" data-id="${escapeHtml(item.id)}" title="Simpan ke Koleksi" class="px-3 py-2 rounded-xl text-xs font-semibold bg-slate-800 hover:bg-pink-600/80 text-slate-300 hover:text-white border border-slate-700 hover:border-pink-500/50 transition-colors cursor-pointer">
              <i class="fa-regular fa-bookmark"></i>
            </button>
          </div>
        </article>
      `;
    }).join('');

    homeMediaGrid.classList.remove('hidden');
  }

  async function loadHomeCatalog(keyword = '') {
    if (!homeCatalogLoading || !homeMediaGrid || !homeCatalogEmpty) return;

    hideAlert(homeCatalogAlert);
    homeCatalogLoading.classList.remove('hidden');
    homeCatalogEmpty.classList.add('hidden');
    homeMediaGrid.classList.add('hidden');

    const trimmed = keyword.trim();
    const endpoint = trimmed ? `/media?title=${encodeURIComponent(trimmed)}` : '/media';

    if (homeResetSearchBtn) {
      homeResetSearchBtn.classList.toggle('hidden', !trimmed);
    }

    try {
      const response = await apiFetch(endpoint, { method: 'GET' });
      allMediaItems = Array.isArray(response?.data) ? response.data : [];
      renderTypeFilters();
      renderMediaGrid();
    } catch (err) {
      allMediaItems = [];
      if (homeMediaCount) homeMediaCount.textContent = '0 Konten';
      showAlert(homeCatalogAlert, err.message || 'Gagal memuat katalog media dari API.', 'error');
    } finally {
      homeCatalogLoading.classList.add('hidden');
    }
  }

  function openDetailModal(item) {
    if (!homeDetailModal || !item) return;
    activeDetailItem = item;

    if (item.thumbnail_url) {
      homeModalCover.src = item.thumbnail_url;
      homeModalCover.alt = item.title;
      homeModalCover.classList.remove('hidden');
      homeModalPlaceholder.classList.add('hidden');
      homeModalOpenCover.href = item.thumbnail_url;
      homeModalOpenCover.classList.remove('hidden');
    } else {
      homeModalCover.src = '';
      homeModalCover.classList.add('hidden');
      homeModalPlaceholder.classList.remove('hidden');
      homeModalOpenCover.classList.add('hidden');
    }

    homeModalType.textContent = item.type || 'Media';
    homeModalType.className = `px-2.5 py-0.5 text-xs font-semibold rounded-md border ${getTypeBadgeClass(item.type)}`;
    homeModalGenre.textContent = item.genre || '-';
    homeModalTitle.textContent = item.title || '-';
    homeModalDesc.textContent = item.description || 'Belum ada deskripsi untuk konten ini.';

    homeDetailModal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }

  function closeDetailModal() {
    if (!homeDetailModal) return;
    homeDetailModal.classList.add('hidden');
    activeDetailItem = null;
    if (!collectionModal || collectionModal.classList.contains('hidden')) {
      document.body.classList.remove('overflow-hidden');
    }
  }

  async function saveToCollection(mediaId, triggerBtn = null) {
    const token = localStorage.getItem('token');
    if (!token) {
      sessionStorage.setItem('authNotice', 'Silakan login terlebih dahulu untuk menyimpan konten ke koleksi.');
      showToast('Login diperlukan untuk menyimpan koleksi.', 'info');
      setTimeout(() => {
        window.location.href = './login.html';
      }, 700);
      return;
    }

    if (triggerBtn) triggerBtn.disabled = true;

    try {
      const userId = await resolveUserId();
      if (!userId) throw new Error('ID pengguna tidak ditemukan.');

      const result = await apiFetch(`/users/${userId}/collection`, {
        method: 'POST',
        body: JSON.stringify({ media_id: Number(mediaId) }),
      });

      showToast(result?.message || 'Konten ditambahkan ke koleksi Anda.', 'success');
    } catch (err) {
      if (err.status === 409) {
        showToast(err.message || 'Media sudah ada di koleksi Anda.', 'info');
      } else {
        showToast(err.message || 'Gagal menyimpan ke koleksi.', 'error');
      }
    } finally {
      if (triggerBtn) triggerBtn.disabled = false;
    }
  }

  async function loadUserCollection() {
    if (!collectionModal) return;

    hideAlert(collectionAlert);
    collectionLoading.classList.remove('hidden');
    collectionEmpty.classList.add('hidden');
    collectionList.classList.add('hidden');
    collectionList.innerHTML = '';

    try {
      const userId = await resolveUserId();
      if (!userId) throw new Error('ID pengguna tidak ditemukan.');

      const response = await apiFetch(`/users/${userId}/collection`, { method: 'GET' });
      const items = Array.isArray(response?.data?.collection) ? response.data.collection : [];

      if (items.length === 0) {
        collectionEmpty.classList.remove('hidden');
        return;
      }

      collectionList.innerHTML = items.map((item) => {
        const thumb = item.thumbnail_url
          ? `<img src="${escapeHtml(item.thumbnail_url)}" alt="${escapeHtml(item.title)}" class="w-16 h-12 object-cover rounded-lg border border-slate-700 flex-shrink-0">`
          : `<div class="w-16 h-12 rounded-lg bg-slate-800 border border-slate-700 flex items-center justify-center text-slate-500 flex-shrink-0"><i class="fa-regular fa-image"></i></div>`;

        return `
          <div class="flex items-center justify-between gap-3 p-3 rounded-xl bg-[#0B0F19] border border-[#1F293D]">
            <div class="flex items-center gap-3 min-w-0">
              ${thumb}
              <div class="min-w-0">
                <p class="text-sm font-semibold text-white truncate">${escapeHtml(item.title)}</p>
                <p class="text-xs text-slate-400 truncate">${escapeHtml(item.type)} &bull; ${escapeHtml(item.genre)}</p>
              </div>
            </div>
            <button type="button" data-remove-id="${escapeHtml(item.id)}" class="px-3 py-1.5 rounded-lg text-xs font-medium bg-rose-500/15 hover:bg-rose-600 text-rose-300 hover:text-white border border-rose-500/30 transition-colors cursor-pointer flex-shrink-0">
              Hapus
            </button>
          </div>
        `;
      }).join('');

      collectionList.classList.remove('hidden');
    } catch (err) {
      showAlert(collectionAlert, err.message || 'Gagal memuat koleksi.', 'error');
    } finally {
      collectionLoading.classList.add('hidden');
    }
  }

  function openCollectionModal() {
    if (!collectionModal) return;
    collectionModal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
    loadUserCollection();
  }

  function closeCollectionModal() {
    if (!collectionModal) return;
    collectionModal.classList.add('hidden');
    if (!homeDetailModal || homeDetailModal.classList.contains('hidden')) {
      document.body.classList.remove('overflow-hidden');
    }
  }

  async function removeFromCollection(mediaId) {
    try {
      const userId = await resolveUserId();
      if (!userId) return;

      const result = await apiFetch(`/users/${userId}/collection/${mediaId}`, { method: 'DELETE' });
      showToast(result?.message || 'Dihapus dari koleksi.', 'success');
      await loadUserCollection();
    } catch (err) {
      showAlert(collectionAlert, err.message || 'Gagal menghapus dari koleksi.', 'error');
    }
  }

  // Event listeners
  if (homeSearchForm) {
    homeSearchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      loadHomeCatalog(homeSearchInput.value);
    });
  }

  if (homeResetSearchBtn) {
    homeResetSearchBtn.addEventListener('click', () => {
      homeSearchInput.value = '';
      activeTypeFilter = 'Semua';
      loadHomeCatalog('');
    });
  }

  if (homeRefreshBtn) {
    homeRefreshBtn.addEventListener('click', () => {
      loadHomeCatalog(homeSearchInput ? homeSearchInput.value : '');
    });
  }

  if (homeTypeFilters) {
    homeTypeFilters.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-filter-type]');
      if (!btn) return;
      activeTypeFilter = btn.dataset.filterType;
      renderTypeFilters();
      renderMediaGrid();
    });
  }

  if (homeMediaGrid) {
    homeMediaGrid.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      const item = allMediaItems.find((m) => Number(m.id) === id);
      if (!item) return;

      if (btn.dataset.action === 'detail') {
        openDetailModal(item);
      } else if (btn.dataset.action === 'save') {
        saveToCollection(item.id, btn);
      }
    });
  }

  if (homeCloseDetailBtn) homeCloseDetailBtn.addEventListener('click', closeDetailModal);
  if (homeDetailModal) {
    homeDetailModal.addEventListener('click', (event) => {
      if (event.target === homeDetailModal) closeDetailModal();
    });
  }
  if (homeModalSaveBtn) {
    homeModalSaveBtn.addEventListener('click', () => {
      if (activeDetailItem) saveToCollection(activeDetailItem.id, homeModalSaveBtn);
    });
  }

  if (navCollectionBtn) navCollectionBtn.addEventListener('click', openCollectionModal);
  if (mobileCollectionBtn) mobileCollectionBtn.addEventListener('click', openCollectionModal);
  if (closeCollectionModalBtn) closeCollectionModalBtn.addEventListener('click', closeCollectionModal);
  if (collectionModal) {
    collectionModal.addEventListener('click', (event) => {
      if (event.target === collectionModal) closeCollectionModal();
    });
  }
  if (collectionList) {
    collectionList.addEventListener('click', (event) => {
      const btn = event.target.closest('button[data-remove-id]');
      if (!btn) return;
      removeFromCollection(btn.dataset.removeId);
    });
  }

  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape') {
      closeDetailModal();
      closeCollectionModal();
    }
  });

  loadHomeCatalog('');
})();
