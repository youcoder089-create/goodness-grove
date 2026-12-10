// Goodness Grove — Storefront Interactivity (Search, Filters, Inquiry List & WhatsApp Ordering)
(function () {
  const { SELLERS, PACK_SIZES, ICONS, PRODUCTS, CATEGORIES } = window.GOODNESS_GROVE;

  // Resolve weight-specific branded pouch image when available
  function getProductImage(product, packSize) {
    if (product && product.packImages && product.packImages[packSize]) {
      return product.packImages[packSize];
    }
    return product ? product.image : '';
  }

  // App State
  let state = {
    search: '',
    category: 'All Items',
    sort: 'featured',
    onlyFavorites: false,
    favorites: new Set(),
    basket: [], // { id, packSize, qty }
    selectedPackByProduct: {},
    modalProductId: null,
    modalPack: '500g',
    modalQty: 1,
    lastAddedId: null
  };

  // Safe localStorage persistence
  function loadSavedState() {
    try {
      const favs = JSON.parse(localStorage.getItem('gg_favorites') || '[]');
      if (Array.isArray(favs)) state.favorites = new Set(favs);
      const basket = JSON.parse(localStorage.getItem('gg_basket') || '[]');
      if (Array.isArray(basket)) state.basket = basket;
    } catch (e) {}
  }

  function saveState() {
    try {
      localStorage.setItem('gg_favorites', JSON.stringify(Array.from(state.favorites)));
      localStorage.setItem('gg_basket', JSON.stringify(state.basket));
    } catch (e) {}
  }

  // Toast helper
  let toastTimer = null;
  function showToast(msg) {
    const toast = document.getElementById('toast');
    document.getElementById('toastMessage').textContent = msg;
    toast.classList.remove('hidden');
    clearTimeout(toastTimer);
    toastTimer = setTimeout(() => toast.classList.add('hidden'), 2600);
  }

  // Clipboard helper with sandbox-safe fallback
  function copyText(text, successMsg) {
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(() => {
        showToast(successMsg || 'Copied to clipboard');
      }).catch(() => fallbackCopy(text, successMsg));
    } else {
      fallbackCopy(text, successMsg);
    }
  }

  function fallbackCopy(text, successMsg) {
    const ta = document.createElement('textarea');
    ta.value = text;
    ta.style.position = 'fixed';
    ta.style.opacity = '0';
    document.body.appendChild(ta);
    ta.select();
    try {
      document.execCommand('copy');
      showToast(successMsg || 'Copied to clipboard');
    } catch (e) {
      showToast('Please copy manually');
    }
    document.body.removeChild(ta);
  }

  // Build WhatsApp URL for single product
  function buildSingleMessage(product, pack, qty) {
    return `Hello Goodness Grove! I would like to inquire about:\n• ${product.name} (${pack}) × ${qty}\n\nPlease share today's price and availability.`;
  }

  // Build WhatsApp URL for basket
  function buildBasketMessage() {
    const name = document.getElementById('basketCustomerName').value.trim();
    const phone = document.getElementById('basketCustomerPhone').value.trim();
    const city = document.getElementById('basketCustomerCity').value.trim();
    const lines = ['Hello Goodness Grove! I would like to inquire / place an order for:'];
    state.basket.forEach((item, idx) => {
      const prod = PRODUCTS.find(p => p.id === item.id);
      if (prod) {
        lines.push(`${idx + 1}. ${prod.name} — ${item.packSize} (Qty: ${item.qty})`);
      }
    });
    if (name) lines.push(`\nName: ${name}`);
    if (phone) lines.push(`Phone: ${phone}`);
    if (city) lines.push(`Delivery Address: ${city}`);
    lines.push('\nPlease confirm today\'s prices & delivery details.');
    return lines.join('\n');
  }

  // Render Category Tabs
  function renderCategoryTabs() {
    const container = document.getElementById('categoryTabs');
    container.innerHTML = CATEGORIES.map(cat => {
      const count = cat === 'All Items'
        ? PRODUCTS.length
        : PRODUCTS.filter(p => p.category === cat).length;
      const active = state.category === cat;
      return `
        <button
          type="button"
          role="tab"
          aria-selected="${active}"
          data-category="${cat}"
          class="cat-tab shrink-0 inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs sm:text-sm font-semibold transition-all ${
            active
              ? 'bg-forest-900 text-gold-300 shadow-sm'
              : 'bg-cream-50 text-forest-900 hover:bg-cream-100 border border-cream-100'
          }"
        >
          <span>${cat}</span>
          <span class="px-1.5 py-0.5 rounded-md text-[11px] ${active ? 'bg-forest-800 text-gold-200' : 'bg-white text-slate-500'}">${count}</span>
        </button>
      `;
    }).join('');

    container.querySelectorAll('.cat-tab').forEach(btn => {
      btn.addEventListener('click', () => {
        state.category = btn.dataset.category;
        renderCategoryTabs();
        renderProducts();
      });
    });
  }

  // Filter and Sort Products
  function getFilteredProducts() {
    const q = state.search.trim().toLowerCase();
    let list = PRODUCTS.filter(p => {
      if (state.category !== 'All Items' && p.category !== state.category) return false;
      if (state.onlyFavorites && !state.favorites.has(p.id)) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.tagline.toLowerCase().includes(q) ||
        p.aliases.toLowerCase().includes(q)
      );
    });

    if (state.sort === 'az') {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else if (state.sort === 'za') {
      list = [...list].sort((a, b) => b.name.localeCompare(a.name));
    } else if (state.sort === 'category') {
      list = [...list].sort((a, b) => a.category.localeCompare(b.category) || a.name.localeCompare(b.name));
    }
    return list;
  }

  // Render Product Grid
  function renderProducts() {
    const grid = document.getElementById('productGrid');
    const empty = document.getElementById('emptyState');
    const list = getFilteredProducts();

    document.getElementById('visibleCount').textContent = list.length;
    const hasFilters = state.search.trim() !== '' || state.category !== 'All Items' || state.onlyFavorites;
    document.getElementById('resetFiltersBtn').classList.toggle('hidden', !hasFilters);
    document.getElementById('clearSearchBtn').classList.toggle('hidden', state.search.trim() === '');

    if (list.length === 0) {
      grid.innerHTML = '';
      empty.classList.remove('hidden');
      return;
    }

    empty.classList.add('hidden');
    grid.innerHTML = list.map(product => {
      const isFav = state.favorites.has(product.id);
      const selectedPack = state.selectedPackByProduct[product.id] || '500g';
      const inBasketCount = state.basket
        .filter(b => b.id === product.id)
        .reduce((sum, b) => sum + b.qty, 0);
      const isListed = inBasketCount > 0;
      const justAdded = state.lastAddedId === product.id;

      const packItem = state.basket.find(b => b.id === product.id && b.packSize === selectedPack);
      const packQty = packItem ? packItem.qty : 0;
      const cardImage = getProductImage(product, selectedPack);
      const imgClasses = product.isPouch
        ? 'w-full h-full object-contain p-1.5 group-hover:scale-105 transition-transform duration-300'
        : 'w-full h-full object-cover group-hover:scale-105 transition-transform duration-300';
      const imgBg = product.isPouch
        ? 'bg-gradient-to-b from-cream-50 to-cream-100'
        : 'bg-cream-100';

      return `
        <article class="card-hover rounded-2xl overflow-hidden flex flex-col border-2 ${
          isListed
            ? 'border-emerald-600 ring-2 ring-emerald-500/20 bg-emerald-50/35 shadow-md'
            : 'border-cream-100 bg-white'
        } ${justAdded ? 'card-just-added' : ''}">
          <div class="relative aspect-[16/11] ${imgBg} overflow-hidden group cursor-pointer open-modal-trigger" data-id="${product.id}">
            <img src="${cardImage}" alt="${product.name} ${selectedPack}" loading="lazy" decoding="async" class="${imgClasses}" />
            <span class="hidden sm:inline-block absolute top-2.5 left-2.5 px-2.5 py-1 rounded-full bg-forest-950/85 text-gold-300 text-[11px] font-semibold">
              ${product.category}
            </span>
            ${isListed ? `
              <span class="absolute bottom-2 left-2 inline-flex items-center gap-1 px-2 py-0.5 sm:px-2.5 sm:py-1 rounded-full bg-emerald-600 text-white text-[10px] sm:text-[11px] font-bold shadow-md">
                ${ICONS.check}
                <span>In Cart (${inBasketCount})</span>
              </span>
            ` : ''}
            <button
              type="button"
              aria-label="Save ${product.name}"
              data-fav-id="${product.id}"
              class="fav-btn absolute top-2 right-2 w-7 h-7 sm:w-8 sm:h-8 rounded-full bg-white/95 hover:bg-white shadow-sm flex items-center justify-center transition-colors"
            >
              ${isFav ? ICONS.heartFilled : ICONS.heartOutline}
            </button>
          </div>

          <div class="p-2.5 sm:p-4 flex-1 flex flex-col">
            <div class="flex items-start justify-between gap-1.5">
              <h3 class="font-serif text-sm sm:text-lg font-bold text-forest-950 leading-snug cursor-pointer hover:text-forest-700 open-modal-trigger line-clamp-2" data-id="${product.id}">
                ${product.name}
              </h3>
            </div>
            <p class="hidden sm:block text-xs text-slate-600 mt-1.5 leading-relaxed flex-1">${product.tagline}</p>

            <!-- Pack Size Pills -->
            <div class="mt-2 sm:mt-3.5 pt-2 sm:pt-3 border-t border-cream-100">
              <div class="hidden sm:flex items-center justify-between text-[11px] text-slate-500 mb-1.5">
                <span>Pack size:</span>
                <span class="text-forest-800 font-medium">Ask for today's rate</span>
              </div>
              <div class="grid grid-cols-4 gap-1">
                ${PACK_SIZES.map(sz => `
                  <button
                    type="button"
                    data-pack-prod="${product.id}"
                    data-pack-size="${sz}"
                    class="pack-pill py-1 rounded-md sm:rounded-lg text-[10px] sm:text-[11px] font-semibold transition-colors ${
                      selectedPack === sz
                        ? 'bg-forest-900 text-gold-300'
                        : 'bg-cream-50 text-slate-600 hover:bg-cream-100'
                    }"
                  >${sz}</button>
                `).join('')}
              </div>
            </div>

            <!-- Shopping App Actions: Add to Cart (or - qty + stepper) + WhatsApp Inquire -->
            <div class="mt-2.5 sm:mt-3.5 space-y-1.5 sm:space-y-0 sm:grid sm:grid-cols-2 sm:gap-2">
              ${packQty > 0 ? `
                <div class="flex items-center justify-between rounded-xl bg-emerald-600 text-white font-bold overflow-hidden shadow-sm h-9 sm:h-10">
                  <button type="button" data-card-dec="${product.id}" class="card-dec-btn w-8 sm:w-9 h-full flex items-center justify-center hover:bg-emerald-700 text-sm">−</button>
                  <span class="text-xs font-bold">${packQty}</span>
                  <button type="button" data-add-id="${product.id}" class="add-basket-btn w-8 sm:w-9 h-full flex items-center justify-center hover:bg-emerald-700 text-sm">+</button>
                </div>
              ` : `
                <button
                  type="button"
                  data-add-id="${product.id}"
                  class="add-basket-btn w-full inline-flex items-center justify-center gap-1 py-2 sm:py-2.5 px-2 rounded-xl bg-gradient-to-r from-gold-400 to-gold-500 hover:from-gold-300 hover:to-gold-400 text-forest-950 text-[11px] sm:text-xs font-bold shadow-sm transition-colors"
                >
                  ${ICONS.plus}
                  <span>Add to Cart</span>
                </button>
              `}
              <button
                type="button"
                data-id="${product.id}"
                class="open-modal-trigger w-full inline-flex items-center justify-center gap-1 py-2 sm:py-2.5 px-2 rounded-xl bg-forest-900 hover:bg-forest-800 text-gold-300 text-[11px] sm:text-xs font-semibold transition-colors"
              >
                ${ICONS.whatsapp}
                <span>Order / Ask</span>
              </button>
            </div>
          </div>
        </article>
      `;
    }).join('');

    // Attach dynamic listeners
    grid.querySelectorAll('.fav-btn').forEach(btn => {
      btn.addEventListener('click', (e) => {
        e.stopPropagation();
        const id = btn.dataset.favId;
        if (state.favorites.has(id)) {
          state.favorites.delete(id);
          showToast('Removed from Saved');
        } else {
          state.favorites.add(id);
          showToast('Saved for later');
        }
        saveState();
        updateCounters();
        renderProducts();
      });
    });

    grid.querySelectorAll('.pack-pill').forEach(btn => {
      btn.addEventListener('click', () => {
        state.selectedPackByProduct[btn.dataset.packProd] = btn.dataset.packSize;
        renderProducts();
      });
    });

    grid.querySelectorAll('.add-basket-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.addId;
        const pack = state.selectedPackByProduct[id] || '500g';
        addToBasket(id, pack, 1);
      });
    });

    grid.querySelectorAll('.card-dec-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const id = btn.dataset.cardDec;
        const pack = state.selectedPackByProduct[id] || '500g';
        const idx = state.basket.findIndex(b => b.id === id && b.packSize === pack);
        if (idx !== -1) {
          state.basket[idx].qty -= 1;
          if (state.basket[idx].qty <= 0) state.basket.splice(idx, 1);
          saveState();
          updateCounters();
          renderProducts();
          renderBasket();
        }
      });
    });

    grid.querySelectorAll('.open-modal-trigger').forEach(el => {
      el.addEventListener('click', () => openItemModal(el.dataset.id));
    });
  }

  // Basket Operations
  function addToBasket(id, packSize, qty) {
    const existing = state.basket.find(b => b.id === id && b.packSize === packSize);
    if (existing) {
      existing.qty += qty;
    } else {
      state.basket.push({ id, packSize, qty });
    }
    state.lastAddedId = id;
    const prod = PRODUCTS.find(p => p.id === id);
    saveState();
    updateCounters(true);
    renderProducts();
    renderBasket();
    showToast(`Added ${prod ? prod.name : 'item'} (${packSize}) to Cart`);
    setTimeout(() => {
      if (state.lastAddedId === id) state.lastAddedId = null;
    }, 520);
  }

  function updateCounters(animate) {
    const totalQty = state.basket.reduce((sum, item) => sum + item.qty, 0);
    const badge = document.getElementById('basketCountBadge');
    badge.textContent = totalQty;
    const summaryPill = document.getElementById('basketSummaryPill');
    if (summaryPill) summaryPill.textContent = `${totalQty} ${totalQty === 1 ? 'pack' : 'packs'}`;
    if (animate) {
      badge.classList.remove('badge-pop');
      void badge.offsetWidth;
      badge.classList.add('badge-pop');
    }
    document.getElementById('favCountBadge').textContent = state.favorites.size;

    const favBtn = document.getElementById('toggleFavoritesFilterBtn');
    favBtn.classList.toggle('border-rose-400', state.onlyFavorites);
    favBtn.classList.toggle('bg-rose-50', state.onlyFavorites);
  }

  function renderBasket() {
    const container = document.getElementById('basketItemsContainer');
    const footer = document.getElementById('basketFooter');

    if (state.basket.length === 0) {
      footer.classList.add('hidden');
      container.innerHTML = `
        <div class="text-center py-14 px-4">
          <div class="w-14 h-14 rounded-2xl bg-white border border-cream-100 text-gold-600 flex items-center justify-center mx-auto mb-3 shadow-sm">
            <i data-lucide="shopping-bag" class="w-6 h-6"></i>
          </div>
          <h4 class="font-serif text-lg font-bold text-forest-950">Your Cart is empty</h4>
          <p class="text-xs text-slate-600 mt-1.5 leading-relaxed">Add any dry fruits, dates, or chocolates from the catalog to send one organized order message to Goodness Grove.</p>
        </div>
      `;
      lucide.createIcons();
      return;
    }

    footer.classList.remove('hidden');
    container.innerHTML = state.basket.map((item, idx) => {
      const prod = PRODUCTS.find(p => p.id === item.id);
      if (!prod) return '';
      return `
        <div class="p-3 rounded-2xl bg-white border border-cream-100 flex items-center gap-3 shadow-sm">
          <img src="${getProductImage(prod, item.packSize)}" alt="${prod.name} ${item.packSize}" class="w-16 h-12 rounded-xl ${prod.isPouch ? 'object-contain bg-cream-50 p-0.5' : 'object-cover'} shrink-0" />
          <div class="flex-1 min-w-0">
            <p class="font-semibold text-forest-950 text-sm truncate">${prod.name}</p>
            <p class="text-xs text-gold-600 font-medium">${item.packSize}</p>
          </div>
          <div class="flex items-center gap-1.5">
            <button type="button" data-b-idx="${idx}" data-delta="-1" class="basket-qty-btn w-7 h-7 rounded-lg bg-cream-50 hover:bg-cream-100 text-forest-900 font-bold text-sm">−</button>
            <span class="w-5 text-center text-xs font-bold text-forest-950">${item.qty}</span>
            <button type="button" data-b-idx="${idx}" data-delta="1" class="basket-qty-btn w-7 h-7 rounded-lg bg-cream-50 hover:bg-cream-100 text-forest-900 font-bold text-sm">+</button>
            <button type="button" data-b-remove="${idx}" aria-label="Remove item" class="basket-remove-btn ml-1 p-1.5 text-slate-400 hover:text-rose-600">
              ${ICONS.trash}
            </button>
          </div>
        </div>
      `;
    }).join('');

    container.querySelectorAll('.basket-qty-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.bIdx);
        const delta = Number(btn.dataset.delta);
        if (!state.basket[idx]) return;
        state.basket[idx].qty += delta;
        if (state.basket[idx].qty <= 0) state.basket.splice(idx, 1);
        saveState();
        updateCounters();
        renderBasket();
        renderProducts();
      });
    });

    container.querySelectorAll('.basket-remove-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        const idx = Number(btn.dataset.bRemove);
        state.basket.splice(idx, 1);
        saveState();
        updateCounters();
        renderBasket();
        renderProducts();
      });
    });
  }

  // Single-Item Modal
  function openItemModal(productId) {
    const prod = PRODUCTS.find(p => p.id === productId);
    if (!prod) return;
    state.modalProductId = productId;
    state.modalPack = state.selectedPackByProduct[productId] || '500g';
    state.modalQty = 1;

    const mImg = document.getElementById('modalImage');
    mImg.src = getProductImage(prod, state.modalPack);
    mImg.alt = `${prod.name} ${state.modalPack}`;
    mImg.className = prod.isPouch ? 'w-full h-full object-contain bg-forest-900/95 p-2' : 'w-full h-full object-cover';
    document.getElementById('modalCategory').textContent = prod.category;
    document.getElementById('modalTitle').textContent = prod.name;
    document.getElementById('modalDesc').textContent = prod.tagline;

    renderModalControls();
    document.getElementById('itemModal').classList.remove('hidden');
    document.body.classList.add('overflow-hidden');
    lucide.createIcons();
  }

  function closeItemModal() {
    document.getElementById('itemModal').classList.add('hidden');
    document.body.classList.remove('overflow-hidden');
  }

  function renderModalControls() {
    const prod = PRODUCTS.find(p => p.id === state.modalProductId);
    if (!prod) return;

    document.getElementById('modalQtyValue').textContent = state.modalQty;
    const mImg = document.getElementById('modalImage');
    if (mImg) {
      mImg.src = getProductImage(prod, state.modalPack);
      mImg.alt = `${prod.name} ${state.modalPack}`;
      mImg.className = prod.isPouch ? 'w-full h-full object-contain bg-forest-900/95 p-2' : 'w-full h-full object-cover';
    }
    const packWrap = document.getElementById('modalPackOptions');
    packWrap.innerHTML = PACK_SIZES.map(sz => `
      <button
        type="button"
        data-mpack="${sz}"
        class="modal-pack-btn py-1.5 rounded-lg text-xs font-semibold transition-colors ${
          state.modalPack === sz
            ? 'bg-forest-900 text-gold-300'
            : 'bg-cream-50 text-forest-900 hover:bg-cream-100 border border-cream-100'
        }"
      >${sz}</button>
    `).join('');

    packWrap.querySelectorAll('.modal-pack-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        state.modalPack = btn.dataset.mpack;
        renderModalControls();
      });
    });

    const msg = encodeURIComponent(buildSingleMessage(prod, state.modalPack, state.modalQty));
    document.getElementById('modalWa1').href = `https://wa.me/${SELLERS.primary.wa}?text=${msg}`;
    document.getElementById('modalWa2').href = `https://wa.me/${SELLERS.secondary.wa}?text=${msg}`;
  }

  // Basket Drawer Open/Close
  function openBasket() {
    renderBasket();
    const overlay = document.getElementById('basketOverlay');
    overlay.classList.remove('hidden');
    requestAnimationFrame(() => overlay.classList.add('is-open'));
    document.body.classList.add('overflow-hidden');
  }

  function closeBasket() {
    const overlay = document.getElementById('basketOverlay');
    overlay.classList.remove('is-open');
    setTimeout(() => overlay.classList.add('hidden'), 240);
    document.body.classList.remove('overflow-hidden');
  }

  // Sync Search Input
  function applySearch(val, scrollToCatalog) {
    state.search = val;
    const catInput = document.getElementById('catalogSearchInput');
    if (catInput && catInput.value !== val) catInput.value = val;
    // If user searches from hero/catalog while a restrictive category is active and gets 0 matches, switch to All Items automatically
    if (val.trim() !== '' && state.category !== 'All Items') {
      const matchesInCategory = getFilteredProducts().length;
      if (matchesInCategory === 0) {
        state.category = 'All Items';
        renderCategoryTabs();
      }
    }
    renderProducts();
    if (scrollToCatalog) {
      const target = document.getElementById('productGrid');
      if (target) target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  }

  function resetAllFilters() {
    state.search = '';
    state.category = 'All Items';
    state.onlyFavorites = false;
    state.sort = 'featured';
    document.getElementById('catalogSearchInput').value = '';
    document.getElementById('sortSelect').value = 'featured';
    updateCounters();
    renderCategoryTabs();
    renderProducts();
  }

  // Wire static event listeners
  function bindEvents() {
    // Mobile menu
    document.getElementById('mobileMenuBtn').addEventListener('click', () => {
      document.getElementById('mobileMenu').classList.toggle('hidden');
    });
    document.querySelectorAll('.mobile-nav-link').forEach(link => {
      link.addEventListener('click', () => {
        document.getElementById('mobileMenu').classList.add('hidden');
      });
    });

    // Search (single catalog search bar: live input + keyboard clear + Find button + mobile keyboard Search key)
    const catSearchInput = document.getElementById('catalogSearchInput');

    catSearchInput.addEventListener('input', (e) => {
      applySearch(e.target.value, false);
    });
    catSearchInput.addEventListener('search', (e) => {
      applySearch(e.target.value, false);
    });
    document.getElementById('catalogSearchForm').addEventListener('submit', (e) => {
      e.preventDefault();
      catSearchInput.blur();
      applySearch(catSearchInput.value, true);
    });
    document.querySelectorAll('.quick-search-chip').forEach(chip => {
      chip.addEventListener('click', () => applySearch(chip.dataset.quickSearch, true));
    });
    document.getElementById('clearSearchBtn').addEventListener('click', () => applySearch('', false));
    document.getElementById('resetFiltersBtn').addEventListener('click', resetAllFilters);
    document.getElementById('emptyResetBtn').addEventListener('click', resetAllFilters);

    // Sort & Favorites filter
    document.getElementById('sortSelect').addEventListener('change', (e) => {
      state.sort = e.target.value;
      renderProducts();
    });
    document.getElementById('toggleFavoritesFilterBtn').addEventListener('click', () => {
      state.onlyFavorites = !state.onlyFavorites;
      updateCounters();
      renderProducts();
    });

    // Basket controls
    document.getElementById('openBasketBtn').addEventListener('click', openBasket);
    document.getElementById('closeBasketBtn').addEventListener('click', closeBasket);
    document.getElementById('basketOverlay').addEventListener('click', (e) => {
      if (e.target.id === 'basketOverlay') closeBasket();
    });
    document.getElementById('openQuickContactBtn').addEventListener('click', () => {
      if (state.basket.length > 0) {
        openBasket();
      } else {
        document.getElementById('contact').scrollIntoView({ behavior: 'smooth' });
      }
    });

    document.getElementById('sendBasketWa1').addEventListener('click', () => {
      const url = `https://wa.me/${SELLERS.primary.wa}?text=${encodeURIComponent(buildBasketMessage())}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
    document.getElementById('sendBasketWa2').addEventListener('click', () => {
      const url = `https://wa.me/${SELLERS.secondary.wa}?text=${encodeURIComponent(buildBasketMessage())}`;
      window.open(url, '_blank', 'noopener,noreferrer');
    });
    document.getElementById('copyBasketBtn').addEventListener('click', () => {
      copyText(buildBasketMessage(), 'Order list copied to clipboard');
    });
    document.getElementById('clearBasketBtn').addEventListener('click', () => {
      state.basket = [];
      saveState();
      updateCounters();
      renderBasket();
      renderProducts();
      showToast('Cart cleared');
    });

    // Item modal controls
    document.getElementById('closeItemModalBtn').addEventListener('click', closeItemModal);
    document.getElementById('itemModal').addEventListener('click', (e) => {
      if (e.target.id === 'itemModal') closeItemModal();
    });
    document.getElementById('modalQtyMinus').addEventListener('click', () => {
      if (state.modalQty > 1) {
        state.modalQty -= 1;
        renderModalControls();
      }
    });
    document.getElementById('modalQtyPlus').addEventListener('click', () => {
      state.modalQty += 1;
      renderModalControls();
    });
    document.getElementById('modalAddToBasketBtn').addEventListener('click', () => {
      if (state.modalProductId) {
        addToBasket(state.modalProductId, state.modalPack, state.modalQty);
        closeItemModal();
      }
    });
    document.getElementById('modalCopyMsgBtn').addEventListener('click', () => {
      const prod = PRODUCTS.find(p => p.id === state.modalProductId);
      if (prod) {
        copyText(buildSingleMessage(prod, state.modalPack, state.modalQty), 'Inquiry message copied');
      }
    });

    // Copy seller phone numbers
    document.querySelectorAll('.copy-num-btn').forEach(btn => {
      btn.addEventListener('click', () => {
        copyText(btn.dataset.copy, `Copied ${btn.dataset.copy}`);
      });
    });

    // General inquiry form
    document.getElementById('generalInquiryForm').addEventListener('submit', (e) => {
      e.preventDefault();
      const name = document.getElementById('inqName').value.trim();
      const city = document.getElementById('inqCity').value.trim();
      const sellerWa = document.getElementById('inqSeller').value;
      const message = document.getElementById('inqMessage').value.trim();
      const fullText = `Hello Goodness Grove!\nName: ${name}${city ? `\nLocation: ${city}` : ''}\n\nInquiry:\n${message}`;
      window.open(`https://wa.me/${sellerWa}?text=${encodeURIComponent(fullText)}`, '_blank', 'noopener,noreferrer');
      showToast('Opening WhatsApp with your inquiry');
    });

    // Escape key closes modal/drawer
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') {
        closeItemModal();
        closeBasket();
      }
    });
  }

  // Initialize
  loadSavedState();
  bindEvents();
  updateCounters();
  renderCategoryTabs();
  renderProducts();
  lucide.createIcons();
})();
