/**
 * Cinematic Poster Card & Detail Modal helpers for FlipPlay.
 * No stacked borders — relies on clean 8px poster corners, gradient scrim, and hover elevation.
 */
function buildMediaCardHtml(item, isSaved, options = {}) {
  const showRemoveLabel = Boolean(options.showRemoveLabel);
  const coverHtml = item.thumbnail_url
    ? `<img src="${escapeHtml(item.thumbnail_url)}" alt="${escapeHtml(item.title)}" class="w-full h-full object-cover transition-transform duration-500 ease-out group-hover:scale-[1.04]" loading="lazy">`
    : `<div class="w-full h-full bg-[#141926] flex flex-col items-center justify-center text-slate-600 text-xs gap-2">
         <i data-lucide="image" class="w-7 h-7"></i>
         <span>No Cover</span>
       </div>`;

  const bookmarkClass = isSaved
    ? 'bookmark-saved bg-[#6366F1] text-white opacity-100'
    : 'bg-black/55 backdrop-blur-sm text-slate-200 hover:text-white hover:bg-black/75 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100';

  const bookmarkTitle = isSaved ? 'Hapus dari Koleksi' : 'Simpan ke Koleksi';

  const quickActionBtn = showRemoveLabel
    ? `<button type="button" data-action="toggle-save" data-id="${escapeHtml(item.id)}" title="Hapus dari Koleksi"
         class="inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-medium bg-black/60 hover:bg-rose-600 text-rose-200 hover:text-white backdrop-blur-sm transition-colors cursor-pointer">
         <i data-lucide="trash-2" class="w-3.5 h-3.5"></i>
         <span>Hapus</span>
       </button>`
    : '';

  const topRightControl = showRemoveLabel
    ? `<span class="bookmark-saved absolute top-2.5 right-2.5 w-8 h-8 rounded-lg bg-[#6366F1]/90 text-white flex items-center justify-center pointer-events-none">
         <i data-lucide="bookmark" class="w-4 h-4"></i>
       </span>`
    : `<button type="button" data-action="toggle-save" data-id="${escapeHtml(item.id)}" title="${bookmarkTitle}" aria-label="${bookmarkTitle}" aria-pressed="${isSaved}"
         class="btn-bookmark-icon absolute top-2.5 right-2.5 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer shadow-md ${bookmarkClass}">
         <i data-lucide="bookmark" class="w-4 h-4"></i>
       </button>`;

  return `
    <article data-card-id="${escapeHtml(item.id)}"
      class="group relative aspect-[3/4] rounded-lg overflow-hidden bg-[#141926] shadow-lg hover:shadow-[0_20px_42px_-16px_rgba(0,0,0,0.85)] transition-shadow duration-300">
      ${coverHtml}

      <!-- Smooth dark gradient scrim for crisp readability -->
      <div class="absolute inset-0 poster-scrim pointer-events-none"></div>

      <!-- Subtle top-left type label (borderless translucent pill) -->
      <span class="absolute top-2.5 left-2.5 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide rounded-md bg-black/55 backdrop-blur-sm text-slate-100">
        ${escapeHtml(getTypeLabel(item.type))}
      </span>

      <!-- Top-right animated bookmark toggle -->
      ${topRightControl}

      <!-- Clickable overlay area to open detail -->
      <button type="button" data-action="detail" data-id="${escapeHtml(item.id)}" aria-label="Lihat detail ${escapeHtml(item.title)}"
        class="absolute inset-0 z-0 cursor-pointer focus:outline-none focus:ring-2 focus:ring-indigo-500 rounded-lg"></button>

      <!-- Bottom poster text & hover quick actions -->
      <div class="absolute inset-x-0 bottom-0 p-3.5 sm:p-4 flex flex-col justify-end pointer-events-none z-10">
        <p class="text-[11px] font-medium text-indigo-300/95 truncate mb-0.5">${escapeHtml(item.genre || '-')}</p>
        <h3 class="text-sm sm:text-base font-bold text-white leading-snug line-clamp-2 drop-shadow-sm">${escapeHtml(item.title)}</h3>

        <div class="mt-2.5 flex items-center gap-1.5 pointer-events-auto opacity-100 sm:opacity-0 sm:translate-y-1.5 sm:group-hover:opacity-100 sm:group-hover:translate-y-0 transition-all duration-250">
          <button type="button" data-action="detail" data-id="${escapeHtml(item.id)}"
            class="flex-1 inline-flex items-center justify-center gap-1 px-2.5 py-1.5 rounded-md text-xs font-semibold bg-white text-slate-950 hover:bg-indigo-100 transition-colors cursor-pointer">
            <i data-lucide="play" class="w-3 h-3 fill-current"></i>
            <span>Detail</span>
          </button>
          ${quickActionBtn}
        </div>
      </div>
    </article>
  `;
}

