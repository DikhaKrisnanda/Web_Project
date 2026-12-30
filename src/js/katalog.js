(function () {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

  const creatorLink = document.getElementById('katalogCreatorLink');
  const koleksiLink = document.getElementById('katalogKoleksiLink');
  if (token && userRole === 'creator' && creatorLink) creatorLink.classList.remove('hidden');
  if (token && koleksiLink) koleksiLink.classList.remove('hidden');

  const searchForm = document.getElementById('katalogSearchForm');
  const searchInput = document.getElementById('katalogSearchInput');
  const resetBtn = document.getElementById('katalogResetBtn');
  const sortSelect = document.getElementById('katalogSortSelect');
  const refreshBtn = document.getElementById('katalogRefreshBtn');
  const typeFiltersEl = document.getElementById('katalogTypeFilters');
  const countEl = document.getElementById('katalogCount');
  const alertEl = document.getElementById('katalogAlert');
  const loadingEl = document.getElementById('katalogLoading');
  const emptyEl = document.getElementById('katalogEmpty');
  const emptyTextEl = document.getElementById('katalogEmptyText');
  const gridEl = document.getElementById('katalogGrid');

  let allItems = [];
  let savedIds = new Set();
  let activeType = 'all';

  const detailModal = createDetailModalController({
    onToggleSave: async (item, isCurrentlySaved) => {
      return await performToggleSave(item.id, isCurrentlySaved);
    },
  });

  function renderTypeFilters() {
    const types = getUniqueNormalizedTypes(allItems);
    const pills = [{ key: 'all', label: 'Semua' }, ...types];
    if (!pills.some((p) => p.key === activeType)) activeType = 'all';

    typeFiltersEl.innerHTML = pills.map((pill) => {
      const isActive = activeType === pill.key;
      const cls = isActive
        ? 'bg-indigo-600 text-white shadow-sm shadow-indigo-950/50'
        : 'bg-[#141926] text-slate-300 hover:bg-[#1E2538] hover:text-white';
      return `<button type="button" data-filter-type="${escapeHtml(pill.key)}" class="${cls} px-3.5 py-1.5 rounded-full text-xs font-medium transition-all cursor-pointer whitespace-nowrap">${escapeHtml(pill.label)}</button>`;
    }).join('');
  }

  function renderGrid() {
    let filtered = activeType === 'all'
      ? [...allItems]
      : allItems.filter((item) => normalizeTypeKey(item.type) === activeType);

    const sortMode = sortSelect.value;
    if (sortMode === 'title-asc') {
      filtered.sort((a, b) => String(a.title || '').localeCompare(String(b.title || '')));
    } else if (sortMode === 'title-desc') {
      filtered.sort((a, b) => String(b.title || '').localeCompare(String(a.title || '')));
    } else {
      filtered.sort((a, b) => Number(b.id) - Number(a.id));
    }

    countEl.textContent = `${filtered.length} konten`;

    if (filtered.length === 0) {
      gridEl.classList.add('hidden');
      gridEl.innerHTML = '';
      const q = searchInput.value.trim();
      emptyTextEl.textContent = q
        ? `Tidak ada media yang cocok dengan pencarian "${q}".`
        : 'Belum ada media pada kategori ini.';
      emptyEl.classList.remove('hidden');
      refreshIcons();
      return;
    }

    emptyEl.classList.add('hidden');
    gridEl.innerHTML = filtered
      .map((item) => buildMediaCardHtml(item, savedIds.has(Number(item.id))))
      .join('');
    gridEl.classList.remove('hidden');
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

      const cardEl = gridEl.querySelector(`article[data-card-id="${numericId}"]`);
      animateBookmarkElements(cardEl, result.saved);
      return result.saved;
    } catch (err) {
      if (err.status === 409) {
        savedIds.add(numericId);
        const cardEl = gridEl.querySelector(`article[data-card-id="${numericId}"]`);
        animateBookmarkElements(cardEl, true);
        showToast('Media sudah ada di koleksi Anda.', 'info');
        return true;
      }
      showToast(err.message || 'Gagal memperbarui koleksi.', 'error');
      return undefined;
    }
  }

  async function loadCatalog(keyword = '') {
    hideAlert(alertEl);
    loadingEl.classList.remove('hidden');
    emptyEl.classList.add('hidden');
    gridEl.classList.add('hidden');

    const trimmed = keyword.trim();
    const endpoint = trimmed ? `/media?title=${encodeURIComponent(trimmed)}` : '/media';
    resetBtn.classList.toggle('hidden', !trimmed);

    try {
      const [mediaRes, fetchedSavedIds] = await Promise.all([
        apiFetch(endpoint, { method: 'GET' }),
        fetchSavedMediaIds(),
      ]);
      allItems = Array.isArray(mediaRes?.data) ? mediaRes.data : [];
      savedIds = fetchedSavedIds;
      renderTypeFilters();
      renderGrid();
    } catch (err) {
      allItems = [];
      countEl.textContent = '0 konten';
      showAlert(alertEl, err.message || 'Gagal memuat katalog media.', 'error');
    } finally {
      loadingEl.classList.add('hidden');
    }
  }

  searchForm.addEventListener('submit', (event) => {
    event.preventDefault();
    loadCatalog(searchInput.value);
  });

  resetBtn.addEventListener('click', () => {
    searchInput.value = '';
    activeType = 'all';
    sortSelect.value = 'newest';
    loadCatalog('');
  });

  sortSelect.addEventListener('change', renderGrid);
  refreshBtn.addEventListener('click', () => loadCatalog(searchInput.value));

  typeFiltersEl.addEventListener('click', (event) => {
    const btn = event.target.closest('button[data-filter-type]');
    if (!btn) return;
    activeType = btn.dataset.filterType;
    renderTypeFilters();
    renderGrid();
  });

  gridEl.addEventListener('click', async (event) => {
    const btn = event.target.closest('button[data-action]');
    if (!btn) return;

    const id = Number(btn.dataset.id);
    const item = allItems.find((m) => Number(m.id) === id);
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

  const urlParams = new URLSearchParams(window.location.search);
  const initialQuery = urlParams.get('q') || '';
  if (initialQuery) {
    searchInput.value = initialQuery;
  }
  loadCatalog(initialQuery);
})();
