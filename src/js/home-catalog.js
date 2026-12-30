(function () {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  const homeCreatorLink = document.getElementById('homeCreatorLink');
  if (token && userRole === 'creator' && homeCreatorLink) {
    homeCreatorLink.classList.remove('hidden');
  }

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

  let allMediaItems = [];
  let savedIds = new Set();
  let activeTypeFilter = 'all';

  const detailModal = createDetailModalController({
    onToggleSave: async (item, isCurrentlySaved) => {
      return await performToggleSave(item.id, isCurrentlySaved);
    },
  });

  function renderTypeFilters() {
    if (!homeTypeFilters) return;
    const uniqueTypes = getUniqueNormalizedTypes(allMediaItems);
    const pills = [{ key: 'all', label: 'Semua' }, ...uniqueTypes];

    if (!pills.some((p) => p.key === activeTypeFilter)) {
      activeTypeFilter = 'all';
    }

    homeTypeFilters.innerHTML = pills.map((pill) => {
      const isActive = activeTypeFilter === pill.key;
      const cls = isActive
        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-950/50'
        : 'bg-[#141926] text-slate-300 hover:bg-[#1E2538] hover:text-white';
      return `<button type="button" data-filter-type="${escapeHtml(pill.key)}" class="${cls} px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap">${escapeHtml(pill.label)}</button>`;
    }).join('');
  }

  function renderMediaGrid() {
    if (!homeMediaGrid || !homeCatalogEmpty || !homeMediaCount) return;

    const filtered = activeTypeFilter === 'all'
      ? allMediaItems
      : allMediaItems.filter((item) => normalizeTypeKey(item.type) === activeTypeFilter);

    homeMediaCount.textContent = `${filtered.length} konten`;

    if (filtered.length === 0) {
      homeMediaGrid.classList.add('hidden');
      homeMediaGrid.innerHTML = '';
      const q = homeSearchInput ? homeSearchInput.value.trim() : '';
      homeCatalogEmpty.textContent = q
        ? `Tidak ada konten yang cocok dengan kata kunci "${q}".`
        : 'Belum ada konten media pada filter ini.';
      homeCatalogEmpty.classList.remove('hidden');
      refreshIcons();
      return;
    }

    homeCatalogEmpty.classList.add('hidden');
    homeMediaGrid.innerHTML = filtered
      .map((item) => buildMediaCardHtml(item, savedIds.has(Number(item.id))))
      .join('');
    homeMediaGrid.classList.remove('hidden');
    refreshIcons();
  }

  async function performToggleSave(mediaId, isCurrentlySaved) {
    const numericId = Number(mediaId);
    try {
      const result = await toggleSavedMedia(numericId, isCurrentlySaved);
      if (result.redirected) return undefined;

      if (result.saved) {
        savedIds.add(numericId);
        showToast(result.message, 'success');
      } else {
        savedIds.delete(numericId);
        showToast(result.message, 'info');
      }

      const cardEl = homeMediaGrid.querySelector(`article[data-card-id="${numericId}"]`);
      animateBookmarkElements(cardEl, result.saved);
      return result.saved;
    } catch (err) {
      if (err.status === 409) {
        savedIds.add(numericId);
        const cardEl = homeMediaGrid.querySelector(`article[data-card-id="${numericId}"]`);
        animateBookmarkElements(cardEl, true);
        showToast('Media sudah ada di koleksi Anda.', 'info');
        return true;
      }
      showToast(err.message || 'Gagal memperbarui koleksi.', 'error');
      return undefined;
    }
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
      const [mediaRes, fetchedSavedIds] = await Promise.all([
        apiFetch(endpoint, { method: 'GET' }),
        fetchSavedMediaIds(),
      ]);
      allMediaItems = Array.isArray(mediaRes?.data) ? mediaRes.data : [];
      savedIds = fetchedSavedIds;
      renderTypeFilters();
      renderMediaGrid();
    } catch (err) {
      allMediaItems = [];
      if (homeMediaCount) homeMediaCount.textContent = '0 konten';
      showAlert(homeCatalogAlert, err.message || 'Gagal memuat katalog media dari API.', 'error');
    } finally {
      homeCatalogLoading.classList.add('hidden');
    }
  }

  if (homeSearchForm) {
    homeSearchForm.addEventListener('submit', (event) => {
      event.preventDefault();
      loadHomeCatalog(homeSearchInput.value);
    });
  }

  if (homeResetSearchBtn) {
    homeResetSearchBtn.addEventListener('click', () => {
      homeSearchInput.value = '';
      activeTypeFilter = 'all';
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
    homeMediaGrid.addEventListener('click', async (event) => {
      const btn = event.target.closest('button[data-action]');
      if (!btn) return;
      const id = Number(btn.dataset.id);
      const item = allMediaItems.find((m) => Number(m.id) === id);
      if (!item) return;

      if (btn.dataset.action === 'detail') {
        detailModal.open(item, savedIds.has(id));
      } else if (btn.dataset.action === 'toggle-save') {
        btn.disabled = true;
        try {
          await performToggleSave(id, savedIds.has(id));
        } finally {
          btn.disabled = false;
        }
      }
    });
  }

  loadHomeCatalog('');
})();