function animateBookmarkElements(cardEl, isSaved) {
  if (!cardEl) return;
  cardEl.querySelectorAll('button[data-action="toggle-save"]').forEach((btn) => {
    btn.className = `btn-bookmark-icon absolute top-2.5 right-2.5 w-8 h-8 rounded-lg flex items-center justify-center transition-all duration-200 cursor-pointer shadow-md animate-bookmark-pop ${
      isSaved
        ? 'bookmark-saved bg-[#6366F1] text-white opacity-100'
        : 'bg-black/55 backdrop-blur-sm text-slate-200 hover:text-white hover:bg-black/75 opacity-95 sm:opacity-0 sm:group-hover:opacity-100 focus:opacity-100'
    }`;
    btn.title = isSaved ? 'Hapus dari Koleksi' : 'Simpan ke Koleksi';
    btn.setAttribute('aria-label', btn.title);
    btn.setAttribute('aria-pressed', String(isSaved));
    btn.addEventListener('animationend', () => btn.classList.remove('animate-bookmark-pop'), { once: true });
  });
}

function buildDetailModalHtml() {
  return `
    <div id="mediaDetailModal" class="hidden fixed inset-0 z-50 bg-black/80 backdrop-blur-sm flex items-center justify-center p-4" role="dialog" aria-modal="true">
      <div class="bg-[#111827] rounded-2xl max-w-2xl w-full overflow-hidden shadow-2xl relative">
        <button type="button" id="closeMediaDetailBtn" aria-label="Tutup detail"
          class="absolute top-3.5 right-3.5 z-10 w-9 h-9 rounded-full bg-black/60 hover:bg-black/85 backdrop-blur-sm text-white flex items-center justify-center transition-colors cursor-pointer">
          <i data-lucide="x" class="w-4 h-4"></i>
        </button>

        <div class="relative aspect-[16/9] bg-[#141926] overflow-hidden">
          <img id="detailModalImg" src="" alt="Cover" class="w-full h-full object-cover hidden">
          <div id="detailModalPlaceholder" class="w-full h-full flex flex-col items-center justify-center text-slate-500 text-xs gap-1.5">
            <i data-lucide="image" class="w-9 h-9"></i>
            <span>Tidak ada cover</span>
          </div>
          <div class="absolute inset-0 bg-gradient-to-t from-[#111827] via-[#111827]/35 to-transparent pointer-events-none"></div>
          <div class="absolute inset-x-0 bottom-0 p-6 pb-2">
            <div class="flex items-center gap-2 flex-wrap mb-2">
              <span id="detailModalType" class="px-2.5 py-0.5 text-[11px] font-semibold uppercase tracking-wide rounded-md bg-indigo-600/90 text-white"></span>
              <span id="detailModalGenre" class="px-2.5 py-0.5 text-[11px] font-medium rounded-md bg-black/55 backdrop-blur-sm text-slate-200"></span>
            </div>
            <h3 id="detailModalTitle" class="text-2xl sm:text-3xl font-bold text-white leading-tight"></h3>
          </div>
        </div>

        <div class="p-6 pt-4 space-y-5">
          <p id="detailModalDesc" class="text-sm text-slate-300 leading-relaxed max-h-44 overflow-y-auto"></p>

          <div class="flex items-center gap-3 flex-wrap">
            <button type="button" id="detailModalSaveBtn"
              class="btn-bookmark-icon flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer disabled:opacity-60">
              <i data-lucide="bookmark" class="w-4 h-4"></i>
              <span>Simpan ke Koleksi</span>
            </button>
            <a id="detailModalCoverLink" href="#" target="_blank" rel="noopener noreferrer"
              class="hidden inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg text-sm font-medium bg-white/[0.08] hover:bg-white/[0.14] text-slate-100 transition-colors">
              <i data-lucide="external-link" class="w-4 h-4"></i>
              <span>Buka Cover</span>
            </a>
          </div>
        </div>
      </div>
    </div>
  `;
}

