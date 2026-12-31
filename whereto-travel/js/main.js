/* ==========================================================================
   WHERETO — Interactive 3D Parallax, Sun-Dust Particles & Glass Modals
   ========================================================================== */

(function () {
  'use strict';

  const DESTINATIONS = {
    paris: {
      name: 'Paris, France',
      badge: 'Live 3D View · ★ 4.9',
      season: 'Golden Hour · 19°C',
      flight: 'Direct Business Suite · 8h 40m',
      summary: 'Private rooftop champagne overlooking the Eiffel Tower, sunset Seine cruises, and curated Left Bank atelier walks.'
    },
    rome: {
      name: 'Rome, Italy',
      badge: '3D Landmark · ★ 4.8',
      season: 'Warm Twilight · 22°C',
      flight: 'Evening Arrival · 8h 15m',
      summary: 'After-hours Colosseum subterranean access, Trastevere private dining, and sunlit Roman architectural terraces.'
    },
    london: {
      name: 'London, United Kingdom',
      badge: '3D Landmark · ★ 4.9',
      season: 'Crisp Sunset · 15°C',
      flight: 'Non-Stop Jet · 9h 10m',
      summary: 'Mayfair heritage suites, Thames sunset views beside Elizabeth Tower, and bespoke Bond Street styling concierges.'
    },
    newyork: {
      name: 'New York, USA',
      badge: '3D Landmark · ★ 4.8',
      season: 'Clear Harbor · 18°C',
      flight: 'Ultra Long-Range · 14h 20m',
      summary: 'Private helicopter harbor twilight tours past the Statue of Liberty and skyline penthouses in Tribeca.'
    },
    kyoto: {
      name: 'Kyoto, Japan',
      badge: 'Live 3D View · ★ 5.0',
      season: 'Misty Gold · 17°C',
      flight: 'First-Class Cabin · 7h 50m',
      summary: 'Serene hillside five-story pagodas at dusk, private tea ceremonies in Arashiyama, and luxury ryokan sanctuaries.'
    },
    bali: {
      name: 'Bali, Indonesia',
      badge: 'Trending Escape · ★ 4.9',
      season: 'Tropical Sunset · 28°C',
      flight: 'Direct Island Express · 6h 25m',
      summary: 'Uluwatu cliffside infinity villas, emerald rice terraces in Ubud, and golden-hour oceanfront wellness retreats.'
    },
    switzerland: {
      name: 'Switzerland',
      badge: 'Alpine Luxury · ★ 5.0',
      season: 'Alpine Glow · 11°C',
      flight: 'Scenic Express · 8h 55m',
      summary: 'Lake Lucerne panoramic suites, private Glacier Express cabins, and twilight chalets above Zermatt.'
    },
    kerala: {
      name: 'Kerala, India',
      badge: 'Backwater Sanctuary · ★ 4.9',
      season: 'Golden Palms · 27°C',
      flight: 'Coastal Hop · 2h 10m',
      summary: 'Private teak houseboats drifting through Alleppey at sunset, Munnar misty tea estates, and Ayurvedic spa retreats.'
    }
  };

  /* ---------- 1. Subtle 3D Mouse Parallax on Scene & ROAM ---------- */
  function initParallax() {
    const stage = document.getElementById('wt-scene-stage');
    const roamBack = document.querySelector('.wt-roam-backdrop');
    const roamGlow = document.querySelector('.wt-roam-glow');
    if (!stage || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;

    let targetX = 0;
    let targetY = 0;
    let currX = 0;
    let currY = 0;

    window.addEventListener('mousemove', (e) => {
      const nx = e.clientX / window.innerWidth - 0.5;
      const ny = e.clientY / window.innerHeight - 0.5;
      targetX = nx;
      targetY = ny;
    }, { passive: true });

    function tick() {
      currX += (targetX - currX) * 0.06;
      currY += (targetY - currY) * 0.06;
      stage.style.transform = `translate3d(${-currX * 22}px, ${-currY * 14}px, 0) scale(1.03)`;
      const roamOffset = `translate(calc(-44% + ${currX * 16}px), calc(-50% + ${currY * 10}px))`;
      if (roamBack) roamBack.style.transform = roamOffset;
      if (roamGlow) roamGlow.style.transform = roamOffset;
      requestAnimationFrame(tick);
    }
    requestAnimationFrame(tick);
  }

  /* ---------- 2. Volumetric Golden Sun-Dust Particles ---------- */
  function initParticles() {
    const canvas = document.getElementById('wt-particles');
    if (!canvas || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let width = 0;
    let height = 0;
    const particles = [];
    const COUNT = 48;

    function resize() {
      width = canvas.width = window.innerWidth;
      height = canvas.height = window.innerHeight;
    }
    resize();
    window.addEventListener('resize', resize);

    for (let i = 0; i < COUNT; i++) {
      particles.push({
        x: Math.random() * width,
        y: Math.random() * height,
        r: 0.9 + Math.random() * 2.2,
        vx: -0.15 + Math.random() * 0.35,
        vy: -0.12 - Math.random() * 0.25,
        alpha: 0.25 + Math.random() * 0.55
      });
    }

    function draw() {
      ctx.clearRect(0, 0, width, height);
      for (const p of particles) {
        p.x += p.vx;
        p.y += p.vy;
        if (p.y < -10) p.y = height + 10;
        if (p.x < -10) p.x = width + 10;
        if (p.x > width + 10) p.x = -10;

        ctx.beginPath();
        ctx.arc(p.x, p.y, p.r, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 224, 158, ${p.alpha})`;
        ctx.fill();
      }
      requestAnimationFrame(draw);
    }
    requestAnimationFrame(draw);
  }

  /* ---------- 3. Glass Modal Controller ---------- */
  function openModal(html) {
    const modal = document.getElementById('wt-modal');
    const backdrop = document.getElementById('wt-backdrop');
    const body = document.getElementById('wt-modal-body');
    if (!modal || !backdrop || !body) return;
    body.innerHTML = html;
    modal.classList.add('is-open');
    backdrop.classList.add('is-open');
  }

  function closeModal() {
    const modal = document.getElementById('wt-modal');
    const backdrop = document.getElementById('wt-backdrop');
    if (modal) modal.classList.remove('is-open');
    if (backdrop) backdrop.classList.remove('is-open');
  }

  function showDestination(key) {
    const d = DESTINATIONS[key.toLowerCase()];
    if (!d) {
      openModal(`
        <span class="wt-modal-eyebrow">Global Discovery</span>
        <h2 id="wt-modal-title" class="wt-modal-title">${key}</h2>
        <p class="wt-modal-desc">Curated 3D itineraries, luxury stays, and golden-hour flight routes for <strong>${key}</strong> are ready through our Trip Planner.</p>
        <button type="button" class="wt-btn-coral" data-open-planner>Plan Journey to ${key} &rarr;</button>
      `);
      return;
    }

    openModal(`
      <span class="wt-modal-eyebrow">${d.badge}</span>
      <h2 id="wt-modal-title" class="wt-modal-title">${d.name}</h2>
      <p class="wt-modal-desc">${d.summary}</p>
      <div class="wt-modal-grid">
        <div class="wt-stat-pill"><span>Atmosphere</span><strong>${d.season}</strong></div>
        <div class="wt-stat-pill"><span>Recommended Route</span><strong>${d.flight}</strong></div>
      </div>
      <button type="button" class="wt-btn-coral" data-open-planner>Plan Trip to ${d.name.split(',')[0]} &rarr;</button>
    `);
  }

  function showDestinationsIndex() {
    const cards = Object.entries(DESTINATIONS)
      .map(([key, d]) => `
        <button type="button" class="wt-stat-pill" style="text-align:left;cursor:pointer;" data-open-landmark="${key}">
          <span>${d.badge}</span>
          <strong>${d.name}</strong>
        </button>
      `)
      .join('');

    openModal(`
      <span class="wt-modal-eyebrow">Curated 3D Atlas</span>
      <h2 id="wt-modal-title" class="wt-modal-title">Extraordinary Destinations</h2>
      <p class="wt-modal-desc">Select a landmark or escape below to inspect live 3D details and route recommendations.</p>
      <div class="wt-modal-grid">${cards}</div>
    `);
  }

  function showTripPlanner() {
    openModal(`
      <span class="wt-modal-eyebrow">Bespoke Concierge</span>
      <h2 id="wt-modal-title" class="wt-modal-title">Plan Your Next Journey</h2>
      <p class="wt-modal-desc">Select your destination, travel style, and departure window to preview a tailored luxury itinerary.</p>
      <form id="wt-planner-form" class="wt-planner-form">
        <select aria-label="Destination" required>
          <option value="Paris, France">Paris, France</option>
          <option value="Kyoto, Japan">Kyoto, Japan</option>
          <option value="Bali, Indonesia">Bali, Indonesia</option>
          <option value="Switzerland">Switzerland</option>
          <option value="Kerala, India">Kerala, India</option>
          <option value="Rome, Italy">Rome, Italy</option>
          <option value="London, UK">London, United Kingdom</option>
          <option value="New York, USA">New York, USA</option>
        </select>
        <input type="text" placeholder="Preferred Travel Dates (e.g., Oct 12 – Oct 20)" required>
        <input type="email" placeholder="Your Email for Itinerary Preview" required>
        <button type="submit" class="wt-btn-coral" style="justify-content:center;">Generate Luxury Itinerary &rarr;</button>
        <p id="wt-planner-status" style="font-size:0.84rem;font-weight:600;color:#E0501A;"></p>
      </form>
    `);
  }

  /* ---------- 4. Event Wiring ---------- */
  document.addEventListener('DOMContentLoaded', () => {
    initParallax();
    initParticles();

    const mobileToggle = document.getElementById('wt-mobile-toggle');
    const mobileMenu = document.getElementById('wt-mobile-menu');
    if (mobileToggle && mobileMenu) {
      mobileToggle.addEventListener('click', () => {
        mobileMenu.classList.toggle('is-open');
      });
    }

    const closeBtn = document.getElementById('wt-modal-close');
    const backdrop = document.getElementById('wt-backdrop');
    if (closeBtn) closeBtn.addEventListener('click', closeModal);
    if (backdrop) backdrop.addEventListener('click', closeModal);
    document.addEventListener('keydown', (e) => {
      if (e.key === 'Escape') closeModal();
    });

    const searchForm = document.getElementById('wt-search-form');
    const searchInput = document.getElementById('wt-search-input');
    if (searchForm && searchInput) {
      searchForm.addEventListener('submit', (e) => {
        e.preventDefault();
        const q = searchInput.value.trim();
        if (!q) {
          showDestinationsIndex();
          return;
        }
        showDestination(q);
      });
    }

    document.addEventListener('click', (e) => {
      const landmarkBtn = e.target.closest('[data-open-landmark]');
      if (landmarkBtn) {
        e.preventDefault();
        document.querySelectorAll('.wt-pin-btn').forEach((b) => b.classList.remove('is-active'));
        if (landmarkBtn.classList.contains('wt-pin-btn')) {
          landmarkBtn.classList.add('is-active');
        }
        showDestination(landmarkBtn.getAttribute('data-open-landmark'));
        return;
      }

      if (e.target.closest('[data-open-destinations]')) {
        e.preventDefault();
        showDestinationsIndex();
        return;
      }

      if (e.target.closest('[data-open-planner]')) {
        e.preventDefault();
        showTripPlanner();
        return;
      }

      const quickTag = e.target.closest('[data-quick-search]');
      if (quickTag && searchInput) {
        const dest = quickTag.getAttribute('data-quick-search');
        searchInput.value = dest;
        showDestination(dest);
      }
    });

    document.addEventListener('submit', (e) => {
      if (e.target && e.target.id === 'wt-planner-form') {
        e.preventDefault();
        const status = document.getElementById('wt-planner-status');
        const dest = e.target.querySelector('select').value;
        if (status) {
          status.textContent = `Private itinerary draft prepared for ${dest}. Ready for confirmation.`;
        }
      }
    });
  });
})();
