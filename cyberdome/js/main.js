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

    var content = document.querySelector('.cd-main-wrap');
    function closeDrawer() {
      if (!document.body.classList.contains('cd-nav-open')) return;
      document.body.classList.remove('cd-nav-open');
      content.inert = false;
      menuBtn.setAttribute('aria-expanded', 'false');
      menuBtn.focus({ preventScroll: true });
    }
    menuBtn.addEventListener('click', function () {
      document.body.classList.add('cd-nav-open');
      menuBtn.setAttribute('aria-expanded', 'true');
      content.inert = true;
      closeBtn.focus({ preventScroll: true });
    });
    window.matchMedia('(min-width: 901px)').addEventListener('change', closeDrawer);
    closeBtn.addEventListener('click', closeDrawer);
    backdrop.addEventListener('click', closeDrawer);
    document.addEventListener('keydown', function (e) {
      if (e.key === 'Escape') closeDrawer();
    });
    sidebar.querySelectorAll('a').forEach(function (link) {
      link.addEventListener('click', closeDrawer);
    });

    // Preserve a name and a tooltip when only the icons are visible.
    sidebar.querySelectorAll('.cd-brand-link, .cd-nav-link').forEach(function (link) {
      var label = link.textContent.trim().replace(/\s+/g, ' ');
      link.setAttribute('aria-label', label);
      link.title = label;
    });
    function setCollapsed(collapsed) {
      document.body.classList.toggle('cd-sidebar-collapsed', collapsed);
      collapseBtn.setAttribute('aria-expanded', String(!collapsed));
      collapseBtn.title = collapsed ? 'Expand sidebar' : 'Collapse sidebar';
      collapseBtn.setAttribute('aria-label', collapseBtn.title);
    }
    setCollapsed(storageGet(COLLAPSE_KEY) === '1');
    collapseBtn.addEventListener('click', function () {
      var collapsed = !document.body.classList.contains('cd-sidebar-collapsed');
      setCollapsed(collapsed);
      storageSet(COLLAPSE_KEY, collapsed ? '1' : '0');
    });

    /* Expandable submenus */
    sidebar.querySelectorAll('.cd-submenu-toggle').forEach(function (btn) {
      var item = btn.closest('.cd-has-submenu');
      if (!item) return;
      btn.addEventListener('click', function () {
        var open = item.classList.toggle('is-open');
        btn.setAttribute('aria-expanded', open ? 'true' : 'false');
      });
      /* Auto-open the submenu that contains the active page */
      if (item.querySelector('.cd-submenu .cd-nav-link.cd-active')) {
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

  function initLessonProgress() {
    var track = document.querySelector('.cd-segments');
    var count = document.querySelector('.cd-lesson-count');
    if (!track || !count) return;
    var keys = Array.from(document.querySelectorAll('#cd-submenu-learn a'), function (link) {
      return 'cd_learn_complete_' + link.pathname.split('/').pop().replace(/\.html$/, '');
    });
    function refresh() {
      var done = keys.filter(function (key) { return storageGet(key) !== null; }).length;
      track.replaceChildren();
      keys.forEach(function (_, i) {
        var segment = document.createElement('span');
        if (i < done) segment.className = 'filled';
        track.appendChild(segment);
      });
      count.textContent = done + ' of ' + keys.length + ' lessons';
    }
    refresh();
    window.addEventListener('storage', refresh);
    window.addEventListener('pageshow', refresh);
    document.addEventListener('cd-progress-change', refresh);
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
    initLessonProgress();
    initBestBadges();
    initQuizLast();
    initYear();
  });
})();
