// --- APP INITIAL STATE & LOCAL STORAGE ---
// --- SAFE STORAGE HELPER FOR LOCAL / FILE:// ACCESS ---
const safeStorage = {
  getItem(key) {
    try {
      return localStorage.getItem(key);
    } catch (e) {
      console.warn("Storage read blocked or unavailable:", e);
      return null;
    }
  },
  setItem(key, value) {
    try {
      localStorage.setItem(key, value);
    } catch (e) {
      console.warn("Storage write blocked or unavailable:", e);
    }
  }
};

let customMaqolah = JSON.parse(safeStorage.getItem('customMaqolah')) || [];
let favorites = JSON.parse(safeStorage.getItem('favorites')) || [];

// Active filter states
let searchQuery = "";
let selectedAuthor = "all";
let selectedCategory = "all";
let currentTab = "all"; // 'all' or 'favorites'

// Get combined data
function getCombinedQuotes() {
  return [...maqolahData, ...customMaqolah];
}

// --- DOM ELEMENTS ---
const maqolahGrid = document.getElementById('maqolahGrid');
const searchInput = document.getElementById('searchInput');
const btnClearSearch = document.getElementById('btnClearSearch');
const authorFilters = document.getElementById('authorFilters');
const categoryFilters = document.getElementById('categoryFilters');
const tabAll = document.getElementById('tabAll');
const tabFavorites = document.getElementById('tabFavorites');
const totalCountEl = document.getElementById('totalCount');
const favCountEl = document.getElementById('favCount');
const gridTitle = document.getElementById('gridTitle');
const gridSubtitle = document.getElementById('gridSubtitle');
const noResults = document.getElementById('noResults');
const btnResetFilters = document.getElementById('btnResetFilters');
const themeToggle = document.getElementById('themeToggle');
const themeToggleIcon = document.getElementById('themeToggleIcon');
const bubbleBg = document.getElementById('bubbleBg');
const toast = document.getElementById('toast');

// Form elements
const tambahForm = document.getElementById('tambahForm');
const inputAuthor = document.getElementById('inputAuthor');
const customAuthorGroup = document.getElementById('customAuthorGroup');
const inputCustomAuthor = document.getElementById('inputCustomAuthor');
const inputCategory = document.getElementById('inputCategory');
const inputArabic = document.getElementById('inputArabic');
const inputTranslation = document.getElementById('inputTranslation');
const btnResetForm = document.getElementById('btnResetForm');

// Modal elements
const kocokModal = document.getElementById('kocokModal');
const btnKocok = document.getElementById('btnKocok');
const btnModalClose = document.getElementById('btnModalClose');
const envelopeAnimation = document.getElementById('envelopeAnimation');
const modalQuoteContainer = document.getElementById('modalQuoteContainer');
const modalAuthorBadge = document.getElementById('modalAuthorBadge');
const modalArabic = document.getElementById('modalArabic');
const modalTranslation = document.getElementById('modalTranslation');
const modalAuthorName = document.getElementById('modalAuthorName');
const modalCategoryBadge = document.getElementById('modalCategoryBadge');
const btnModalCopy = document.getElementById('btnModalCopy');
const btnModalShareWA = document.getElementById('btnModalShareWA');
const btnKocokLagi = document.getElementById('btnKocokLagi');

// Active random quote object for modal actions
let activeModalQuote = null;

// --- INITIALIZE & THEME CONFIG ---
function initApp() {
  // Theme check
  const savedTheme = safeStorage.getItem('theme') || 'light';
  document.documentElement.setAttribute('data-theme', savedTheme);
  themeToggleIcon.textContent = savedTheme === 'dark' ? '☀️' : '🌙';
  
  // Custom Author input visibility
  toggleCustomAuthorField();
  
  // Create animated floating bubbles
  createBubbles(10);
  
  // Render application
  renderApp();
  
  // Event Listeners Setup
  setupEventListeners();
}

// Create floating bubbles for background visual interest
function createBubbles(count) {
  for (let i = 0; i < count; i++) {
    const bubble = document.createElement('div');
    bubble.classList.add('bubble');
    
    // Random sizes and positions
    const size = Math.random() * 80 + 20;
    bubble.style.width = `${size}px`;
    bubble.style.height = `${size}px`;
    bubble.style.left = `${Math.random() * 100}vw`;
    
    // Random animation delays & durations
    bubble.style.animationDuration = `${Math.random() * 15 + 10}s`;
    bubble.style.animationDelay = `${Math.random() * 8}s`;
    
    bubbleBg.appendChild(bubble);
  }
}

