/* ==========================================================================
   VÉLORA — Core Interactions, Navigation, Search, Bag Drawer & Reveals
   ========================================================================== */

(function () {
  'use strict';

  const DATA = window.VELORA_DATA || { products: [], articles: [] };
  const STORAGE_KEY = 'velora_bag_preview_v1';

  /* ---------- Utilities ---------- */
  function formatINR(amount) {
    return '₹' + Number(amount).toLocaleString('en-IN');
  }

  function getBag() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      return raw ? JSON.parse(raw) : [];
    } catch (_) {
      return [];
    }
  }

  function saveBag(items) {
    try {
      localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch (_) {
      /* Ignore storage quota issues */
    }
  }

  function escapeHTML(str) {
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;');
  }

  /* ---------- Shared Chrome Injection (Search, Bag, Quick View, Article Modal) ---------- */
  function injectSharedOverlays() {
    if (document.getElementById('velora-backdrop')) return;

    const html = `
      <div id="velora-backdrop" class="overlay-backdrop" aria-hidden="true"></div>

      <!-- Search Overlay -->
      <div id="velora-search-overlay" class="search-overlay" role="dialog" aria-modal="true" aria-label="Search VÉLORA">
        <div class="search-overlay__inner">
          <div class="search-bar-row">
            <input id="velora-search-input" type="search" placeholder="Search handbags, silhouettes, or journal stories..." autocomplete="off" aria-label="Search VÉLORA catalog">
            <button type="button" class="icon-btn" id="velora-search-close" aria-label="Close search">
              <svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
            </button>
          </div>
          <div id="velora-search-results" class="search-results"></div>
        </div>
      </div>

      <!-- Shopping Bag Drawer (Visual Preview Only) -->
      <aside id="velora-bag-drawer" class="bag-drawer" role="dialog" aria-modal="true" aria-label="Shopping Bag Preview">
        <div class="bag-drawer__header">
          <div>
            <span class="eyebrow">Private Selection</span>
            <h2 class="serif-heading" style="font-size:1.65rem;margin-top:0.15rem;">Your Shopping Bag</h2>
          </div>
          <button type="button" class="icon-btn" id="velora-bag-close" aria-label="Close shopping bag">
            <svg viewBox="0 0 24 24"><path d="M18 6L6 18M6 6l12 12"/></svg>
          </button>
        </div>
        <div id="velora-bag-items" class="bag-drawer__items"></div>
        <div class="bag-drawer__footer">
          <div style="display:flex;justify-content:space-between;align-items:baseline;">
            <span class="eyebrow" style="color:var(--espresso);">Estimated Total</span>
            <strong id="velora-bag-total" style="font-family:var(--font-serif);font-size:1.55rem;color:var(--espresso);">₹0</strong>
          </div>
          <p style="font-size:0.78rem;color:var(--text-muted);line-height:1.5;">
            Visual preview only. Private acquisitions and monogramming are arranged through our VÉLORA Client Concierge.
          </p>
          <a href="contact.html" class="btn btn-primary" style="width:100%;">Request Concierge Appointment</a>
        </div>
      </aside>

      <!-- Product Quick View Modal -->
      <div id="velora-quickview" class="modal-dialog" role="dialog" aria-modal="true" aria-label="Product Quick View">
        <button type="button" class="modal-close" id="velora-qv-close" aria-label="Close product details">
          <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <div id="velora-qv-content"></div>
      </div>

      <!-- Journal Article Reader Modal -->
      <div id="velora-article-modal" class="modal-dialog article-modal" role="dialog" aria-modal="true" aria-label="Editorial Article">
        <button type="button" class="modal-close" id="velora-article-close" aria-label="Close article">
          <svg width="16" height="16" viewBox="0 0 24 24" stroke="currentColor" fill="none" stroke-width="1.6"><path d="M18 6L6 18M6 6l12 12"/></svg>
        </button>
        <div id="velora-article-content"></div>
      </div>
    `;

    document.body.insertAdjacentHTML('beforeend', html);
  }

  /* ---------- Overlay State Manager ---------- */
  function closeAllOverlays() {
    const backdrop = document.getElementById('velora-backdrop');
    const ids = ['velora-search-overlay', 'velora-bag-drawer', 'velora-quickview', 'velora-article-modal', 'mobile-drawer'];
    ids.forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.classList.remove('is-open');
    });
    if (backdrop) backdrop.classList.remove('is-open');
    document.body.style.overflow = '';
  }

  function openOverlay(id) {
    closeAllOverlays();
    const el = document.getElementById(id);
    const backdrop = document.getElementById('velora-backdrop');
    if (el) el.classList.add('is-open');
    if (backdrop && id !== 'mobile-drawer') backdrop.classList.add('is-open');
    document.body.style.overflow = 'hidden';
  }

  /* ---------- Header & Mobile Drawer ---------- */
  function initNavigation() {
    const header = document.getElementById('site-header');
    const hamburger = document.getElementById('hamburger-btn');
    const mobileClose = document.getElementById('mobile-close-btn');
    const mobileDrawer = document.getElementById('mobile-drawer');

    if (header && header.classList.contains('site-header--transparent')) {
      const onScroll = () => {
        if (window.scrollY > 40) {
          header.classList.add('is-scrolled');
        } else {
          header.classList.remove('is-scrolled');
        }
      };
      onScroll();
      window.addEventListener('scroll', onScroll, { passive: true });
    }

    if (hamburger && mobileDrawer) {
      hamburger.addEventListener('click', () => openOverlay('mobile-drawer'));
    }
    if (mobileClose) {
      mobileClose.addEventListener('click', closeAllOverlays);
    }
    if (mobileDrawer) {
      mobileDrawer.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', closeAllOverlays);
      });
    }

    document.querySelectorAll('[data-open-search]').forEach((btn) => {
      btn.addEventListener('click', () => {
        openOverlay('velora-search-overlay');
        renderSearchResults('');
        setTimeout(() => {
          const inp = document.getElementById('velora-search-input');
          if (inp) inp.focus();
        }, 180);
      });
    });

    document.querySelectorAll('[data-open-bag]').forEach((btn) => {
      btn.addEventListener('click', () => {
        renderBagDrawer();
        openOverlay('velora-bag-drawer');
      });
    });

    const backdrop = document.getElementById('velora-backdrop');
    if (backdrop) backdrop.addEventListener('click', closeAllOverlays);

    ['velora-search-close', 'velora-bag-close', 'velora-qv-close', 'velora-article-close'].forEach((id) => {
      const el = document.getElementById(id);
      if (el) el.addEventListener('click', closeAllOverlays);
    });

    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeAllOverlays();
    });
  }

  /* ---------- Search ---------- */
  function renderSearchResults(query) {
    const container = document.getElementById('velora-search-results');
    if (!container) return;

    const q = query.trim().toLowerCase();
    const matchedProducts = DATA.products.filter(
      (p) =>
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.collection.toLowerCase().includes(q)
    );
    const matchedArticles = DATA.articles.filter(
      (a) =>
        q &&
        (a.title.toLowerCase().includes(q) || a.category.toLowerCase().includes(q))
    );

    const itemsToShow = matchedProducts.slice(0, 6);

    if (itemsToShow.length === 0 && matchedArticles.length === 0) {
      container.innerHTML = `<p style="grid-column:1/-1;color:var(--text-muted);font-size:0.9rem;">No creations matched “${escapeHTML(query)}”. Try “Tote”, “Shoulder”, “Ivory”, or “Evening”.</p>`;
      return;
    }

    let markup = itemsToShow
      .map(
        (p) => `
        <button type="button" class="search-result-item" data-qv-id="${p.id}">
          <img src="${p.image}" alt="${escapeHTML(p.alt)}">
          <div>
            <span class="eyebrow" style="font-size:0.6rem;">${escapeHTML(p.category)}</span>
            <div style="font-family:var(--font-serif);font-size:1.1rem;color:var(--espresso);">${escapeHTML(p.name)}</div>
            <div style="font-size:0.82rem;color:var(--text-muted);">${formatINR(p.price)}</div>
          </div>
        </button>
      `
      )
      .join('');

    markup += matchedArticles
      .slice(0, 3)
      .map(
        (a) => `
        <a href="journal-${a.id}.html" class="search-result-item">
          <img src="${a.image}" alt="${escapeHTML(a.title)}">
          <div>
            <span class="eyebrow" style="font-size:0.6rem;">Journal · ${escapeHTML(a.category)}</span>
            <div style="font-family:var(--font-serif);font-size:1.05rem;color:var(--espresso);">${escapeHTML(a.title)}</div>
          </div>
        </a>
      `
      )
      .join('');

    container.innerHTML = markup;
  }

  function initSearch() {
    const input = document.getElementById('velora-search-input');
    if (!input) return;
    input.addEventListener('input', (e) => renderSearchResults(e.target.value));
  }

  /* ---------- Bag Preview Logic ---------- */
  function updateBagBadges() {
    const bag = getBag();
    const totalQty = bag.reduce((sum, item) => sum + item.qty, 0);
    document.querySelectorAll('[data-bag-count]').forEach((badge) => {
      badge.dataset.count = String(totalQty);
      badge.textContent = totalQty > 0 ? String(totalQty) : '';
    });
  }

  function addToBag(productId, swatchName) {
    const product = DATA.products.find((p) => p.id === productId);
    if (!product) return;
    const chosenSwatch = swatchName || product.swatches[0].name;
    const bag = getBag();
    const existing = bag.find((item) => item.id === productId && item.swatch === chosenSwatch);
    if (existing) {
      existing.qty += 1;
    } else {
      bag.push({ id: productId, swatch: chosenSwatch, qty: 1 });
    }
    saveBag(bag);
    updateBagBadges();
    renderBagDrawer();
    openOverlay('velora-bag-drawer');
  }

  function renderBagDrawer() {
    const itemsEl = document.getElementById('velora-bag-items');
    const totalEl = document.getElementById('velora-bag-total');
    if (!itemsEl || !totalEl) return;

    const bag = getBag();
    if (bag.length === 0) {
      itemsEl.innerHTML = `
        <div style="padding-block:3rem;text-align:center;">
          <p style="font-family:var(--font-serif);font-size:1.45rem;color:var(--espresso);margin-bottom:0.6rem;">Your bag is currently empty.</p>
          <p style="font-size:0.88rem;color:var(--text-muted);margin-bottom:1.5rem;">Explore our signature silhouettes to curate a private selection.</p>
          <a href="collections.html" class="btn btn-outline">Explore Collections</a>
        </div>
      `;
      totalEl.textContent = formatINR(0);
      return;
    }

    let total = 0;
    itemsEl.innerHTML = bag
      .map((entry, idx) => {
        const product = DATA.products.find((p) => p.id === entry.id);
        if (!product) return '';
        total += product.price * entry.qty;
        return `
          <div class="bag-item">
            <img src="${product.image}" alt="${escapeHTML(product.name)}">
            <div style="display:flex;flex-direction:column;justify-content:space-between;gap:0.4rem;">
              <div>
                <div style="font-family:var(--font-serif);font-size:1.2rem;color:var(--espresso);">${escapeHTML(product.name)}</div>
                <div style="font-size:0.75rem;color:var(--text-muted);">${escapeHTML(entry.swatch)}</div>
              </div>
              <div style="display:flex;align-items:center;justify-content:space-between;">
                <div style="display:inline-flex;align-items:center;gap:0.65rem;border:1px solid var(--border-hairline);padding:0.2rem 0.6rem;font-size:0.8rem;">
                  <button type="button" data-bag-dec="${idx}" aria-label="Decrease quantity">−</button>
                  <span>${entry.qty}</span>
                  <button type="button" data-bag-inc="${idx}" aria-label="Increase quantity">+</button>
                </div>
                <span style="font-size:0.88rem;font-weight:500;">${formatINR(product.price * entry.qty)}</span>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    totalEl.textContent = formatINR(total);
  }

  /* ---------- Product Quick View ---------- */

  function openQuickView(productId) {
    const product = DATA.products.find((p) => p.id === productId);
    const contentEl = document.getElementById('velora-qv-content');
    if (!product || !contentEl) return;

    const swatches = product.swatches
      .map(
        (s, idx) => `
        <button type="button" class="swatch-dot ${idx === 0 ? 'is-selected' : ''}"
          style="width:18px;height:18px;background-color:${s.hex};"
          data-qv-swatch="${escapeHTML(s.name)}"
          aria-label="Select colour ${escapeHTML(s.name)}"></button>
      `
      )
      .join('');

    contentEl.innerHTML = `
      <div class="quickview-grid">
        <div class="quickview-media">
          <img src="${product.image}" alt="${escapeHTML(product.alt)}">
        </div>
        <div class="quickview-body">
          <span class="eyebrow">${escapeHTML(product.collection)} · ${escapeHTML(product.category)}</span>
          <h2 class="serif-heading" style="font-size:2.1rem;">${escapeHTML(product.name)}</h2>
          <div style="font-size:1.15rem;font-weight:500;color:var(--espresso);">${formatINR(product.price)}</div>
          <p style="font-size:0.92rem;color:var(--text-muted);line-height:1.75;">${escapeHTML(product.description)}</p>
          <div>
            <span class="eyebrow" style="color:var(--text-muted);margin-bottom:0.5rem;">Colourway: <strong id="velora-qv-swatch-label" style="color:var(--espresso);">${escapeHTML(product.swatches[0].name)}</strong></span>
            <div style="display:flex;gap:0.6rem;margin-top:0.4rem;">${swatches}</div>
          </div>
          <div class="quickview-specs">
            <div><strong style="color:var(--espresso);">Craft:</strong> ${escapeHTML(product.material)}</div>
            <div><strong style="color:var(--espresso);">Dimensions:</strong> ${escapeHTML(product.dimensions)}</div>
          </div>
          <div style="display:flex;gap:0.75rem;flex-wrap:wrap;margin-top:0.5rem;">
            <button type="button" class="btn btn-primary" id="velora-qv-add" data-product-id="${product.id}" style="flex:1;">Add to Bag</button>
            <a href="contact.html" class="btn btn-outline">Private Inquiry</a>
          </div>
        </div>
      </div>
    `;

    openOverlay('velora-quickview');
  }

  /* ---------- Article Modal ---------- */
  function openArticleModal(articleId) {
    const article = DATA.articles.find((a) => a.id === articleId);
    const contentEl = document.getElementById('velora-article-content');
    if (!article || !contentEl) return;

    const paragraphs = article.body.map((p) => `<p>${escapeHTML(p)}</p>`).join('');
    contentEl.innerHTML = `
      <span class="eyebrow">${escapeHTML(article.category)} · ${escapeHTML(article.date)} · ${escapeHTML(article.readTime)}</span>
      <h2 class="serif-heading" style="font-size:clamp(1.9rem,3.5vw,2.85rem);margin-top:0.75rem;">${escapeHTML(article.title)}</h2>
      <img class="article-modal__img" src="${article.image}" alt="${escapeHTML(article.title)}">
      <div class="article-modal__body">${paragraphs}</div>
    `;
    openOverlay('velora-article-modal');
  }

  /* ---------- Global Delegated Clicks ---------- */
  function initDelegatedEvents() {
    document.addEventListener('click', (e) => {
      const qvTrigger = e.target.closest('[data-qv-id]');
      if (qvTrigger && !e.target.closest('[data-add-bag]')) {
        openQuickView(qvTrigger.getAttribute('data-qv-id'));
        return;
      }

      const addTrigger = e.target.closest('[data-add-bag]');
      if (addTrigger) {
        addToBag(addTrigger.getAttribute('data-add-bag'));
        return;
      }

      const articleTrigger = e.target.closest('[data-article-id]');
      if (articleTrigger) {
        openArticleModal(articleTrigger.getAttribute('data-article-id'));
        return;
      }

      const swatchBtn = e.target.closest('[data-qv-swatch]');
      if (swatchBtn) {
        swatchBtn.parentElement.querySelectorAll('.swatch-dot').forEach((d) => d.classList.remove('is-selected'));
        swatchBtn.classList.add('is-selected');
        const label = document.getElementById('velora-qv-swatch-label');
        if (label) label.textContent = swatchBtn.getAttribute('data-qv-swatch');
        return;
      }

      if (e.target && e.target.id === 'velora-qv-add') {
        const pid = e.target.getAttribute('data-product-id');
        const label = document.getElementById('velora-qv-swatch-label');
        addToBag(pid, label ? label.textContent : '');
        return;
      }

      const incBtn = e.target.closest('[data-bag-inc]');
      if (incBtn) {
        const idx = Number(incBtn.getAttribute('data-bag-inc'));
        const bag = getBag();
        if (bag[idx]) {
          bag[idx].qty += 1;
          saveBag(bag);
          updateBagBadges();
          renderBagDrawer();
        }
        return;
      }

      const decBtn = e.target.closest('[data-bag-dec]');
      if (decBtn) {
        const idx = Number(decBtn.getAttribute('data-bag-dec'));
        const bag = getBag();
        if (bag[idx]) {
          bag[idx].qty -= 1;
          if (bag[idx].qty <= 0) bag.splice(idx, 1);
          saveBag(bag);
          updateBagBadges();
          renderBagDrawer();
        }
      }
    });
  }

  /* ---------- Scroll Reveal & Subtle Parallax ---------- */
  let revealObserver = null;

  function observeReveals() {
    const targets = document.querySelectorAll('[data-reveal]:not(.is-revealed)');
    if (!('IntersectionObserver' in window)) {
      targets.forEach((el) => el.classList.add('is-revealed'));
      return;
    }

    if (!revealObserver) {
      revealObserver = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('is-revealed');
              revealObserver.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.1, rootMargin: '0px 0px -30px 0px' }
      );
    }

    targets.forEach((el) => revealObserver.observe(el));
  }

  function initParallax() {
    const heroImg = document.querySelector('.hero__img');
    if (!heroImg || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let ticking = false;
    window.addEventListener(
      'scroll',
      () => {
        if (ticking) return;
        ticking = true;
        window.requestAnimationFrame(() => {
          const offset = Math.min(window.scrollY * 0.18, 110);
          heroImg.style.transform = `translateY(${offset}px) scale(1.04)`;
          ticking = false;
        });
      },
      { passive: true }
    );
  }

  /* ---------- Page-Specific Initializers (Progressive Enhancement on Static HTML) ---------- */
  function initCollectionsPage() {
    const grid = document.getElementById('collections-grid');
    if (!grid) return;

    const tabsContainer = document.getElementById('collection-filter-tabs');
    const sortSelect = document.getElementById('collection-sort');
    const countLabel = document.getElementById('collection-count');
    const emptyState = document.getElementById('collection-empty');
    const cards = Array.from(grid.querySelectorAll('.product-card'));

    const params = new URLSearchParams(window.location.search);
    let activeCategory = params.get('category') || 'All Handbags';
    let activeCollection = params.get('collection') || '';
    let sortMode = 'featured';

    function render() {
      const ordered = [...cards];
      if (sortMode === 'price-asc') {
        ordered.sort((a, b) => Number(a.dataset.price) - Number(b.dataset.price));
      } else if (sortMode === 'price-desc') {
        ordered.sort((a, b) => Number(b.dataset.price) - Number(a.dataset.price));
      } else if (sortMode === 'newest') {
        ordered.sort((a, b) => Number(b.dataset.new === 'true') - Number(a.dataset.new === 'true'));
      } else {
        ordered.sort((a, b) => Number(a.dataset.order) - Number(b.dataset.order));
      }

      let visibleCount = 0;
      ordered.forEach((card) => {
        const matchesCategory =
          activeCategory === 'All Handbags' || card.dataset.category === activeCategory;
        const matchesCollection =
          !activeCollection || card.dataset.collection === activeCollection;
        const isVisible = matchesCategory && matchesCollection;

        card.style.display = isVisible ? '' : 'none';
        if (isVisible) visibleCount += 1;
        grid.appendChild(card);
      });

      if (countLabel) {
        const suffix = activeCollection ? ` in ${activeCollection}` : '';
        countLabel.textContent = `${visibleCount} ${visibleCount === 1 ? 'Creation' : 'Creations'}${suffix}`;
      }

      if (emptyState) {
        emptyState.style.display = visibleCount === 0 ? '' : 'none';
      }
    }

    if (tabsContainer) {
      const buttons = tabsContainer.querySelectorAll('.filter-tab');
      buttons.forEach((btn) => {
        if (btn.dataset.category === activeCategory) {
          buttons.forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
        }
        btn.addEventListener('click', () => {
          activeCategory = btn.dataset.category;
          activeCollection = '';
          buttons.forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          render();
        });
      });
    }

    if (sortSelect) {
      sortSelect.addEventListener('change', (e) => {
        sortMode = e.target.value;
        render();
      });
    }

    render();
  }

  function initJournalPage() {
    const grid = document.getElementById('journal-articles-grid');
    if (!grid) return;

    const tabsContainer = document.getElementById('journal-filter-tabs');
    const cards = Array.from(grid.querySelectorAll('.journal-card'));
    let activeCat = 'All';

    function render() {
      cards.forEach((card) => {
        const isVisible = activeCat === 'All' || card.dataset.category === activeCat;
        card.style.display = isVisible ? '' : 'none';
      });
    }

    if (tabsContainer) {
      const btns = tabsContainer.querySelectorAll('.filter-tab');
      btns.forEach((btn) => {
        btn.addEventListener('click', () => {
          activeCat = btn.dataset.category;
          btns.forEach((b) => b.classList.remove('is-active'));
          btn.classList.add('is-active');
          render();
        });
      });
    }

    render();
  }

  /* ---------- Forms (Newsletter & Contact) ---------- */
  function initForms() {
    document.querySelectorAll('.js-newsletter-form').forEach((form) => {
      form.addEventListener('submit', (e) => {
        e.preventDefault();
        const input = form.querySelector('input[type="email"]');
        const feedback = form.parentElement.querySelector('.form-feedback');
        if (!input || !feedback) return;

        const val = input.value.trim();
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(val)) {
          feedback.textContent = 'Please enter a valid email address.';
          feedback.classList.add('is-error');
          return;
        }

        feedback.classList.remove('is-error');
        feedback.textContent = 'Welcome to the VÉLORA Private Circle. Expect seasonal dispatches soon.';
        input.value = '';
      });
    });

    const contactForm = document.getElementById('velora-contact-form');
    if (contactForm) {
      contactForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const feedback = document.getElementById('contact-form-feedback');
        const name = contactForm.querySelector('#contact-name');
        const email = contactForm.querySelector('#contact-email');
        const message = contactForm.querySelector('#contact-message');

        if (!name.value.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.value.trim()) || !message.value.trim()) {
          feedback.textContent = 'Kindly complete your name, a valid email address, and your message.';
          feedback.classList.add('is-error');
          return;
        }

        feedback.classList.remove('is-error');
        feedback.textContent = `Thank you, ${name.value.trim()}. Our Client Concierge will respond within 24 hours.`;
        contactForm.reset();
      });
    }
  }

  /* ---------- Boot ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    injectSharedOverlays();
    initNavigation();
    initSearch();
    initDelegatedEvents();
    updateBagBadges();
    initCollectionsPage();
    initJournalPage();
    initForms();
    initParallax();
    observeReveals();
  });
})();