function createDetailModalController(options = {}) {
  let modal = document.getElementById('mediaDetailModal');
  if (!modal) {
    document.body.insertAdjacentHTML('beforeend', buildDetailModalHtml());
    modal = document.getElementById('mediaDetailModal');
    refreshIcons();
  }

  const closeBtn = document.getElementById('closeMediaDetailBtn');
  const imgEl = document.getElementById('detailModalImg');
  const placeholderEl = document.getElementById('detailModalPlaceholder');
  const typeEl = document.getElementById('detailModalType');
  const genreEl = document.getElementById('detailModalGenre');
  const titleEl = document.getElementById('detailModalTitle');
  const descEl = document.getElementById('detailModalDesc');
  const saveBtn = document.getElementById('detailModalSaveBtn');
  const coverLink = document.getElementById('detailModalCoverLink');

  let activeItem = null;
  let activeIsSaved = false;

  function updateModalSaveBtn(saved, animate = false) {
    activeIsSaved = saved;
    if (options.removeMode) {
      saveBtn.className = 'btn-bookmark-icon flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer disabled:opacity-60 bg-rose-500/15 hover:bg-rose-600 text-rose-200 hover:text-white';
      saveBtn.innerHTML = '<i data-lucide="trash-2" class="w-4 h-4"></i><span>Hapus dari Koleksi</span>';
      refreshIcons();
      return;
    }

    saveBtn.className = `btn-bookmark-icon flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 rounded-lg text-sm font-semibold transition-all duration-200 cursor-pointer disabled:opacity-60 ${
      saved
        ? 'bookmark-saved bg-[#6366F1] hover:bg-[#4F46E5] text-white'
        : 'bg-indigo-600 hover:bg-indigo-500 text-white'
    } ${animate ? 'animate-bookmark-pop' : ''}`;
    saveBtn.innerHTML = `<i data-lucide="bookmark" class="w-4 h-4"></i><span>${saved ? 'Tersimpan di Koleksi' : 'Simpan ke Koleksi'}</span>`;
    refreshIcons();
    if (animate) {
      saveBtn.addEventListener('animationend', () => saveBtn.classList.remove('animate-bookmark-pop'), { once: true });
    }
  }

  function open(item, isSaved) {
    activeItem = item;
    if (item.thumbnail_url) {
      imgEl.src = item.thumbnail_url;
      imgEl.alt = item.title;
      imgEl.classList.remove('hidden');
      placeholderEl.classList.add('hidden');
      coverLink.href = item.thumbnail_url;
      coverLink.classList.remove('hidden');
    } else {
      imgEl.src = '';
      imgEl.classList.add('hidden');
      placeholderEl.classList.remove('hidden');
      coverLink.classList.add('hidden');
    }

    typeEl.textContent = getTypeLabel(item.type);
    genreEl.textContent = item.genre || '-';
    titleEl.textContent = item.title || '-';
    descEl.textContent = item.description || 'Belum ada deskripsi untuk konten ini.';
    updateModalSaveBtn(Boolean(isSaved), false);

    modal.classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
  }

  function close() {
    modal.classList.add('hidden');
    activeItem = null;
    document.body.classList.remove('overflow-hidden');
  }

  closeBtn.addEventListener('click', close);
  modal.addEventListener('click', (event) => {
    if (event.target === modal) close();
  });
  document.addEventListener('keydown', (event) => {
    if (event.key === 'Escape' && !modal.classList.contains('hidden')) close();
  });

  saveBtn.addEventListener('click', async () => {
    if (!activeItem || typeof options.onToggleSave !== 'function') return;
    saveBtn.disabled = true;
    try {
      const updated = await options.onToggleSave(activeItem, activeIsSaved);
      if (updated === 'removed') {
        close();
      } else if (typeof updated === 'boolean') {
        updateModalSaveBtn(updated, true);
      }
    } finally {
      saveBtn.disabled = false;
    }
  });

  return { open, close, updateModalSaveBtn };
}