// Toggle visibility of Custom Author input field in the creation form
function toggleCustomAuthorField() {
  if (inputAuthor.value === 'custom') {
    customAuthorGroup.style.display = 'block';
    inputCustomAuthor.setAttribute('required', 'true');
  } else {
    customAuthorGroup.style.display = 'none';
    inputCustomAuthor.removeAttribute('required');
  }
}

// Show interactive toast feedback
function showToast(message) {
  toast.textContent = message;
  toast.classList.add('show');
  setTimeout(() => {
    toast.classList.remove('show');
  }, 2500);
}

// --- CORE RENDER FUNCTION ---
function renderApp() {
  const allQuotes = getCombinedQuotes();
  
  // Update badges
  totalCountEl.textContent = allQuotes.length;
  favCountEl.textContent = favorites.length;
  
  // Filter quotes based on search, category, author, and favorites tab
  let filtered = allQuotes.filter(item => {
    // 1. Tab check (Favorites)
    if (currentTab === 'favorites' && !favorites.includes(item.id.toString())) {
      return false;
    }
    
    // 2. Author check
    if (selectedAuthor !== 'all') {
      if (selectedAuthor === 'custom') {
        // Custom quotes are either not Ali/Hikam or defined by user
        if (item.author === "Sayyidina Ali bin Abi Thalib" || item.author.includes("Ibnu Atha'illah")) {
          return false;
        }
      } else {
        if (item.author !== selectedAuthor) {
          return false;
        }
      }
    }
    
    // 3. Category check
    if (selectedCategory !== 'all' && item.category !== selectedCategory) {
      return false;
    }
    
    // 4. Search query check
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      const matchArabic = item.arabic ? item.arabic.toLowerCase().includes(query) : false;
      const matchTrans = item.translation.toLowerCase().includes(query);
      const matchAuthor = item.author.toLowerCase().includes(query);
      const matchCat = item.category.toLowerCase().includes(query);
      
      return matchArabic || matchTrans || matchAuthor || matchCat;
    }
    
    return true;
  });
  
  // Update Grid Title Headers
  let title = "Menampilkan Semua Maqolah";
  if (currentTab === 'favorites') title = "Maqolah Hikmah Favoritmu ❤️";
  else if (selectedAuthor === 'Sayyidina Ali bin Abi Thalib') title = "Nasihat Sayyidina Ali bin Abi Thalib";
  else if (selectedAuthor === 'Syaikh Ibnu Atha'illah (Al-Hikam)') title = "Mutiara Al-Hikam Ibnu Atha'illah";
  else if (selectedAuthor === 'custom') title = "Maqolah Kreasimu & Tokoh Lain ✨";
  
  gridTitle.innerHTML = title;
  gridSubtitle.textContent = `Menemukan ${filtered.length} dari ${allQuotes.length} hikmah`;
  
  // Clear grid
  maqolahGrid.innerHTML = "";
  
  if (filtered.length === 0) {
    noResults.style.display = 'block';
  } else {
    noResults.style.display = 'none';
    
    filtered.forEach(quote => {
      const card = createQuoteCard(quote);
      maqolahGrid.appendChild(card);
    });
  }
}

