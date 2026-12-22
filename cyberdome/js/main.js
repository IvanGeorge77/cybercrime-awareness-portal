/* ==========================================================================
   CyberDome – Portal shared navigation behaviour
   - Mobile hamburger drawer (with backdrop + Escape to close)
   - Collapsible desktop sidebar (preference kept in localStorage; this is a
     UI preference only and is never counted as learning progress)
   - Expandable sidebar submenus
   - Active-page highlighting fallback (pages also carry a static active
     class; this keeps highlighting correct if markup drifts)
   - Best-score badges: any element with [data-best-for="<storage key>"]
     shows that activity's stored best score when one exists
   - Latest-quiz readout: [data-quiz-last] shows the latest quiz attempt
   - Footer year: [data-cd-year]
   ========================================================================== */
(function () {
  'use strict';

  var COLLAPSE_KEY = 'cd_portal_sidebar_collapsed';

  function storageGet(key) {
    try { return localStorage.getItem(key); } catch (e) { return null; }
  }
  function storageSet(key, value) {
    try { localStorage.setItem(key, value); } catch (e) { /* ignore */ }
  }

  function normalizePath(path) {
    var p = (path || '').replace(/\\/g, '/');
    if (p.endsWith('/')) p += 'index.html';
    return p.toLowerCase();
  }

  function initSidebar() {
    var sidebar = document.getElementById('cd-sidebar');
    var menuBtn = document.getElementById('cd-menu-btn');
    var closeBtn = document.getElementById('cd-nav-close');
    var backdrop = document.getElementById('cd-sidebar-backdrop');
    var collapseBtn = document.getElementById('cd-collapse-btn');
    if (!sidebar) return;

    function closeDrawer() {
      document.body.classList.remove('cd-nav-open');
      if (menuBtn) menuBtn.setAttribute('aria-expanded', 'false');
    }
    if (menuBtn) {
      menuBtn.addEventListener('click', function () {
        var open = document.body.classList.toggle('cd-nav-open');
        menuBtn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
    }
    if (closeBtn) closeBtn.addEventListener('click', closeDrawer);
    if (backdrop) backdrop.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
    });
    sidebar.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });

    if (collapseBtn) {
      if (storageGet(COLLAPSE_KEY) === '1' && window.matchMedia('(min-width: 901px)').matches) {
        document.body.classList.add('cd-sidebar-collapsed');
        collapseBtn.setAttribute('aria-expanded', 'false');
      } else {
        collapseBtn.setAttribute('aria-expanded', document.body.classList.contains('cd-sidebar-collapsed') ? 'false' : 'true');
      }
      collapseBtn.addEventListener('click', function () {
        var collapsed = document.body.classList.toggle('cd-sidebar-collapsed');
        collapseBtn.setAttribute('aria-expanded', collapsed ? 'false' : 'true');
        storageSet(COLLAPSE_KEY, collapsed ? '1' : '0');
      });
    }

    /* Expandable submenus */
    sidebar.querySelectorAll('.cd-submenu-toggle').forEach(function (btn) {
      var item = btn.closest('.cd-has-submenu');
      if (!item) return;
      btn.addEventListener('click', function () {
        var open = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      /* Auto-open the submenu that contains the active page */
      if (item.querySelector('.cd-nav-link.cd-active')) {
        item.classList.add('is-open');
        btn.setAttribute('aria-expanded', 'true');
      }
    });

    /* Active-page fallback: highlight the nav link matching this URL */
    var current = normalizePath(window.location.pathname);
    var matched = null;
    sidebar.querySelectorAll('.cd-nav-link').forEach(function (link) {
      try {
        var hrefPath = normalizePath(new URL(link.href, window.location.href).pathname);
        if (hrefPath && hrefPath === current) matched = link;
      } catch (e) { /* ignore malformed href */ }
    });
    if (matched && !sidebar.querySelector('.cd-nav-link.cd-active')) {
      matched.classList.add('cd-active');
      var parentItem = matched.closest('.cd-has-submenu');
      if (parentItem) {
        parentItem.classList.add('cd-parent-active', 'is-open');
        var toggle = parentItem.querySelector('.cd-submenu-toggle');
        if (toggle) toggle.setAttribute('aria-expanded', 'true');
      }
    }
  }

  function initBestBadges() {
    document.querySelectorAll('[data-best-for]').forEach(function (el) {
      var raw = storageGet(el.getAttribute('data-best-for'));
      if (raw === null || raw === '') return;
      var value = parseInt(raw, 10);
      if (!Number.isFinite(value)) return;
      var suffix = el.getAttribute('data-best-suffix') || '';
      el.textContent = 'Best score: ' + value + suffix;
    });
  }

  function initQuizLast() {
    document.querySelectorAll('[data-quiz-last]').forEach(function (el) {
      var score = storageGet('cd_quiz_last_score');
      var total = storageGet('cd_quiz_last_total');
      var pct = storageGet('cd_quiz_last_pct');
      if (score === null || total === null) {
        el.textContent = 'No quiz attempt yet in this browser.';
        return;
      }
      el.textContent = 'Latest quiz score: ' + score + ' / ' + total + (pct !== null ? ' (' + pct + '%)' : '') + ' — this is your most recent attempt, not a best score.';
    });
  }

  function initYear() {
    document.querySelectorAll('[data-cd-year]').forEach(function (el) {
      el.textContent = String(new Date().getFullYear());
    });
  }

  document.addEventListener('DOMContentLoaded', function () {
    initSidebar();
    initBestBadges();
    initQuizLast();
    initYear();
  });
})();
