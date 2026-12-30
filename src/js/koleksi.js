(function () {
  const token = localStorage.getItem('token');
  if (!token) {
    const msg = 'Silakan masuk terlebih dahulu untuk membuka halaman Koleksi Saya.';
    sessionStorage.setItem('authNotice', msg);
    window.location.replace('./login.html');
    return;
  }

  const contentEl = document.getElementById('koleksiContent');
  const searchInput = document.getElementById('koleksiSearchInput');
  const typeFiltersEl = document.getElementById('koleksiTypeFilters');
  const countEl = document.getElementById('koleksiCount');
  const refreshBtn = document.getElementById('koleksiRefreshBtn');
  const alertEl = document.getElementById('koleksiAlert');
  const loadingEl = document.getElementById('koleksiLoading');
  const emptyEl = document.getElementById('koleksiEmpty');
  const emptyTitleEl = document.getElementById('koleksiEmptyTitle');
  const emptyDescEl = document.getElementById('koleksiEmptyDesc');
  const gridEl = document.getElementById('koleksiGrid');

  contentEl.classList.remove('hidden');

  let collectionItems = [];
  let activeType = 'all';

  const detailModal = createDetailModalController({
    removeMode: true,
    onToggleSave: async (item) => {
      const removed = await removeItem(item);
      return removed ? 'removed' : undefined;
    },
  });

  function renderTypeFilters() {
    const types = getUniqueNormalizedTypes(collectionItems);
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
    const query = searchInput.value.trim().toLowerCase();
    const filtered = collectionItems.filter((item) => {
      const matchType = activeType === 'all' || normalizeTypeKey(item.type) === activeType;
      const matchQuery =
        !query ||
        String(item.title || '').toLowerCase().includes(query) ||
        String(item.genre || '').toLowerCase().includes(query);
      return matchType && matchQuery;
    });

    countEl.textContent = `${filtered.length} item`;

    if (filtered.length === 0) {
      gridEl.classList.add('hidden');
      gridEl.innerHTML = '';
      if (collectionItems.length === 0) {
        emptyTitleEl.textContent = 'Koleksi masih kosong';
        emptyDescEl.textContent = 'Simpan anime, drama, manga, atau film favorit Anda dari halaman Katalog.';
      } else {
        emptyTitleEl.textContent = 'Tidak ada hasil yang cocok';
        emptyDescEl.textContent = 'Coba ubah kata kunci pencarian atau pilih filter tipe lainnya.';
      }
      emptyEl.classList.remove('hidden');
      refreshIcons();
      return;
    }

    emptyEl.classList.add('hidden');
    gridEl.innerHTML = filtered
      .map((item) => buildMediaCardHtml(item, true, { showRemoveLabel: true }))
      .join('');
    gridEl.classList.remove('hidden');
    refreshIcons();
  }

  async function removeItem(item) {
    try {
      const result = await toggleSavedMedia(item.id, true);
      if (result.redirected) return false;

      const cardEl = gridEl.querySelector(`article[data-card-id="${item.id}"]`);
      if (cardEl) {
        cardEl.classList.add('animate-fade-out-card');
        await new Promise((resolve) => setTimeout(resolve, 230));
      }

      collectionItems = collectionItems.filter((m) => Number(m.id) !== Number(item.id));
      renderTypeFilters();
      renderGrid();
      showToast(result.message || `"${item.title}" dihapus dari koleksi.`, 'info');
      return true;
    } catch (err) {
      showToast(err.message || 'Gagal menghapus media dari koleksi.', 'error');
      return false;
    }
  }

  async function loadCollection() {
    hideAlert(alertEl);
    loadingEl.classList.remove('hidden');
    emptyEl.classList.add('hidden');
    gridEl.classList.add('hidden');

    try {
      collectionItems = await fetchUserCollection();
      renderTypeFilters();
      renderGrid();
    } catch (err) {
      showAlert(alertEl, err.message || 'Gagal memuat koleksi Anda.', 'error');
    } finally {
      loadingEl.classList.add('hidden');
    }
  }

  searchInput.addEventListener('input', renderGrid);
  refreshBtn.addEventListener('click', loadCollection);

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
    const item = collectionItems.find((m) => Number(m.id) === id);
    if (!item) return;

    if (btn.dataset.action === 'detail') {
      detailModal.open(item, true);
    } else if (btn.dataset.action === 'toggle-save') {
      btn.disabled = true;
      try {
        await removeItem(item);
      } finally {
        btn.disabled = false;
      }
    }
  });

  loadCollection();
})();
