(function () {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');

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

  let mediaItems = [];
  let editingId = null;
  let previewItem = null;
  let previewObjectUrl = null;

  studioContent.classList.remove('hidden');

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
      submitMediaBtn.innerHTML = `<i data-lucide="loader-2" class="w-4 h-4 animate-spin"></i><span>${editingId !== null ? 'Memperbarui...' : 'Menyimpan...'}</span>`;
    } else if (editingId !== null) {
      submitMediaBtn.innerHTML = '<i data-lucide="save" class="w-4 h-4"></i><span>Simpan Perubahan</span>';
    } else {
      submitMediaBtn.innerHTML = '<i data-lucide="plus" class="w-4 h-4"></i><span>Tambah Konten</span>';
    }
    refreshIcons();
  }

  function setCreateMode() {
    editingId = null;
    revokeObjectUrl();
    clearCustomTypeOptions();
    mediaForm.reset();
    clearFieldErrors(mediaForm);
    formHeading.textContent = 'Tambah Konten Baru';
    formModeBadge.textContent = 'Tambah';
    formModeBadge.className = 'px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-white/[0.06] text-slate-300';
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

    formHeading.textContent = 'Edit Konten';
    formModeBadge.textContent = `Edit #${item.id}`;
    formModeBadge.className = 'px-2.5 py-0.5 text-[11px] font-medium rounded-full bg-indigo-500/20 text-indigo-300';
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
    const types = getUniqueNormalizedTypes(mediaItems);

    statTotal.textContent = String(total);
    statWithCover.textContent = String(withCover);
    statTypes.textContent = String(types.length);

    const prevFilter = studioTypeFilter.value || 'all';
    studioTypeFilter.innerHTML = `<option value="all">Semua Tipe</option>` +
      types.map((t) => `<option value="${escapeHtml(t.key)}">${escapeHtml(t.label)}</option>`).join('');
    studioTypeFilter.value = types.some((t) => t.key === prevFilter) ? prevFilter : 'all';
  }

  function renderStudioTable() {
    const query = studioSearchInput.value.trim().toLowerCase();
    const selectedType = studioTypeFilter.value || 'all';

    const filtered = mediaItems.filter((item) => {
      const matchType = selectedType === 'all' || normalizeTypeKey(item.type) === selectedType;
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
      const thumbCell = item.thumbnail_url
        ? `<button type="button" data-action="preview" data-id="${escapeHtml(item.id)}" class="block rounded-md overflow-hidden ring-1 ring-white/10 hover:ring-indigo-500/70 transition-all cursor-pointer" title="Lihat preview">
             <img src="${escapeHtml(item.thumbnail_url)}" alt="${escapeHtml(item.title)}" class="w-14 h-20 object-cover block">
           </button>`
        : `<button type="button" data-action="preview" data-id="${escapeHtml(item.id)}" class="w-14 h-20 rounded-md bg-[#141926] flex items-center justify-center text-slate-500 hover:text-slate-300 cursor-pointer" title="Tidak ada cover">
             <i data-lucide="image" class="w-4 h-4"></i>
           </button>`;

      const descText = item.description ? escapeHtml(item.description) : '-';

      return `
        <tr class="hover:bg-white/[0.03] transition-colors">
          <td class="px-4 py-3 text-slate-400 font-mono text-xs whitespace-nowrap">${escapeHtml(item.id)}</td>
          <td class="px-4 py-3 whitespace-nowrap">${thumbCell}</td>
          <td class="px-4 py-3 font-medium text-slate-100 max-w-[200px] truncate" title="${escapeHtml(item.title)}">${escapeHtml(item.title)}</td>
          <td class="px-4 py-3 whitespace-nowrap">
            <span class="inline-flex items-center px-2.5 py-0.5 rounded-full text-[11px] font-medium bg-white/[0.06] text-slate-200">${escapeHtml(getTypeLabel(item.type))}</span>
          </td>
          <td class="px-4 py-3 text-slate-300 whitespace-nowrap">${escapeHtml(item.genre)}</td>
          <td class="px-4 py-3 text-slate-400 max-w-xs line-clamp-2 text-xs leading-relaxed">${descText}</td>
          <td class="px-4 py-3 whitespace-nowrap text-right">
            <div class="inline-flex items-center gap-1.5">
              <button type="button" data-action="preview" data-id="${escapeHtml(item.id)}" title="Lihat Detail"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-slate-300 hover:text-white bg-white/[0.05] hover:bg-white/[0.1] transition-colors cursor-pointer">
                <i data-lucide="eye" class="w-3.5 h-3.5"></i>
                <span class="hidden sm:inline">Lihat</span>
              </button>
              <button type="button" data-action="edit" data-id="${escapeHtml(item.id)}" title="Edit Konten"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-indigo-300 hover:text-white bg-indigo-500/15 hover:bg-indigo-600 transition-colors cursor-pointer">
                <i data-lucide="pencil" class="w-3.5 h-3.5"></i>
                <span class="hidden sm:inline">Edit</span>
              </button>
              <button type="button" data-action="delete" data-id="${escapeHtml(item.id)}" title="Hapus Konten"
                class="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-rose-300 hover:text-white bg-rose-500/15 hover:bg-rose-600 transition-colors cursor-pointer">
                <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
                <span class="hidden sm:inline">Hapus</span>
              </button>
            </div>
          </td>
        </tr>
      `;
    }).join('');

    tableWrapper.classList.remove('hidden');
    refreshIcons();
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

    previewModalType.textContent = getTypeLabel(item.type);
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
        ? 'Konten berhasil diperbarui.'
        : 'Konten baru berhasil ditambahkan.';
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
