(function () {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  const userName = localStorage.getItem('userName');

  // Route Guard: wajib login & role creator
  if (!token) {
    const msg = 'Silakan login terlebih dahulu untuk mengakses Creator Studio.';
    sessionStorage.setItem('authNotice', msg);
    alert(msg);
    window.location.replace('./login.html');
    return;
  }

  if (userRole !== 'creator') {
    const msg = 'Akses ditolak. Halaman Creator Studio hanya dapat diakses oleh role creator.';
    sessionStorage.setItem('authNotice', msg);
    alert(msg);
    window.location.replace('./login.html');
    return;
  }

  const studioContent = document.getElementById('studioContent');
  const studioUserLabel = document.getElementById('studioUserLabel');
  const studioMobileUserLabel = document.getElementById('studioMobileUserLabel');
  const studioLogoutBtn = document.getElementById('studioLogoutBtn');
  const studioMobileLogoutBtn = document.getElementById('studioMobileLogoutBtn');
  const studioMobileMenuBtn = document.getElementById('studioMobileMenuBtn');
  const studioMobileMenu = document.getElementById('studioMobileMenu');
  const studioMobileMenuIcon = document.getElementById('studioMobileMenuIcon');
  const studioAlert = document.getElementById('studioAlert');

  const statTotal = document.getElementById('statTotal');
  const statWithCover = document.getElementById('statWithCover');
  const statTypes = document.getElementById('statTypes');

  const formHeading = document.getElementById('formHeading');
  const formModeBadge = document.getElementById('formModeBadge');
  const mediaForm = document.getElementById('mediaForm');
  const typeSelect = document.getElementById('type');
  const thumbnailInput = document.getElementById('thumbnail');
  const coverPreviewImg = document.getElementById('coverPreviewImg');
  const coverPlaceholder = document.getElementById('coverPlaceholder');
  const coverFileName = document.getElementById('coverFileName');
  const clearFileBtn = document.getElementById('clearFileBtn');
  const resetFormBtn = document.getElementById('resetFormBtn');
  const submitMediaBtn = document.getElementById('submitMediaBtn');
  const submitMediaIcon = document.getElementById('submitMediaIcon');
  const submitMediaText = document.getElementById('submitMediaText');
  const cancelEditBtn = document.getElementById('cancelEditBtn');

  const tableCountBadge = document.getElementById('tableCountBadge');
  const studioSearchInput = document.getElementById('studioSearchInput');
  const studioTypeFilter = document.getElementById('studioTypeFilter');
  const refreshBtn = document.getElementById('refreshBtn');
  const tableLoading = document.getElementById('tableLoading');
  const tableEmpty = document.getElementById('tableEmpty');
  const tableWrapper = document.getElementById('tableWrapper');
  const mediaTableBody = document.getElementById('mediaTableBody');

  const previewModal = document.getElementById('previewModal');
  const closePreviewBtn = document.getElementById('closePreviewBtn');
  const previewModalImg = document.getElementById('previewModalImg');
  const previewModalPlaceholder = document.getElementById('previewModalPlaceholder');
  const previewModalType = document.getElementById('previewModalType');
  const previewModalGenre = document.getElementById('previewModalGenre');
  const previewModalTitle = document.getElementById('previewModalTitle');
  const previewModalDesc = document.getElementById('previewModalDesc');
  const previewEditBtn = document.getElementById('previewEditBtn');
  const previewOpenFile = document.getElementById('previewOpenFile');

  const studioToast = document.getElementById('studioToast');
  const studioToastIcon = document.getElementById('studioToastIcon');
  const studioToastText = document.getElementById('studioToastText');

  let mediaItems = [];
  let editingId = null;
  let previewItem = null;
  let previewObjectUrl = null;
  let toastTimer = null;

  studioContent.classList.remove('hidden');

  const displayName = userName || 'Creator';
  const initial = displayName.trim().charAt(0).toUpperCase() || 'C';
  const userBadgeHtml = `
    <span class="w-7 h-7 rounded-full bg-gradient-to-tr from-indigo-600 to-pink-500 text-white text-xs font-bold flex items-center justify-center flex-shrink-0">${escapeHtml(initial)}</span>
    <span class="text-sm font-medium text-slate-200 max-w-[120px] truncate">${escapeHtml(displayName)}</span>
    <span class="px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded-full border bg-pink-500/20 text-pink-300 border-pink-500/30">${escapeHtml(userRole)}</span>
  `;
  studioUserLabel.innerHTML = userBadgeHtml;
  studioMobileUserLabel.innerHTML = userBadgeHtml;

  function showToast(message, type = 'success') {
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
    studioToast.className = `fixed bottom-5 right-5 z-[60] max-w-sm px-4 py-3 rounded-xl border shadow-2xl backdrop-blur-md flex items-center gap-2.5 text-sm ${palette[type] || palette.info}`;
    studioToastIcon.className = icons[type] || icons.info;
    studioToastText.textContent = message;

    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => {
      studioToast.classList.add('hidden');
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

  function revokeObjectUrl() {
    if (previewObjectUrl) {
      URL.revokeObjectURL(previewObjectUrl);
      previewObjectUrl = null;
    }
  }

  function showCoverPreview(src, labelText, showClear) {
    if (src) {
      coverPreviewImg.src = src;
      coverPreviewImg.classList.remove('hidden');
      coverPlaceholder.classList.add('hidden');
    } else {
      coverPreviewImg.src = '';
      coverPreviewImg.classList.add('hidden');
      coverPlaceholder.classList.remove('hidden');
    }
    coverFileName.textContent = labelText || 'Belum ada file dipilih.';
    clearFileBtn.classList.toggle('hidden', !showClear);
  }

  function setSelectValueRobust(value) {
    const target = String(value || '').trim();
    if (!target) {
      typeSelect.value = '';
      return;
    }

    const options = Array.from(typeSelect.options);
    const exactMatch = options.find((opt) => opt.value === target);
    if (exactMatch) {
      typeSelect.value = exactMatch.value;
      return;
    }

    const ciMatch = options.find((opt) => opt.value.toLowerCase() === target.toLowerCase());
    if (ciMatch) {
      typeSelect.value = ciMatch.value;
      return;
    }

    const customOpt = document.createElement('option');
    customOpt.value = target;
    customOpt.textContent = target;
    customOpt.dataset.custom = 'true';
    typeSelect.appendChild(customOpt);
    typeSelect.value = target;
  }

  function clearCustomTypeOptions() {
    Array.from(typeSelect.querySelectorAll('option[data-custom="true"]')).forEach((el) => el.remove());
  }

  function setSubmitLoading(isLoading) {
    submitMediaBtn.disabled = isLoading;
    if (isLoading) {
      submitMediaIcon.className = 'fa-solid fa-spinner fa-spin text-xs';
      submitMediaText.textContent = editingId !== null ? 'Memperbarui...' : 'Menyimpan...';
    } else if (editingId !== null) {
      submitMediaIcon.className = 'fa-solid fa-floppy-disk text-xs';
      submitMediaText.textContent = 'Simpan Perubahan';
    } else {
      submitMediaIcon.className = 'fa-solid fa-plus text-xs';
      submitMediaText.textContent = 'Tambah Konten';
    }
  }

  function setCreateMode() {
    editingId = null;
    revokeObjectUrl();
    clearCustomTypeOptions();
    mediaForm.reset();
    clearFieldErrors(mediaForm);
    formHeading.textContent = 'Tambah Konten Baru';
    formModeBadge.textContent = 'Mode Tambah';
    formModeBadge.className = 'px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-indigo-500/15 text-indigo-300 border border-indigo-500/25';
    cancelEditBtn.classList.add('hidden');
    showCoverPreview('', 'Belum ada file dipilih.', false);
    setSubmitLoading(false);
  }

  function setEditMode(item) {
    editingId = item.id;
    revokeObjectUrl();
    clearCustomTypeOptions();
    clearFieldErrors(mediaForm);
    hideAlert(studioAlert);

    mediaForm.title.value = item.title || '';
    setSelectValueRobust(item.type);
    mediaForm.genre.value = item.genre || '';
    mediaForm.description.value = item.description || '';
    thumbnailInput.value = '';

    formHeading.textContent = `Edit Konten`;
    formModeBadge.textContent = `Mode Edit #${item.id}`;
    formModeBadge.className = 'px-2.5 py-0.5 text-[11px] font-semibold rounded-full bg-amber-500/15 text-amber-300 border border-amber-500/30';
    cancelEditBtn.classList.remove('hidden');
    setSubmitLoading(false);

    if (item.thumbnail_url) {
      showCoverPreview(item.thumbnail_url, 'Cover saat ini (pilih file baru untuk mengganti).', false);
    } else {
      showCoverPreview('', 'Belum ada cover. Pilih file jika ingin menambahkan.', false);
    }

    mediaForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function updateStatsAndFilterOptions() {
    const total = mediaItems.length;
    const withCover = mediaItems.filter((item) => Boolean(item.thumbnail_url)).length;
    const types = Array.from(new Set(mediaItems.map((m) => String(m.type || '').trim()).filter(Boolean)));

    statTotal.textContent = String(total);
    statWithCover.textContent = String(withCover);
    statTypes.textContent = String(types.length);

    const prevFilter = studioTypeFilter.value || 'Semua';
    studioTypeFilter.innerHTML = `<option value="Semua">Semua Tipe</option>` +
      types.map((t) => `<option value="${escapeHtml(t)}">${escapeHtml(t)}</option>`).join('');
    if (types.includes(prevFilter)) {
      studioTypeFilter.value = prevFilter;
    } else {
      studioTypeFilter.value = 'Semua';
    }
  }

  function renderStudioTable() {
    const query = studioSearchInput.value.trim().toLowerCase();
    const selectedType = studioTypeFilter.value || 'Semua';

    const filtered = mediaItems.filter((item) => {
      const matchType = selectedType === 'Semua' || String(item.type || '').trim() === selectedType;
      const matchQuery =
        !query ||
        String(item.title || '').toLowerCase().includes(query) ||
        String(item.genre || '').toLowerCase().includes(query) ||
        String(item.description || '').toLowerCase().includes(query);
      return matchType && matchQuery;
    });

    tableCountBadge.textContent = `${filtered.length} item`;

    if (filtered.length === 0) {
      tableWrapper.classList.add('hidden');
      tableEmpty.classList.remove('hidden');
      mediaTableBody.innerHTML = '';
      return;
    }

    tableEmpty.classList.add('hidden');
    mediaTableBody.innerHTML = filtered.map((item) => {
      const badgeCls = getTypeBadgeClass(item.type);
      const thumbCell = item.thumbnail_url
        ? `<button type="button" data-action="preview" data-id="${escapeHtml(item.id)}" class="block rounded-lg overflow-hidden border border-slate-700 hover:border-indigo-400 transition-colors cursor-pointer" title="Lihat preview">
             <img src="${escapeHtml(item.thumbnail_url)}" alt="${escapeHtml(item.title)}" class="w-16 h-11 object-cover block">
           </button>`
        : `<button type="button" data-action="preview" data-id="${escapeHtml(item.id)}" class="w-16 h-11 rounded-lg bg-slate-800/80 border border-slate-700/70 flex items-center justify-center text-slate-500 hover:text-slate-300 text-xs cursor-pointer" title="Tidak ada cover">
             <i class="fa-regular fa-image"></i>
           </button>`;

      const descText = item.description ? escapeHtml(item.description) : '-';

      return `
        <tr class="hover:bg-slate-800/40 transition-colors">
          <td class="px-4 py-3 text-slate-400 font-mono text-xs whitespace-nowrap">#${escapeHtml(item.id)}</td>
          <td class="px-4 py-3 whitespace-nowrap">${thumbCell}</td>
          <td class="px-4 py-3 font-semibold text-white max-w-[200px] truncate" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</td>
          <td class="px-4 py-3 whitespace-nowrap">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-semibold border ${badgeCls}">${escapeHtml(item.type)}</span>
          </td>
          <td class="px-4 py-3 text-slate-300 whitespace-nowrap">${escapeHtml(item.genre)}</td>
          <td class="px-4 py-3 text-slate-400 max-w-xs line-clamp-2">${descText}</td>
          <td class="px-4 py-3 whitespace-nowrap text-right">
            <div class="inline-flex items-center gap-1.5">
              <button type="button" data-action="preview" data-id="${escapeHtml(item.id)}" title="Lihat Detail"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-indigo-500/15 hover:bg-indigo-600 text-indigo-300 hover:text-white border border-indigo-500/30 transition-colors cursor-pointer">
                <i class="fa-solid fa-eye text-[10px]"></i>
                <span class="hidden sm:inline">Lihat</span>
              </button>
              <button type="button" data-action="edit" data-id="${escapeHtml(item.id)}" title="Edit Konten"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 transition-colors cursor-pointer">
                <i class="fa-solid fa-pen text-[10px]"></i>
                <span class="hidden sm:inline">Edit</span>
              </button>
              <button type="button" data-action="delete" data-id="${escapeHtml(item.id)}" title="Hapus Konten"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium bg-rose-600/90 hover:bg-rose-500 text-white transition-colors cursor-pointer">
                <i class="fa-solid fa-trash text-[10px]"></i>
                <span class="hidden sm:inline">Hapus</span>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tableWrapper.classList.remove('hidden');
  }

  function openPreviewModal(item) {
    previewItem = item;
    if (item.thumbnail_url) {
      previewModalImg.src = item.thumbnail_url;
      previewModalImg.alt = item.title;
      previewModalImg.classList.remove('hidden');
      previewModalPlaceholder.classList.add('hidden');
      previewOpenFile.href = item.thumbnail_url;
      previewOpenFile.classList.remove('hidden');
    } else {
      previewModalImg.src = '';
      previewModalImg.classList.add('hidden');
      previewModalPlaceholder.classList.remove('hidden');
      previewOpenFile.classList.add('hidden');
    }

    previewModalType.textContent = item.type || '-';
    previewModalType.className = `px-2.5 py-0.5 text-xs font-semibold rounded-md border ${getTypeBadgeClass(item.type)}`;
    previewModalGenre.textContent = item.genre || '-';
    previewModalTitle.textContent = item.title || '-';
    previewModalDesc.textContent = item.description || 'Belum ada deskripsi.';

    previewModal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }

  function closePreviewModal() {
    previewModal.classList.add('hidden');
    previewItem = null;
    document.body.classList.remove('overflow-hidden');
  }

  function handleStudioError(err, fallbackMessage) {
    if (err.status === 401) {
      showAlert(studioAlert, err.message || 'Sesi Anda telah berakhir (401).', 'error');
      return;
    }
    if (err.status === 403) {
      showAlert(studioAlert, err.message || 'Akses ditolak (403 Forbidden). Hanya role creator yang diizinkan.', 'error');
      return;
    }
    if (err.status === 422 && err.errors) {
      renderFieldErrors(err.errors, mediaForm);
      showAlert(studioAlert, err.message || 'Periksa kembali data yang Anda masukkan.', 'error');
      return;
    }
    showAlert(studioAlert, err.message || fallbackMessage, 'error');
  }

  async function loadStudioMedia() {
    tableLoading.classList.remove('hidden');
    tableEmpty.classList.add('hidden');
    tableWrapper.classList.add('hidden');

    try {
      const response = await apiFetch('/creator-studio/media', { method: 'GET' });
      mediaItems = Array.isArray(response?.data) ? response.data : [];
      updateStatsAndFilterOptions();
      renderStudioTable();
    } catch (err) {
      handleStudioError(err, 'Gagal memuat daftar konten.');
    } finally {
      tableLoading.classList.add('hidden');
    }
  }

  async function handleFormSubmit(event) {
    event.preventDefault();

    clearFieldErrors(mediaForm);
    hideAlert(studioAlert);

    const formData = new FormData();
    formData.append('title', mediaForm.title.value.trim());
    formData.append('type', typeSelect.value.trim());
    formData.append('genre', mediaForm.genre.value.trim());
    formData.append('description', mediaForm.description.value.trim());

    const thumbnailFile = thumbnailInput.files[0];
    if (thumbnailFile) {
      formData.append('thumbnail', thumbnailFile);
    }

    const isEditing = editingId !== null;
    let endpoint = '/creator-studio/media';

    if (isEditing) {
      formData.append('_method', 'PUT');
      endpoint = `/creator-studio/media/${editingId}`;
    }

    setSubmitLoading(true);

    try {
      await apiFetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      setCreateMode();
      const msg = isEditing
        ? 'Konten berhasil diperbarui & tersinkron ke Beranda.'
        : 'Konten baru ditambahkan & langsung tampil di Beranda.';
      showAlert(studioAlert, msg, 'success');
      showToast(msg, 'success');
      await loadStudioMedia();
    } catch (err) {
      handleStudioError(err, isEditing ? 'Gagal memperbarui konten.' : 'Gagal menambahkan konten.');
    } finally {
      setSubmitLoading(false);
    }
  }

  async function handleDelete(item) {
    if (!confirm(`Yakin ingin menghapus konten "${item.title}"?`)) {
      return;
    }

    hideAlert(studioAlert);

    try {
      const response = await apiFetch(`/creator-studio/media/${item.id}`, {
        method: 'DELETE',
      });

      if (editingId === item.id) {
        setCreateMode();
      }

      const msg = response?.message || 'Konten berhasil dihapus.';
      showAlert(studioAlert, msg, 'success');
      showToast(msg, 'success');
      await loadStudioMedia();
    } catch (err) {
      handleStudioError(err, 'Gagal menghapus konten.');
    }
  }

  async function handleLogout(button) {
    if (button) {
      button.disabled = true;
      button.innerHTML = '<i class="fa-solid fa-spinner fa-spin text-[11px]"></i><span>Keluar...</span>';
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

  // Live file preview
  thumbnailInput.addEventListener('change', () => {
    revokeObjectUrl();
    const file = thumbnailInput.files[0];
    if (!file) {
      if (editingId !== null) {
        const currentItem = mediaItems.find((m) => Number(m.id) === Number(editingId));
        if (currentItem?.thumbnail_url) {
          showCoverPreview(currentItem.thumbnail_url, 'Cover saat ini (pilih file baru untuk mengganti).', false);
          return;
        }
      }
      showCoverPreview('', 'Belum ada file dipilih.', false);
      return;
    }

    previewObjectUrl = URL.createObjectURL(file);
    showCoverPreview(previewObjectUrl, `${file.name} (${(file.size / 1024).toFixed(0)} KB)`, true);
  });

  clearFileBtn.addEventListener('click', () => {
    thumbnailInput.value = '';
    revokeObjectUrl();
    if (editingId !== null) {
      const currentItem = mediaItems.find((m) => Number(m.id) === Number(editingId));
      if (currentItem?.thumbnail_url) {
        showCoverPreview(currentItem.thumbnail_url, 'Cover saat ini (pilih file baru untuk mengganti).', false);
        return;
      }
    }
    showCoverPreview('', 'Belum ada file dipilih.', false);
  });

  resetFormBtn.addEventListener('click', () => {
    setCreateMode();
    hideAlert(studioAlert);
  });

  cancelEditBtn.addEventListener('click', () => {
    setCreateMode();
    hideAlert(studioAlert);
  });

  mediaForm.addEventListener('submit', handleFormSubmit);
  studioSearchInput.addEventListener('input', renderStudioTable);
  studioTypeFilter.addEventListener('change', renderStudioTable);
  refreshBtn.addEventListener('click', loadStudioMedia);

  studioLogoutBtn.addEventListener('click', () => handleLogout(studioLogoutBtn));
  studioMobileLogoutBtn.addEventListener('click', () => handleLogout(studioMobileLogoutBtn));

  if (studioMobileMenuBtn && studioMobileMenu) {
    studioMobileMenuBtn.addEventListener('click', () => {
      studioMobileMenu.classList.toggle('hidden');
      studioMobileMenuIcon.classList.toggle('fa-bars');
      studioMobileMenuIcon.classList.toggle('fa-xmark');
    });
  }

  mediaTableBody.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const id = Number(button.dataset.id);
    const item = mediaItems.find((m) => Number(m.id) === id);
    if (!item) return;

    if (button.dataset.action === 'preview') {
      openPreviewModal(item);
    } else if (button.dataset.action === 'edit') {
      setEditMode(item);
    } else if (button.dataset.action === 'delete') {
      handleDelete(item);
    }
  });

  closePreviewBtn.addEventListener('click', closePreviewModal);
  previewModal.addEventListener('click', (event) => {
    if (event.target === previewModal) closePreviewModal();
  });
  previewEditBtn.addEventListener('click', () => {
    if (!previewItem) return;
    const item = previewItem;
    closePreviewModal();
    setEditMode(item);
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !previewModal.classList.contains('hidden')) {
      closePreviewModal();
    }
  });

  loadStudioMedia();
})();
