/* ============================================================
   MILLENIUM RING · filters.js
   Filtro de clanes + tabs de rankings
   ============================================================ */

window.MR = window.MR || {};

window.MR.filters = (function () {
  'use strict';

  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  function initClanFilters() {
    const buttons = $$('.filter-btn');
    if (!buttons.length) return;

    buttons.forEach(btn => {
      btn.addEventListener('click', function () {
        buttons.forEach(b => b.classList.remove('active'));
        btn.classList.add('active');

        const filter = btn.dataset.filter;
        $$('.clan-card').forEach(card => {
          const match = filter === 'all' || card.dataset.platform === filter;
          card.style.display = match ? '' : 'none';
        });
      });
    });
  }

  function initRankTabs() {
    const tabs = $$('.rank-tab');
    if (!tabs.length) return;

    tabs.forEach(tab => {
      tab.addEventListener('click', function () {
        tabs.forEach(t => t.classList.remove('active'));
        $$('.rank-view').forEach(v => v.classList.remove('active'));

        tab.classList.add('active');
        const view = document.getElementById('rank-' + tab.dataset.rank);
        if (view) view.classList.add('active');
      });
    });
  }

  function init() {
    initClanFilters();
    initRankTabs();
  }

  return { init };
})();