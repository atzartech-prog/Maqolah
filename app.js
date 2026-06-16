/**
 * Maqolah - Islamic Quote Application
 * Core Application Logic
 */

document.addEventListener('DOMContentLoaded', () => {
  // --- STATE ---
  const state = {
    allQuotes: [],
    filteredQuotes: [],
    favorites: JSON.parse(localStorage.getItem('maqolah_favorites')) || [],
    filters: {
      search: '',
      author: 'all',
      category: 'all',
      onlyFavorites: false
    },
    pagination: {
      currentPage: 1,
      itemsPerPage: 9
    },
    layout: 'grid', // 'grid' or 'list'
    activeTheme: localStorage.getItem('maqolah_theme') || 'dark',
    currentlyReadingId: null,
    speechUtterance: null,
    // Canvas Share Config
    canvasConfig: {
      quoteId: null,
      theme: 'emerald',
      ornament: 'mandala',
      fontSize: 22
    }
  };

  // Check if data is loaded
  if (typeof maqolahData === 'undefined') {
    console.error('Data maqolah tidak ditemukan! Pastikan data.js dimuat.');
    return;
  }
  state.allQuotes = maqolahData;

  // --- DOM ELEMENTS ---
  const DOM = {
    themeToggle: document.getElementById('theme-toggle'),
    btnShuffle: document.getElementById('btn-shuffle'),
    btnGotoCollection: document.getElementById('btn-goto-collection'),
    btnStats: document.getElementById('btn-stats'),
    
    // Highlight Card
    hlCard: document.getElementById('highlight-quote-card'),
    hlCategory: document.getElementById('hl-category'),
    hlAuthorBadge: document.getElementById('hl-author-badge'),
    hlArabic: document.getElementById('hl-arabic'),
    hlTranslation: document.getElementById('hl-translation'),
    hlAuthor: document.getElementById('hl-author'),
    
    // Main Panel & Search
    searchInput: document.getElementById('search-input'),
    clearSearch: document.getElementById('clear-search'),
    layoutGrid: document.getElementById('layout-grid'),
    layoutList: document.getElementById('layout-list'),
    
    // Sidebar Filters
    authorFilters: document.getElementById('author-filters'),
    categoryFilters: document.getElementById('category-filters'),
    countAll: document.getElementById('count-all'),
    countFavorites: document.getElementById('count-favorites'),
    filterFavoritesBtn: document.getElementById('filter-favorites'),
    filterItems: document.querySelectorAll('.filter-item'),
    
    // Display Area
    displayTitle: document.getElementById('display-title'),
    resultsInfo: document.getElementById('results-info'),
    activeChips: document.getElementById('active-filters-chips'),
    btnResetFilters: document.getElementById('btn-reset-filters'),
    emptyState: document.getElementById('empty-state'),
    btnResetEmpty: document.getElementById('btn-reset-empty'),
    quotesGrid: document.getElementById('quotes-grid'),
    paginationContainer: document.getElementById('pagination-container'),
    btnLoadMore: document.getElementById('btn-load-more'),
    
    // Share Modal
    shareModal: document.getElementById('share-modal'),
    quoteCanvas: document.getElementById('quote-canvas'),
    textSizeSlider: document.getElementById('text-size-slider'),
    textSizeVal: document.getElementById('text-size-val'),
    btnDownloadImage: document.getElementById('btn-download-image'),
    btnCopyQuoteText: document.getElementById('btn-copy-quote-text'),
    
    // Stats Modal
    statsModal: document.getElementById('stats-modal'),
    statTotalQuotes: document.getElementById('stat-total-quotes'),
    statTotalAuthors: document.getElementById('stat-total-authors'),
    statTotalCategories: document.getElementById('stat-total-categories'),
    categoryChartBars: document.getElementById('category-chart-bars'),
    authorChartBars: document.getElementById('author-chart-bars'),
    
    // General
    toast: document.getElementById('toast'),
    toastMessage: document.getElementById('toast-message')
  };

  // --- INITIALIZATION ---
  function init() {
    setupTheme();
    generateFilterButtons();
    setupEventListeners();
    setRandomHighlightQuote();
    filterAndRenderQuotes();
    updateSidebarCounts();
    setupCanvasFonts();
  }

  // --- THEME MANAGEMENT ---
  function setupTheme() {
    document.documentElement.setAttribute('data-theme', state.activeTheme);
  }

  function toggleTheme() {
    state.activeTheme = state.activeTheme === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', state.activeTheme);
    localStorage.setItem('maqolah_theme', state.activeTheme);
    showToast(`Tema diubah ke mode ${state.activeTheme === 'dark' ? 'Gelap' : 'Terang'}`);
  }

  // --- DYNAMIC FILTERS SETUP ---
  function generateFilterButtons() {
    // Unique authors and categories
    const authors = [...new Set(state.allQuotes.map(q => q.author))];
    const categories = [...new Set(state.allQuotes.map(q => q.category))];

    // Render Author Tags
    DOM.authorFilters.innerHTML = authors.map(author => {
      const shortName = author.replace('Syaikh ', '').replace(' bin Abi Thalib', '');
      return `<button class="tag-btn" data-author="${author}">${shortName}</button>`;
    }).join('');

    // Render Category Tags
    DOM.categoryFilters.innerHTML = categories.map(cat => {
      return `<button class="tag-btn" data-category="${cat}">${cat}</button>`;
    }).join('');
  }

  // --- STATS CALCULATION ---
  function renderStats() {
    DOM.statTotalQuotes.textContent = state.allQuotes.length;
    
    const authors = [...new Set(state.allQuotes.map(q => q.author))];
    DOM.statTotalAuthors.textContent = authors.length;
    
    const categories = [...new Set(state.allQuotes.map(q => q.category))];
    DOM.statTotalCategories.textContent = categories.length;

    // Category Distribution Chart
    const catCounts = {};
    state.allQuotes.forEach(q => catCounts[q.category] = (catCounts[q.category] || 0) + 1);
    
    const sortedCats = Object.entries(catCounts).sort((a, b) => b[1] - a[1]);
    const maxCatVal = sortedCats[0]?.[1] || 1;

    DOM.categoryChartBars.innerHTML = sortedCats.map(([cat, count]) => {
      const pct = (count / maxCatVal) * 100;
      return `
        <div class="chart-row">
          <span class="chart-label" title="${cat}">${cat}</span>
          <div class="chart-bar-bg">
            <div class="chart-bar-fill" style="width: 0%;" data-width="${pct}%"></div>
          </div>
          <span class="chart-value">${count}</span>
        </div>
      `;
    }).join('');

    // Author Distribution Chart
    const authorCounts = {};
    state.allQuotes.forEach(q => authorCounts[q.author] = (authorCounts[q.author] || 0) + 1);
    
    const sortedAuthors = Object.entries(authorCounts).sort((a, b) => b[1] - a[1]);
    const maxAuthorVal = sortedAuthors[0]?.[1] || 1;

    DOM.authorChartBars.innerHTML = sortedAuthors.map(([auth, count]) => {
      const pct = (count / maxAuthorVal) * 100;
      const short = auth.replace('Syaikh ', '').replace(' bin Abi Thalib', '');
      return `
        <div class="chart-row">
          <span class="chart-label" title="${auth}">${short}</span>
          <div class="chart-bar-bg">
            <div class="chart-bar-fill" style="width: 0%;" data-width="${pct}%"></div>
          </div>
          <span class="chart-value">${count}</span>
        </div>
      `;
    }).join('');

    // Animate Chart Bars on display
    setTimeout(() => {
      document.querySelectorAll('.chart-bar-fill').forEach(fill => {
        fill.style.width = fill.getAttribute('data-width');
      });
    }, 100);
  }

  // --- RANDOM HIGHLIGHT QUOTE ---
  let highlightQuote = null;
  
  function setRandomHighlightQuote() {
    DOM.hlCard.classList.add('loading');
    
    setTimeout(() => {
      const randIdx = Math.floor(Math.random() * state.allQuotes.length);
      highlightQuote = state.allQuotes[randIdx];
      
      DOM.hlCategory.textContent = highlightQuote.category;
      DOM.hlAuthorBadge.textContent = highlightQuote.author.includes('Ali') ? 'Sayyidina Ali' : 'Al-Hikam';
      DOM.hlArabic.textContent = highlightQuote.arabic;
      DOM.hlTranslation.textContent = `"${highlightQuote.translation}"`;
      DOM.hlAuthor.textContent = highlightQuote.author;
      
      // Update action button states based on bookmark status
      const btnFav = DOM.hlCard.querySelector('.btn-favorite');
      if (state.favorites.includes(highlightQuote.id)) {
        btnFav.innerHTML = '<i class="fa-solid fa-bookmark"></i>';
        btnFav.classList.add('active');
      } else {
        btnFav.innerHTML = '<i class="fa-regular fa-bookmark"></i>';
        btnFav.classList.remove('active');
      }

      // Setup actions specifically for featured card
      setupCardActionHandlers(DOM.hlCard, highlightQuote);

      DOM.hlCard.classList.remove('loading');
    }, 300);
  }

  // --- SPEECH SYNTHESIS (AUDIO) ---
  function speakQuote(text, quoteId, speakBtn) {
    if (state.currentlyReadingId === quoteId) {
      // Toggle off if currently reading this one
      stopSpeaking();
      return;
    }

    stopSpeaking(); // stop any other reading first

    state.currentlyReadingId = quoteId;
    speakBtn.classList.add('active');
    speakBtn.innerHTML = '<i class="fa-solid fa-circle-stop"></i>';

    const utterance = new SpeechSynthesisUtterance(text);
    utterance.lang = 'id-ID';
    utterance.rate = 0.95; // slightly slower for wisdom reading

    utterance.onend = () => {
      resetSpeakBtn(speakBtn);
    };
    utterance.onerror = () => {
      resetSpeakBtn(speakBtn);
    };

    state.speechUtterance = utterance;
    window.speechSynthesis.speak(utterance);
  }

  function stopSpeaking() {
    if (window.speechSynthesis) {
      window.speechSynthesis.cancel();
    }
    
    // Reset any speaking buttons
    document.querySelectorAll('.btn-speak.active').forEach(btn => {
      resetSpeakBtn(btn);
    });
    
    state.currentlyReadingId = null;
    state.speechUtterance = null;
  }

  function resetSpeakBtn(btn) {
    btn.classList.remove('active');
    btn.innerHTML = '<i class="fa-solid fa-volume-high"></i>';
  }

  // --- CARD ACTIONS ---
  function setupCardActionHandlers(cardEl, quote) {
    const btnSpeak = cardEl.querySelector('.btn-speak');
    const btnCopy = cardEl.querySelector('.btn-copy');
    const btnFav = cardEl.querySelector('.btn-favorite');
    const btnShare = cardEl.querySelector('.btn-share');

    // Speech
    btnSpeak.onclick = (e) => {
      e.stopPropagation();
      speakQuote(quote.translation, quote.id, btnSpeak);
    };

    // Copy Text
    btnCopy.onclick = (e) => {
      e.stopPropagation();
      const textToCopy = `"${quote.translation}"\n\n— ${quote.author}\n\n(${quote.arabic})`;
      navigator.clipboard.writeText(textToCopy).then(() => {
        showToast('Teks kutipan berhasil disalin!');
      });
    };

    // Toggle Favorite
    btnFav.onclick = (e) => {
      e.stopPropagation();
      const isFav = state.favorites.includes(quote.id);
      if (isFav) {
        state.favorites = state.favorites.filter(id => id !== quote.id);
        btnFav.innerHTML = '<i class="fa-regular fa-bookmark"></i>';
        btnFav.classList.remove('active');
        showToast('Dihapus dari favorit.');
      } else {
        state.favorites.push(quote.id);
        btnFav.innerHTML = '<i class="fa-solid fa-bookmark"></i>';
        btnFav.classList.add('active');
        showToast('Disimpan ke favorit!');
      }
      localStorage.setItem('maqolah_favorites', JSON.stringify(state.favorites));
      updateSidebarCounts();

      // If we are currently showing favorites list, re-render
      if (state.filters.onlyFavorites) {
        filterAndRenderQuotes();
      }
    };

    // Share Card (Modal)
    btnShare.onclick = (e) => {
      e.stopPropagation();
      openShareModal(quote.id);
    };
  }

  // --- SIDEBAR STATS & COUNTS ---
  function updateSidebarCounts() {
    DOM.countAll.textContent = state.allQuotes.length;
    DOM.countFavorites.textContent = state.favorites.length;
  }

  // --- FILTER & RENDER ENGINE ---
  function filterAndRenderQuotes(resetPage = true) {
    if (resetPage) {
      state.pagination.currentPage = 1;
    }

    const { search, author, category, onlyFavorites } = state.filters;

    // Filter Logic
    state.filteredQuotes = state.allQuotes.filter(quote => {
      // Favorites filter
      if (onlyFavorites && !state.favorites.includes(quote.id)) return false;
      
      // Author filter
      if (author !== 'all' && quote.author !== author) return false;
      
      // Category filter
      if (category !== 'all' && quote.category !== category) return false;
      
      // Search filter
      if (search.trim() !== '') {
        const query = search.toLowerCase();
        const inArabic = quote.arabic.toLowerCase().includes(query);
        const inTrans = quote.translation.toLowerCase().includes(query);
        const inAuthor = quote.author.toLowerCase().includes(query);
        const inCat = quote.category.toLowerCase().includes(query);
        return inArabic || inTrans || inAuthor || inCat;
      }

      return true;
    });

    // Update Display Metadata
    updateDisplayMetadata();
    
    // Render list
    renderQuotesList(resetPage);
  }

  function updateDisplayMetadata() {
    // Update active filter title
    if (state.filters.onlyFavorites) {
      DOM.displayTitle.textContent = 'Favorit Saya';
    } else if (state.filters.category !== 'all') {
      DOM.displayTitle.textContent = `Kategori: ${state.filters.category}`;
    } else if (state.filters.author !== 'all') {
      const shortName = state.filters.author.replace('Syaikh ', '').replace(' bin Abi Thalib', '');
      DOM.displayTitle.textContent = `Karya: ${shortName}`;
    } else {
      DOM.displayTitle.textContent = 'Semua Maqolah';
    }

    // Results info
    DOM.resultsInfo.textContent = `Menampilkan ${state.filteredQuotes.length} hasil`;

    // Active Chips Container
    const hasActiveFilters = state.filters.search !== '' || state.filters.author !== 'all' || state.filters.category !== 'all' || state.filters.onlyFavorites;
    
    if (hasActiveFilters) {
      DOM.activeChips.style.display = 'flex';
      
      // Gather active chips
      let chipsHtml = '';
      if (state.filters.search) {
        chipsHtml += `<div class="filter-chip">Cari: "${state.filters.search}" <button class="filter-chip-remove" data-type="search"><i class="fa-solid fa-xmark"></i></button></div>`;
      }
      if (state.filters.onlyFavorites) {
        chipsHtml += `<div class="filter-chip">Favorit <button class="filter-chip-remove" data-type="favorites"><i class="fa-solid fa-xmark"></i></button></div>`;
      }
      if (state.filters.author !== 'all') {
        const name = state.filters.author.replace('Syaikh ', '').replace(' bin Abi Thalib', '');
        chipsHtml += `<div class="filter-chip">Tokoh: ${name} <button class="filter-chip-remove" data-type="author"><i class="fa-solid fa-xmark"></i></button></div>`;
      }
      if (state.filters.category !== 'all') {
        chipsHtml += `<div class="filter-chip">Kategori: ${state.filters.category} <button class="filter-chip-remove" data-type="category"><i class="fa-solid fa-xmark"></i></button></div>`;
      }
      
      // Preserve "Hapus Semua" button
      DOM.activeChips.innerHTML = chipsHtml;
      DOM.activeChips.appendChild(DOM.btnResetFilters);
    } else {
      DOM.activeChips.style.display = 'none';
    }
  }

  function renderQuotesList(replace = true) {
    if (state.filteredQuotes.length === 0) {
      DOM.quotesGrid.innerHTML = '';
      DOM.emptyState.style.display = 'block';
      DOM.paginationContainer.style.display = 'none';
      return;
    }

    DOM.emptyState.style.display = 'none';

    // Calculate items to show (Pagination)
    const startIndex = 0;
    const endIndex = state.pagination.currentPage * state.pagination.itemsPerPage;
    const itemsToShow = state.filteredQuotes.slice(startIndex, endIndex);

    const cardsHtml = itemsToShow.map(quote => {
      const isFavorited = state.favorites.includes(quote.id);
      const favIcon = isFavorited ? 'fa-solid fa-bookmark' : 'fa-regular fa-bookmark';
      const favClass = isFavorited ? 'active' : '';
      const authorShort = quote.author.replace('Syaikh ', '').replace(' bin Abi Thalib', '');

      return `
        <div class="maqolah-card animate-card" data-id="${quote.id}">
          <div class="card-header-meta">
            <span class="card-category">${quote.category}</span>
            <span class="card-author-badge">${authorShort}</span>
          </div>
          
          <div class="card-body">
            <p class="arabic-text">${quote.arabic}</p>
            <p class="translation-text">"${quote.translation}"</p>
          </div>
          
          <div class="card-footer">
            <div class="author-info">
              <span class="author-name">${quote.author}</span>
            </div>
            <div class="card-actions">
              <button class="card-action-btn btn-speak" title="Dengarkan"><i class="fa-solid fa-volume-high"></i></button>
              <button class="card-action-btn btn-copy" title="Salin"><i class="fa-solid fa-copy"></i></button>
              <button class="card-action-btn btn-favorite ${favClass}" title="Favorit"><i class="${favIcon}"></i></button>
              <button class="card-action-btn btn-share" title="Bagikan"><i class="fa-solid fa-share-nodes"></i></button>
            </div>
          </div>
        </div>
      `;
    }).join('');

    DOM.quotesGrid.innerHTML = cardsHtml;

    // Attach actions to every newly rendered card
    itemsToShow.forEach((quote) => {
      const cardEl = DOM.quotesGrid.querySelector(`[data-id="${quote.id}"]`);
      if (cardEl) {
        setupCardActionHandlers(cardEl, quote);
      }
    });

    // Pagination Visibility
    if (endIndex >= state.filteredQuotes.length) {
      DOM.paginationContainer.style.display = 'none';
    } else {
      DOM.paginationContainer.style.display = 'flex';
    }
  }

  // --- TOAST NOTIFICATION ---
  function showToast(message) {
    DOM.toastMessage.textContent = message;
    DOM.toast.classList.add('show');
    
    // Clear existing timeout if any
    if (DOM.toast.timeoutId) {
      clearTimeout(DOM.toast.timeoutId);
    }
    
    DOM.toast.timeoutId = setTimeout(() => {
      DOM.toast.classList.remove('show');
    }, 3000);
  }

  // --- CANVAS & CARD EXPORTER ---
  
  // Need to ensure Amiri & Inter are ready in canvas
  function setupCanvasFonts() {
    // Canvas fonts will load automatically if the fonts are loaded in document.
    // We force a load just in case.
    if (document.fonts) {
      document.fonts.load("18px Inter");
      document.fonts.load("28px Amiri");
    }
  }

  function openShareModal(quoteId) {
    state.canvasConfig.quoteId = quoteId;
    
    // Reset controls
    state.canvasConfig.theme = 'emerald';
    state.canvasConfig.ornament = 'mandala';
    state.canvasConfig.fontSize = 22;
    DOM.textSizeSlider.value = 22;
    DOM.textSizeVal.textContent = '22px';
    
    // Toggle active preset button
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.classList.remove('active');
      if (btn.getAttribute('data-preset') === 'emerald') {
        btn.classList.add('active');
      }
    });

    // Toggle active ornament radio
    document.querySelectorAll('input[name="ornament"]').forEach(radio => {
      radio.checked = radio.value === 'mandala';
    });

    DOM.shareModal.classList.add('active');
    renderCanvasQuote();
  }

  function renderCanvasQuote() {
    const quote = state.allQuotes.find(q => q.id === state.canvasConfig.quoteId);
    if (!quote) return;

    const canvas = DOM.quoteCanvas;
    const ctx = canvas.getContext('2d');
    const width = canvas.width;
    const height = canvas.height;

    // 1. Draw Background Gradient
    let gradient = ctx.createLinearGradient(0, 0, width, height);
    let textColor = '#ffffff';
    let accentColor = '#c5a880';
    let mutedColor = '#94a3b8';
    let ornamentColor = 'rgba(197, 168, 128, 0.08)';
    
    switch (state.canvasConfig.theme) {
      case 'emerald':
        gradient.addColorStop(0, '#0f342e');
        gradient.addColorStop(1, '#051412');
        break;
      case 'midnight':
        gradient.addColorStop(0, '#0d1b2a');
        gradient.addColorStop(1, '#050a12');
        mutedColor = '#8da2bb';
        ornamentColor = 'rgba(141, 162, 187, 0.08)';
        break;
      case 'gold':
        gradient.addColorStop(0, '#261706');
        gradient.addColorStop(1, '#0d0701');
        accentColor = '#f5cc84';
        ornamentColor = 'rgba(245, 204, 132, 0.06)';
        break;
      case 'lavender':
        gradient.addColorStop(0, '#200a2b');
        gradient.addColorStop(1, '#0b0212');
        accentColor = '#e0aaff';
        ornamentColor = 'rgba(224, 170, 255, 0.07)';
        break;
      case 'minimal-light':
        gradient.addColorStop(0, '#f8fafc');
        gradient.addColorStop(1, '#e2e8f0');
        textColor = '#1e293b';
        accentColor = '#b8986c';
        mutedColor = '#64748b';
        ornamentColor = 'rgba(184, 152, 108, 0.08)';
        break;
    }
    
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, width, height);

    // 2. Draw Ornaments
    if (state.canvasConfig.ornament === 'mandala') {
      drawIslamicMandala(ctx, width / 2, height / 2, 280, ornamentColor);
      drawIslamicMandala(ctx, width / 2, height / 2, 200, ornamentColor);
    } else if (state.canvasConfig.ornament === 'corner') {
      drawCornerOrnaments(ctx, width, height, accentColor);
    }

    // 3. Draw Islamic Mosque Icon/Logo at Top
    ctx.fillStyle = accentColor;
    drawMosqueIcon(ctx, width / 2, 90, 35);

    // 4. Draw Category Pill Box
    ctx.font = 'bold 13px Inter';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const catText = quote.category.toUpperCase();
    const pillTextWidth = ctx.measureText(catText).width;
    const pillWidth = pillTextWidth + 30;
    const pillHeight = 28;
    const pillY = 160;
    
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1;
    ctx.fillStyle = state.canvasConfig.theme === 'minimal-light' ? 'rgba(184, 152, 108, 0.08)' : 'rgba(197, 168, 128, 0.1)';
    
    // Round rect function inline
    ctx.beginPath();
    ctx.roundRect(width / 2 - pillWidth / 2, pillY - pillHeight / 2, pillWidth, pillHeight, 14);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = accentColor;
    ctx.fillText(catText, width / 2, pillY);

    // 5. Draw Arabic text (needs wrapping and Amiri font)
    const arabicFontSize = Math.floor(state.canvasConfig.fontSize * 1.5);
    ctx.font = `${arabicFontSize}px Amiri`;
    ctx.fillStyle = textColor;
    ctx.textAlign = 'center';
    
    // Since Arabic is RTL, standard wrapText works for alignment as long as context textAlign is center
    const arabicY = wrapText(ctx, quote.arabic, width / 2, 240, 680, arabicFontSize * 1.8);

    // 6. Draw Divider Line
    const dividerY = arabicY + 40;
    ctx.strokeStyle = accentColor;
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(width / 2 - 60, dividerY);
    ctx.lineTo(width / 2 + 60, dividerY);
    ctx.stroke();
    
    // Tiny gold diamond in the middle
    ctx.fillStyle = accentColor;
    ctx.beginPath();
    ctx.moveTo(width / 2, dividerY - 5);
    ctx.lineTo(width / 2 + 5, dividerY);
    ctx.lineTo(width / 2, dividerY + 5);
    ctx.lineTo(width / 2 - 5, dividerY);
    ctx.closePath();
    ctx.fill();

    // 7. Draw Translation Text
    const transFontSize = state.canvasConfig.fontSize;
    ctx.font = `italic ${transFontSize}px Inter`;
    ctx.fillStyle = mutedColor;
    const translationText = `"${quote.translation}"`;
    const transY = wrapText(ctx, translationText, width / 2, dividerY + 60, 680, transFontSize * 1.6);

    // 8. Draw Author Name
    ctx.font = 'italic bold 18px Playfair Display';
    ctx.fillStyle = accentColor;
    ctx.fillText(quote.author, width / 2, height - 120);

    // 9. Draw Footer watermark
    ctx.font = '500 12px Inter';
    ctx.fillStyle = mutedColor;
    ctx.fillText('Maqolah — Untaian Hikmah Islami', width / 2, height - 50);
  }

  // Helper to draw geometric Islamic pattern
  function drawIslamicMandala(ctx, cx, cy, r, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 1;
    ctx.save();
    ctx.translate(cx, cy);
    
    const numPoints = 12;
    for (let i = 0; i < numPoints; i++) {
      ctx.rotate(Math.PI / 6);
      
      // Draw overlapping ellipses/shapes
      ctx.beginPath();
      ctx.ellipse(0, 0, r, r / 3, 0, 0, 2 * Math.PI);
      ctx.stroke();
      
      // Inner details
      ctx.beginPath();
      ctx.rect(-r/6, -r/6, r/3, r/3);
      ctx.stroke();
    }
    
    ctx.restore();
  }

  // Helper to draw classic corner frames
  function drawCornerOrnaments(ctx, w, h, color) {
    ctx.strokeStyle = color;
    ctx.lineWidth = 2;
    const padding = 35;
    const size = 30;

    // Draw main frame border
    ctx.strokeRect(padding, padding, w - padding * 2, h - padding * 2);
    
    // Draw outer secondary border
    ctx.lineWidth = 0.8;
    ctx.strokeRect(padding - 8, padding - 8, w - (padding - 8) * 2, h - (padding - 8) * 2);

    ctx.lineWidth = 3;
    // Top Left Corner
    ctx.beginPath();
    ctx.moveTo(padding, padding + size);
    ctx.lineTo(padding, padding);
    ctx.lineTo(padding + size, padding);
    ctx.stroke();

    // Top Right Corner
    ctx.beginPath();
    ctx.moveTo(w - padding, padding + size);
    ctx.lineTo(w - padding, padding);
    ctx.lineTo(w - padding - size, padding);
    ctx.stroke();

    // Bottom Left Corner
    ctx.beginPath();
    ctx.moveTo(padding, h - padding - size);
    ctx.lineTo(padding, h - padding);
    ctx.lineTo(padding + size, h - padding);
    ctx.stroke();

    // Bottom Right Corner
    ctx.beginPath();
    ctx.moveTo(w - padding, h - padding - size);
    ctx.lineTo(w - padding, h - padding);
    ctx.lineTo(w - padding - size, h - padding);
    ctx.stroke();
  }

  function drawMosqueIcon(ctx, cx, cy, size) {
    ctx.beginPath();
    // Dome
    ctx.moveTo(cx, cy - size);
    ctx.bezierCurveTo(cx - size * 0.7, cy - size * 0.3, cx - size * 0.7, cy + size * 0.2, cx - size * 0.7, cy + size * 0.3);
    ctx.lineTo(cx + size * 0.7, cy + size * 0.3);
    ctx.bezierCurveTo(cx + size * 0.7, cy + size * 0.2, cx + size * 0.7, cy - size * 0.3, cx, cy - size);
    ctx.closePath();
    ctx.fill();

    // Small Crescent/Star at top
    ctx.lineWidth = 1.5;
    ctx.strokeStyle = ctx.fillStyle;
    ctx.beginPath();
    ctx.arc(cx, cy - size - 10, 5, 0, Math.PI * 1.5);
    ctx.stroke();
    
    // Base
    ctx.fillRect(cx - size, cy + size * 0.3, size * 2, 6);
  }

  // Wrap text helper (returns the next Y coordinate)
  function wrapText(ctx, text, x, y, maxWidth, lineHeight) {
    const words = text.split(' ');
    let line = '';
    let currentY = y;

    for (let n = 0; n < words.length; n++) {
      let testLine = line + words[n] + ' ';
      let metrics = ctx.measureText(testLine);
      let testWidth = metrics.width;
      
      if (testWidth > maxWidth && n > 0) {
        ctx.fillText(line, x, currentY);
        line = words[n] + ' ';
        currentY += lineHeight;
      } else {
        line = testLine;
      }
    }
    ctx.fillText(line, x, currentY);
    return currentY;
  }

  // --- EVENT LISTENERS ---
  function setupEventListeners() {
    // Theme
    DOM.themeToggle.addEventListener('click', toggleTheme);

    // Shuffle Highlight Quote
    DOM.btnShuffle.addEventListener('click', setRandomHighlightQuote);

    // Search Input
    DOM.searchInput.addEventListener('input', (e) => {
      const val = e.target.value;
      state.filters.search = val;
      DOM.clearSearch.style.display = val ? 'block' : 'none';
      filterAndRenderQuotes();
    });

    // Clear Search
    DOM.clearSearch.addEventListener('click', () => {
      DOM.searchInput.value = '';
      state.filters.search = '';
      DOM.clearSearch.style.display = 'none';
      filterAndRenderQuotes();
    });

    // Layout Toggle
    DOM.layoutGrid.addEventListener('click', () => {
      if (state.layout !== 'grid') {
        state.layout = 'grid';
        DOM.layoutGrid.classList.add('active');
        DOM.layoutList.classList.remove('active');
        DOM.quotesGrid.className = 'quotes-grid grid-layout';
        filterAndRenderQuotes(false);
      }
    });

    DOM.layoutList.addEventListener('click', () => {
      if (state.layout !== 'list') {
        state.layout = 'list';
        DOM.layoutList.classList.add('active');
        DOM.layoutGrid.classList.remove('active');
        DOM.quotesGrid.className = 'quotes-grid list-layout';
        filterAndRenderQuotes(false);
      }
    });

    // Sidebar Main Filters
    document.querySelectorAll('.filter-item').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.filter-item').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        // Reset sidebar active tag pills
        document.querySelectorAll('.tag-btn').forEach(tb => tb.classList.remove('active'));

        const filterType = btn.getAttribute('data-filter');
        if (filterType === 'all') {
          state.filters.onlyFavorites = false;
          state.filters.category = 'all';
          state.filters.author = 'all';
        } else if (filterType === 'favorites') {
          state.filters.onlyFavorites = true;
          state.filters.category = 'all';
          state.filters.author = 'all';
        }

        filterAndRenderQuotes();
      });
    });

    // Sidebar Authors Filter
    DOM.authorFilters.addEventListener('click', (e) => {
      if (e.target.classList.contains('tag-btn')) {
        const isActive = e.target.classList.contains('active');
        
        // Reset all other tag buttons
        document.querySelectorAll('.tag-btn').forEach(btn => btn.classList.remove('active'));
        // Reset sidebar main filter tabs
        document.querySelectorAll('.filter-item').forEach(b => b.classList.remove('active'));

        if (isActive) {
          state.filters.author = 'all';
          DOM.countAll.parentElement.classList.add('active'); // active "Semua Maqolah"
          state.filters.onlyFavorites = false;
        } else {
          e.target.classList.add('active');
          state.filters.author = e.target.getAttribute('data-author');
          state.filters.onlyFavorites = false;
          state.filters.category = 'all'; // reset category
        }
        
        filterAndRenderQuotes();
      }
    });

    // Sidebar Categories Filter
    DOM.categoryFilters.addEventListener('click', (e) => {
      if (e.target.classList.contains('tag-btn')) {
        const isActive = e.target.classList.contains('active');
        
        // Reset all other tag buttons
        document.querySelectorAll('.tag-btn').forEach(btn => btn.classList.remove('active'));
        // Reset sidebar main filter tabs
        document.querySelectorAll('.filter-item').forEach(b => b.classList.remove('active'));

        if (isActive) {
          state.filters.category = 'all';
          DOM.countAll.parentElement.classList.add('active'); // active "Semua Maqolah"
          state.filters.onlyFavorites = false;
        } else {
          e.target.classList.add('active');
          state.filters.category = e.target.getAttribute('data-category');
          state.filters.onlyFavorites = false;
          state.filters.author = 'all'; // reset author
        }
        
        filterAndRenderQuotes();
      }
    });

    // Remove active chips
    DOM.activeChips.addEventListener('click', (e) => {
      const btn = e.target.closest('.filter-chip-remove');
      if (btn) {
        const type = btn.getAttribute('data-type');
        if (type === 'search') {
          DOM.searchInput.value = '';
          state.filters.search = '';
          DOM.clearSearch.style.display = 'none';
        } else if (type === 'favorites') {
          state.filters.onlyFavorites = false;
          DOM.filterFavoritesBtn.classList.remove('active');
          document.querySelector('[data-filter="all"]').classList.add('active');
        } else if (type === 'author') {
          state.filters.author = 'all';
          document.querySelector(`[data-author="${state.filters.author}"]`)?.classList.remove('active');
          document.querySelector('[data-filter="all"]').classList.add('active');
        } else if (type === 'category') {
          state.filters.category = 'all';
          document.querySelector(`[data-category="${state.filters.category}"]`)?.classList.remove('active');
          document.querySelector('[data-filter="all"]').classList.add('active');
        }
        filterAndRenderQuotes();
      }
    });

    // Reset all filters button
    DOM.btnResetFilters.addEventListener('click', resetAllFilters);
    DOM.btnResetEmpty.addEventListener('click', resetAllFilters);

    function resetAllFilters() {
      DOM.searchInput.value = '';
      state.filters.search = '';
      state.filters.author = 'all';
      state.filters.category = 'all';
      state.filters.onlyFavorites = false;
      DOM.clearSearch.style.display = 'none';
      
      // Reset DOM buttons
      document.querySelectorAll('.tag-btn').forEach(btn => btn.classList.remove('active'));
      document.querySelectorAll('.filter-item').forEach(btn => btn.classList.remove('active'));
      document.querySelector('[data-filter="all"]').classList.add('active');

      filterAndRenderQuotes();
    }

    // Load More Button
    DOM.btnLoadMore.addEventListener('click', () => {
      state.pagination.currentPage++;
      renderQuotesList(false);
    });

    // Smooth scroll to collection
    DOM.btnGotoCollection.addEventListener('click', () => {
      document.getElementById('koleksi').scrollIntoView({ behavior: 'smooth' });
    });

    // Stats Modal Open
    DOM.btnStats.addEventListener('click', () => {
      renderStats();
      DOM.statsModal.classList.add('active');
    });

    // Modal Close
    document.querySelectorAll('.close-modal-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        DOM.shareModal.classList.remove('active');
        DOM.statsModal.classList.remove('active');
      });
    });

    // Close modal clicking outside
    window.addEventListener('click', (e) => {
      if (e.target === DOM.shareModal) DOM.shareModal.classList.remove('active');
      if (e.target === DOM.statsModal) DOM.statsModal.classList.remove('active');
    });

    // Canvas customizer controls
    document.querySelectorAll('.preset-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        document.querySelectorAll('.preset-btn').forEach(b => b.classList.remove('active'));
        btn.classList.add('active');
        state.canvasConfig.theme = btn.getAttribute('data-preset');
        renderCanvasQuote();
      });
    });

    document.querySelectorAll('input[name="ornament"]').forEach(radio => {
      radio.addEventListener('change', (e) => {
        state.canvasConfig.ornament = e.target.value;
        renderCanvasQuote();
      });
    });

    DOM.textSizeSlider.addEventListener('input', (e) => {
      const val = parseInt(e.target.value);
      state.canvasConfig.fontSize = val;
      DOM.textSizeVal.textContent = `${val}px`;
      renderCanvasQuote();
    });

    // Canvas Share Action Buttons
    DOM.btnDownloadImage.addEventListener('click', () => {
      const quote = state.allQuotes.find(q => q.id === state.canvasConfig.quoteId);
      const filename = `Maqolah_Quote_${quote ? quote.category + '_' + quote.id : 'wisdom'}.png`;
      
      const link = document.createElement('a');
      link.download = filename;
      link.href = DOM.quoteCanvas.toDataURL('image/png');
      link.click();
      
      showToast('Gambar quote berhasil diunduh!');
    });

    DOM.btnCopyQuoteText.addEventListener('click', () => {
      const quote = state.allQuotes.find(q => q.id === state.canvasConfig.quoteId);
      if (quote) {
        const textToCopy = `"${quote.translation}"\n\n— ${quote.author}\n\n(${quote.arabic})`;
        navigator.clipboard.writeText(textToCopy).then(() => {
          showToast('Teks kutipan disalin ke papan klip!');
        });
      }
    });

    // Stop speaking when user moves away
    window.addEventListener('blur', stopSpeaking);
  }

  // Launch App
  init();
});