// Generate single card component
function createQuoteCard(quote) {
  const isFav = favorites.includes(quote.id.toString());
  const isUserMade = quote.id.toString().length > 10; // Simple check since custom IDs use Date.now()
  
  const card = document.createElement('div');
  card.className = 'maqolah-card';
  card.setAttribute('data-id', quote.id);
  
  // Category with emoji
  const catEmojis = {
    "Ilmu": "🧠 Ilmu",
    "Akhlak": "🌸 Akhlak",
    "Sabar": "⏳ Sabar & Syukur",
    "Tawakkal": "🤲 Tawakkal",
    "Kehidupan": "🧭 Kehidupan",
    "Ikhlas": "💎 Ikhlas",
    "Sosial": "👥 Sosial"
  };
  const categoryLabel = catEmojis[quote.category] || `🏷️ ${quote.category}`;
  
  // Tokoh badges
  let authorClass = 'user-made';
  let authorShort = quote.author;
  if (quote.author === "Sayyidina Ali bin Abi Thalib") {
    authorClass = 'ali';
    authorShort = "Sayyidina Ali";
  } else if (quote.author.includes("Ibnu Atha'illah")) {
    authorClass = 'hikam';
    authorShort = "Al-Hikam";
  }
  
  // HTML build
  card.innerHTML = `
    <div>
      <div class="card-badges">
        <span class="badge-tokoh ${authorClass}">${authorShort}</span>
        <span class="badge-cat">${categoryLabel}</span>
      </div>
      
      ${quote.arabic ? `<div class="card-arabic rtl">${quote.arabic}</div>` : ''}
      <div class="card-translation">"${quote.translation}"</div>
    </div>
    
    <div class="card-footer">
      <div class="action-btns">
        <button class="action-btn btn-copy" title="Salin Hikmah ke Papan Klip">
          <i class="fa-solid fa-copy"></i>
        </button>
        <button class="action-btn btn-whatsapp" title="Bagikan ke WhatsApp">
          <i class="fa-brands fa-whatsapp"></i>
        </button>
        ${isUserMade ? `
          <button class="action-btn btn-delete" style="color:#d9381e; border-color:#fadbd8; background:#fdf2f0" title="Hapus Hikmah Kustom">
            <i class="fa-solid fa-trash-can"></i>
          </button>
        ` : ''}
      </div>
      
      <button class="btn-fav ${isFav ? 'active' : ''}" title="${isFav ? 'Hapus dari Favorit' : 'Tambah ke Favorit'}">
        <i class="${isFav ? 'fa-solid' : 'fa-regular'} fa-heart"></i>
      </button>
    </div>
  `;
  
  // Event Attachments inside Card
  const favBtn = card.querySelector('.btn-fav');
  favBtn.addEventListener('click', () => toggleFavorite(quote.id));
  
  const copyBtn = card.querySelector('.btn-copy');
  copyBtn.addEventListener('click', () => copyToClipboard(quote));
  
  const waBtn = card.querySelector('.btn-whatsapp');
  waBtn.addEventListener('click', () => shareToWhatsApp(quote));
  
  if (isUserMade) {
    const deleteBtn = card.querySelector('.btn-delete');
    deleteBtn.addEventListener('click', () => deleteCustomQuote(quote.id));
  }
  
  return card;
}

// --- UTILITY LOGICS: FAVORITE, COPY, SHARE, DELETE ---

function toggleFavorite(id) {
  const idStr = id.toString();
  if (favorites.includes(idStr)) {
    favorites = favorites.filter(favId => favId !== idStr);
    showToast("Dihapus dari Favorit 💔");
  } else {
    favorites.push(idStr);
    showToast("Ditambahkan ke Favorit ❤️");
  }
  safeStorage.setItem('favorites', JSON.stringify(favorites));
  renderApp();
}

function deleteCustomQuote(id) {
  if (confirm("Apakah kamu yakin ingin menghapus hikmah kustom ini?")) {
    customMaqolah = customMaqolah.filter(quote => quote.id !== id);
    safeStorage.setItem('customMaqolah', JSON.stringify(customMaqolah));
    
    // Also remove from favorites if it was there
    favorites = favorites.filter(favId => favId !== id.toString());
    safeStorage.setItem('favorites', JSON.stringify(favorites));
    
    showToast("Hikmah berhasil dihapus 🗑️");
    renderApp();
  }
}

// Formatting string to make it readable and elegant when shared
function formatQuoteText(quote) {
  let shareText = `✨ *MAQOLAH HIKMAH HARI INI* ✨\n\n`;
  
  if (quote.arabic) {
    shareText += `"${quote.arabic}"\n\n`;
  }
  
  shareText += `*Arti:* "${quote.translation}"\n\n`;
  shareText += `*Pemaqolah:* _${quote.author}_\n`;
  shareText += `*Kategori:* ${quote.category}\n\n`;
  shareText += `_________________________\n`;
  shareText += `_Bagikan kehangatan hikmah ini agar menjadi amal jariyah!_ 🌟`;
  
  return shareText;
}

function copyToClipboard(quote) {
  const text = formatQuoteText(quote);
  
  if (navigator.clipboard && window.isSecureContext) {
    navigator.clipboard.writeText(text)
      .then(() => showToast("Hikmah berhasil disalin ke clipboard! 📋"))
      .catch(() => fallbackCopyToClipboard(text));
  } else {
    fallbackCopyToClipboard(text);
  }
}

function fallbackCopyToClipboard(text) {
  const textArea = document.createElement("textarea");
  textArea.value = text;
  textArea.style.top = "0";
  textArea.style.left = "0";
  textArea.style.position = "fixed";
  document.body.appendChild(textArea);
  textArea.focus();
  textArea.select();
  try {
    document.execCommand('copy');
    showToast("Hikmah berhasil disalin! 📋");
  } catch (err) {
    showToast("Gagal menyalin teks 😢");
  }
  document.body.removeChild(textArea);
}

