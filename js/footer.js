/* ==========================================================================
   VÉLORA — Common Shared Footer Component (Static-Friendly for file:// & HTTP)
   Edit this single file to update the footer across all 12 pages.
   ========================================================================== */

(function () {
  'use strict';

  const FOOTER_HTML = `
  <footer class="site-footer">
    <div class="container">
      <div class="footer-grid">
        <div>
          <a href="index.html" class="footer-brand__logo">VÉLORA</a>
          <p class="footer-brand__tagline">Carry Your Identity.</p>
          <p class="footer-brand__desc">A contemporary luxury leather goods maison uniting Milanese architectural clarity with timeless artisanal detail.</p>
          <div class="footer-social" aria-label="Social Media">
            <a href="https://instagram.com" target="_blank" rel="noopener noreferrer" aria-label="VÉLORA on Instagram">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="3" y="3" width="18" height="18" rx="5"/><circle cx="12" cy="12" r="4"/><circle cx="17.5" cy="6.5" r="0.8" fill="currentColor"/></svg>
            </a>
            <a href="https://pinterest.com" target="_blank" rel="noopener noreferrer" aria-label="VÉLORA on Pinterest">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><circle cx="12" cy="12" r="9"/><path d="M9.5 19l1.7-7.2M10.5 14c1.3 1 3.6.7 4.2-1.2.7-2.2-.8-4.3-3.1-4.3-2.5 0-4.1 2-3.5 4.4"/></svg>
            </a>
            <a href="https://youtube.com" target="_blank" rel="noopener noreferrer" aria-label="VÉLORA on YouTube">
              <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6"><rect x="2.5" y="5.5" width="19" height="13" rx="3.5"/><polygon points="10,9.5 16,12 10,14.5" fill="currentColor" stroke="none"/></svg>
            </a>
          </div>
        </div>

        <div>
          <h3 class="footer-heading">Quick Links</h3>
          <ul class="footer-list">
            <li><a href="index.html">Home</a></li>
            <li><a href="trending.html">Trending 2026</a></li>
            <li><a href="about.html">Our Story</a></li>
            <li><a href="journal.html">Fashion Journal</a></li>
            <li><a href="contact.html">Contact &amp; Boutiques</a></li>
          </ul>
        </div>

        <div>
          <h3 class="footer-heading">Collections</h3>
          <ul class="footer-list">
            <li><a href="collections.html">All Handbags</a></li>
            <li><a href="collections.html?category=Tote+Bags">Tote Bags</a></li>
            <li><a href="collections.html?category=Shoulder+Bags">Shoulder Bags</a></li>
            <li><a href="collections.html?category=Crossbody+Bags">Crossbody Bags</a></li>
            <li><a href="collections.html?category=Mini+Bags">Mini Bags</a></li>
            <li><a href="collections.html?category=Evening+Bags">Evening Bags</a></li>
          </ul>
        </div>

        <div>
          <h3 class="footer-heading">Client Concierge</h3>
          <ul class="footer-list">
            <li>concierge@velora-maison.com</li>
            <li>+91 22 4890 7120</li>
            <li>Kala Ghoda Flagship Atelier<br>Mumbai · Milan · Paris</li>
            <li>Mon – Sat · 10:30 AM – 8:00 PM IST</li>
          </ul>
        </div>
      </div>

      <div class="footer-bottom">
        <span>&copy; 2026 VÉLORA Maison. All rights reserved.</span>
        <span class="footer-dev-credit">Developed by <span class="footer-dev-credit__brand">6th Civilian Corporation</span></span>
      </div>
    </div>
  </footer>`;

  const mount = document.getElementById('common-footer');
  if (mount) {
    mount.outerHTML = FOOTER_HTML;
  }
})();
