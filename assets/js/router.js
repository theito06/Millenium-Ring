/* ============================================================
   MILLENIUM RING · router.js
   Navegación por hash + sistema de páginas + contadores animados
   ============================================================ */

window.MR = window.MR || {};

window.MR.router = (function () {
  'use strict';

  const $  = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));

  function showPage(id) {

        if (id === 'admin' && !window.MR.auth.isAdmin()) {
      window.MR.ui.showToast('⚠ Acceso restringido');
      id = 'home';
    }
    if (id === 'perfil' && !window.MR.auth.isLoggedIn()) {
      window.MR.ui.showToast('⚠ Inicia sesión primero');
      id = 'home';
    }

    const page = document.getElementById(id);
    if (!page) return;

        // Render dinámico antes de mostrar
    if (id === 'admin' && window.MR.adminPanel) window.MR.adminPanel.render();
    if (id === 'perfil' && window.MR.perfil) window.MR.perfil.render();

    $$('.page').forEach(p => p.classList.remove('active'));
    $$('[data-nav]').forEach(n => n.classList.remove('active'));

    page.classList.add('active');
    $$(`[data-nav="${id}"]`).forEach(n => n.classList.add('active'));

    history.replaceState(null, '', '#' + id);
    window.scrollTo({ top: 0, behavior: 'smooth' });

    if (id === 'home') animateCounters();
  }

  function animateCounters() {
    $$('[data-count]').forEach(el => {
      const target = parseInt(el.dataset.count, 10);
      const dur = 1400;
      const start = performance.now();

      function step(now) {
        const p = Math.min((now - start) / dur, 1);
        const eased = 1 - Math.pow(1 - p, 3);
        el.textContent = Math.round(target * eased).toLocaleString('es');
        if (p < 1) requestAnimationFrame(step);
      }
      el.textContent = '0';
      requestAnimationFrame(step);
    });
  }

  function init() {
    // Clicks delegados: cubre nav y también feature cards con data-nav
    document.addEventListener('click', function (e) {
      const nav = e.target.closest('[data-nav]');
      if (nav) {
        e.preventDefault();
        showPage(nav.dataset.nav);
        return;
      }

      const action = e.target.closest('[data-action]');
      if (action && action.dataset.action === 'join') {
        window.MR.ui.showToast('✦ Solicitud enviada al Discord — revisa tu bandeja');
      }
    });

    // Cambios manuales de hash
    window.addEventListener('hashchange', function () {
      const hash = window.location.hash.replace('#', '') || 'home';
      const current = document.querySelector('.page.active');
      if (!current || current.id !== hash) showPage(hash);
    });

    // Carga inicial
    const hash = window.location.hash.replace('#', '') || 'home';
    showPage(document.getElementById(hash) ? hash : 'home');
  }

  return { init, showPage };
})();