function shareToWhatsApp(quote) {
  const text = encodeURIComponent(formatQuoteText(quote));
  const waUrl = `https://api.whatsapp.com/send?text=${text}`;
  window.open(waUrl, '_blank');
}

// --- EVENT LISTENERS REGISTRATION ---
function setupEventListeners() {
  
  // Theme Toggle
  themeToggle.addEventListener('click', () => {
    const currentTheme = document.documentElement.getAttribute('data-theme');
    const newTheme = currentTheme === 'dark' ? 'light' : 'dark';
    
    document.documentElement.setAttribute('data-theme', newTheme);
    safeStorage.setItem('theme', newTheme);
    themeToggleIcon.textContent = newTheme === 'dark' ? '☀️' : '🌙';
    showToast(`Mode ${newTheme === 'dark' ? 'Malam 🌙' : 'Siang ☀️'} diaktifkan`);
  });
  
  // Search inputs
  searchInput.addEventListener('input', (e) => {
    searchQuery = e.target.value;
    if (searchQuery.trim() !== "") {
      btnClearSearch.style.display = 'block';
    } else {
      btnClearSearch.style.display = 'none';
    }
    renderApp();
  });
  
  btnClearSearch.addEventListener('click', () => {
    searchInput.value = "";
    searchQuery = "";
    btnClearSearch.style.display = 'none';
    renderApp();
    searchInput.focus();
  });
  
  // Reset filter button
  btnResetFilters.addEventListener('click', resetFilters);

  // Author Filters
  authorFilters.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      authorFilters.querySelector('.active').classList.remove('active');
      e.target.classList.add('active');
      selectedAuthor = e.target.getAttribute('data-author');
      renderApp();
    });
  });

  // Category Filters
  categoryFilters.querySelectorAll('.filter-btn').forEach(btn => {
    btn.addEventListener('click', (e) => {
      categoryFilters.querySelector('.active').classList.remove('active');
      e.target.classList.add('active');
      selectedCategory = e.target.getAttribute('data-category');
      renderApp();
    });
  });
  
  // Tab click toggles
  tabAll.addEventListener('click', () => {
    tabFavorites.classList.remove('active');
    tabAll.classList.add('active');
    currentTab = 'all';
    renderApp();
  });
  
  tabFavorites.addEventListener('click', () => {
    tabAll.classList.remove('active');
    tabFavorites.classList.add('active');
    currentTab = 'favorites';
    renderApp();
  });

  // Form Custom Author dynamic showing
  inputAuthor.addEventListener('change', toggleCustomAuthorField);

  // Reset Form
  btnResetForm.addEventListener('click', () => {
    tambahForm.reset();
    toggleCustomAuthorField();
  });

  // Form Submit Handler
  tambahForm.addEventListener('submit', (e) => {
    e.preventDefault();
    
    // Validate custom author
    let finalAuthor = inputAuthor.value;
    if (inputAuthor.value === 'custom') {
      const val = inputCustomAuthor.value.trim();
      if (!val) {
        alert("Mohon masukkan nama tokoh kustom Anda!");
        return;
      }
      finalAuthor = val;
    }
    
    const newQuote = {
      id: Date.now(), // Generate numerical ID based on timestamp
      arabic: inputArabic.value.trim() || null,
      translation: inputTranslation.value.trim(),
      author: finalAuthor,
      category: inputCategory.value
    };
    
    // Save to list
    customMaqolah.unshift(newQuote);
    safeStorage.setItem('customMaqolah', JSON.stringify(customMaqolah));
    
    // Feedback
    showToast("Hikmah kreasimu berhasil ditambahkan! 🌟");
    
    // Reset Form
    tambahForm.reset();
    toggleCustomAuthorField();
    
    // Render and Scroll to cards grid
    renderApp();
    document.querySelector('.cards-grid-container').scrollIntoView({ behavior: 'smooth' });
  });

  // --- MODAL KOCOK HIKMAH ACTIONS ---
  btnKocok.addEventListener('click', openKocokModal);
  btnModalClose.addEventListener('click', closeKocokModal);
  btnKocokLagi.addEventListener('click', runRandomizerAnimation);
  
  // Modal overlay dismiss
  kocokModal.addEventListener('click', (e) => {
    if (e.target === kocokModal) {
      closeKocokModal();
    }
  });

  btnModalCopy.addEventListener('click', () => {
    if (activeModalQuote) copyToClipboard(activeModalQuote);
  });
  
  btnModalShareWA.addEventListener('click', () => {
    if (activeModalQuote) shareToWhatsApp(activeModalQuote);
  });
}

