(function () {
  const token = localStorage.getItem('token');
  const userRole = localStorage.getItem('userRole');
  const userName = localStorage.getItem('userName');

  // Route Guard: hanya user login dengan role creator
  if (!token) {
    const msg = 'Silakan login terlebih dahulu untuk mengakses Creator Studio.';
    sessionStorage.setItem('authNotice', msg);
    alert(msg);
    window.location.replace('login.html');
    return;
  }

  if (userRole !== 'creator') {
    const msg = 'Akses ditolak. Halaman Creator Studio hanya dapat diakses oleh role creator.';
    sessionStorage.setItem('authNotice', msg);
    alert(msg);
    window.location.replace('login.html');
    return;
  }

  // User valid, tampilkan konten Creator Studio
  const studioContent = document.getElementById('studioContent');
  const userInfo = document.getElementById('userInfo');
  const logoutBtn = document.getElementById('logoutBtn');
  const studioAlert = document.getElementById('studioAlert');

  const formHeading = document.getElementById('formHeading');
  const mediaForm = document.getElementById('mediaForm');
  const submitMediaBtn = document.getElementById('submitMediaBtn');
  const cancelEditBtn = document.getElementById('cancelEditBtn');
  const currentThumbPreview = document.getElementById('currentThumbPreview');

  const refreshBtn = document.getElementById('refreshBtn');
  const tableLoading = document.getElementById('tableLoading');
  const tableEmpty = document.getElementById('tableEmpty');
  const tableWrapper = document.getElementById('tableWrapper');
  const mediaTableBody = document.getElementById('mediaTableBody');

  let mediaItems = [];
  let editingId = null;

  studioContent.classList.remove('hidden');
  userInfo.innerHTML = `${escapeHtml(userName || 'Creator')} <span class="role-badge creator">${escapeHtml(userRole)}</span>`;

  function setCreateMode() {
    editingId = null;
    mediaForm.reset();
    clearFieldErrors(mediaForm);
    formHeading.textContent = 'Tambah Konten Baru';
    submitMediaBtn.textContent = 'Tambah Konten';
    cancelEditBtn.classList.add('hidden');
    currentThumbPreview.innerHTML = '';
    currentThumbPreview.classList.add('hidden');
  }

  function setEditMode(item) {
    editingId = item.id;
    clearFieldErrors(mediaForm);
    hideAlert(studioAlert);

    mediaForm.title.value = item.title || '';
    mediaForm.type.value = item.type || '';
    mediaForm.genre.value = item.genre || '';
    mediaForm.description.value = item.description || '';
    mediaForm.thumbnail.value = '';

    formHeading.textContent = `Edit Konten (ID: ${item.id})`;
    submitMediaBtn.textContent = 'Simpan Perubahan';
    cancelEditBtn.classList.remove('hidden');

    if (item.thumbnail_url) {
      currentThumbPreview.innerHTML = `<img src="${escapeHtml(item.thumbnail_url)}" alt="Cover saat ini"><span>Cover saat ini (kosongkan input file jika tidak ingin mengganti)</span>`;
      currentThumbPreview.classList.remove('hidden');
    } else {
      currentThumbPreview.innerHTML = '<span>Belum ada cover. Pilih file jika ingin menambahkan.</span>';
      currentThumbPreview.classList.remove('hidden');
    }

    mediaForm.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }

  function handleStudioError(err, fallbackMessage) {
    if (err.status === 401) {
      showAlert(studioAlert, err.message || 'Sesi tidak valid atau telah berakhir (401).', 'error');
      return;
    }
    if (err.status === 403) {
      showAlert(studioAlert, err.message || 'Akses ditolak (403 Forbidden). Hanya role creator yang diizinkan.', 'error');
      return;
    }
    if (err.status === 422 && err.errors) {
      renderFieldErrors(err.errors, mediaForm);
      showAlert(studioAlert, err.message || 'Data tidak valid. Periksa kembali isian form.', 'error');
      return;
    }
    showAlert(studioAlert, err.message || fallbackMessage, 'error');
  }

  async function loadStudioMedia() {
    tableLoading.classList.remove('hidden');
    tableEmpty.classList.add('hidden');
    tableWrapper.classList.add('hidden');
    mediaTableBody.innerHTML = '';

    try {
      const response = await apiFetch('/creator-studio/media', { method: 'GET' });
      mediaItems = Array.isArray(response?.data) ? response.data : [];

      if (mediaItems.length === 0) {
        tableEmpty.classList.remove('hidden');
        return;
      }

      mediaTableBody.innerHTML = mediaItems.map((item) => {
        const thumbCell = item.thumbnail_url
          ? `<img src="${escapeHtml(item.thumbnail_url)}" alt="${escapeHtml(item.title)}" class="table-thumb">`
          : `<span style="color:#6b7280;font-style:italic;font-size:0.82rem;">Tidak ada</span>`;

        const descText = item.description ? escapeHtml(item.description) : '-';

        return `
          <tr>
            <td>${escapeHtml(item.id)}</td>
            <td>${thumbCell}</td>
            <td><strong>${escapeHtml(item.title)}</strong></td>
            <td><span class="type-badge">${escapeHtml(item.type)}</span></td>
            <td>${escapeHtml(item.genre)}</td>
            <td style="max-width:260px;">${descText}</td>
            <td>
              <div class="table-actions">
                <button type="button" class="btn btn-secondary btn-sm" data-action="edit" data-id="${escapeHtml(item.id)}">Edit</button>
                <button type="button" class="btn btn-danger btn-sm" data-action="delete" data-id="${escapeHtml(item.id)}">Hapus</button>
              </div>
            </td>
          </tr>
        `;
      }).join('');

      tableWrapper.classList.remove('hidden');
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
    formData.append('type', mediaForm.type.value.trim());
    formData.append('genre', mediaForm.genre.value.trim());
    formData.append('description', mediaForm.description.value.trim());

    const thumbnailFile = mediaForm.thumbnail.files[0];
    if (thumbnailFile) {
      formData.append('thumbnail', thumbnailFile);
    }

    const isEditing = editingId !== null;
    let endpoint = '/creator-studio/media';

    if (isEditing) {
      formData.append('_method', 'PUT');
      endpoint = `/creator-studio/media/${editingId}`;
    }

    submitMediaBtn.disabled = true;
    submitMediaBtn.textContent = isEditing ? 'Memperbarui...' : 'Menyimpan...';

    try {
      await apiFetch(endpoint, {
        method: 'POST',
        body: formData,
      });

      const successMsg = isEditing
        ? 'Konten berhasil diperbarui.'
        : 'Konten baru berhasil ditambahkan.';

      setCreateMode();
      showAlert(studioAlert, successMsg, 'success');
      await loadStudioMedia();
    } catch (err) {
      handleStudioError(err, isEditing ? 'Gagal memperbarui konten.' : 'Gagal menambahkan konten.');
    } finally {
      submitMediaBtn.disabled = false;
      submitMediaBtn.textContent = editingId !== null ? 'Simpan Perubahan' : 'Tambah Konten';
    }
  }

  async function handleDelete(item) {
    const confirmed = confirm(`Yakin ingin menghapus konten "${item.title}"?`);
    if (!confirmed) return;

    hideAlert(studioAlert);

    try {
      const response = await apiFetch(`/creator-studio/media/${item.id}`, {
        method: 'DELETE',
      });

      if (editingId === item.id) {
        setCreateMode();
      }

      showAlert(studioAlert, response?.message || 'Konten berhasil dihapus.', 'success');
      await loadStudioMedia();
    } catch (err) {
      handleStudioError(err, 'Gagal menghapus konten.');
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

  mediaForm.addEventListener('submit', handleFormSubmit);
  cancelEditBtn.addEventListener('click', () => {
    setCreateMode();
    hideAlert(studioAlert);
  });
  refreshBtn.addEventListener('click', loadStudioMedia);
  logoutBtn.addEventListener('click', handleLogout);

  mediaTableBody.addEventListener('click', (event) => {
    const button = event.target.closest('button[data-action]');
    if (!button) return;

    const id = Number(button.dataset.id);
    const item = mediaItems.find((m) => Number(m.id) === id);
    if (!item) return;

    if (button.dataset.action === 'edit') {
      setEditMode(item);
    } else if (button.dataset.action === 'delete') {
      handleDelete(item);
    }
  });

  loadStudioMedia();
})();