function resetFilters() {
  searchInput.value = "";
  searchQuery = "";
  btnClearSearch.style.display = 'none';
  
  authorFilters.querySelector('.active').classList.remove('active');
  authorFilters.querySelector('[data-author="all"]').classList.add('active');
  selectedAuthor = "all";
  
  categoryFilters.querySelector('.active').classList.remove('active');
  categoryFilters.querySelector('[data-category="all"]').classList.add('active');
  selectedCategory = "all";
  
  tabFavorites.classList.remove('active');
  tabAll.classList.add('active');
  currentTab = 'all';
  
  renderApp();
}

// --- MODAL ACTION CONTROLLERS ---
function openKocokModal() {
  kocokModal.classList.add('open');
  runRandomizerAnimation();
}

function closeKocokModal() {
  kocokModal.classList.remove('open');
}

function runRandomizerAnimation() {
  // Show animated envelope, hide content
  envelopeAnimation.style.display = 'flex';
  modalQuoteContainer.style.display = 'none';
  activeModalQuote = null;
  
  setTimeout(() => {
    // Select quote
    const allQuotes = getCombinedQuotes();
    if (allQuotes.length === 0) {
      alert("Maaf, database sedang kosong!");
      closeKocokModal();
      return;
    }
    
    // Pick from currently filtered quotes if they exist, else pick from everything
    const activeGridQuotes = getFilteredQuotesList();
    const sourceQuotes = activeGridQuotes.length > 0 ? activeGridQuotes : allQuotes;
    
    const randomIndex = Math.floor(Math.random() * sourceQuotes.length);
    const selectedQuote = sourceQuotes[randomIndex];
    activeModalQuote = selectedQuote;
    
    // Fill content
    let authorShort = selectedQuote.author;
    if (selectedQuote.author === "Sayyidina Ali bin Abi Thalib") authorShort = "Sayyidina Ali";
    else if (selectedQuote.author.includes("Ibnu Atha'illah")) authorShort = "Al-Hikam";
    
    modalAuthorBadge.textContent = authorShort;
    
    if (selectedQuote.arabic) {
      modalArabic.textContent = selectedQuote.arabic;
      modalArabic.style.display = 'block';
    } else {
      modalArabic.style.display = 'none';
    }
    
    modalTranslation.textContent = `"${selectedQuote.translation}"`;
    modalAuthorName.textContent = selectedQuote.author;
    
    // Category label
    const catEmojis = {
      "Ilmu": "🧠 Ilmu",
      "Akhlak": "🌸 Akhlak",
      "Sabar": "⏳ Sabar & Syukur",
      "Tawakkal": "🤲 Tawakkal",
      "Kehidupan": "🧭 Kehidupan",
      "Ikhlas": "💎 Ikhlas",
      "Sosial": "👥 Sosial"
    };
    modalCategoryBadge.textContent = catEmojis[selectedQuote.category] || selectedQuote.category;
    
    // Transition views
    envelopeAnimation.style.display = 'none';
    modalQuoteContainer.style.display = 'block';
    
  }, 1300); // 1.3 seconds delay for opening letter feel
}

// Return currently filtered quotes helper
function getFilteredQuotesList() {
  const allQuotes = getCombinedQuotes();
  return allQuotes.filter(item => {
    if (currentTab === 'favorites' && !favorites.includes(item.id.toString())) return false;
    if (selectedAuthor !== 'all') {
      if (selectedAuthor === 'custom') {
        if (item.author === "Sayyidina Ali bin Abi Thalib" || item.author.includes("Ibnu Atha'illah")) return false;
      } else {
        if (item.author !== selectedAuthor) return false;
      }
    }
    if (selectedCategory !== 'all' && item.category !== selectedCategory) return false;
    if (searchQuery.trim() !== "") {
      const query = searchQuery.toLowerCase();
      const matchArabic = item.arabic ? item.arabic.toLowerCase().includes(query) : false;
      const matchTrans = item.translation.toLowerCase().includes(query);
      const matchAuthor = item.author.toLowerCase().includes(query);
      const matchCat = item.category.toLowerCase().includes(query);
      return matchArabic || matchTrans || matchAuthor || matchCat;
    }
    return true;
  });
}

// Run on page load
window.addEventListener('DOMContentLoaded', initApp);
