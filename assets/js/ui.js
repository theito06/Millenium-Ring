/* ============================================================
   MILLENIUM RING · ui.js
   Sistema de toast + mensaje de bienvenida
   ============================================================ */

window.MR = window.MR || {};

window.MR.ui = (function () {
  'use strict';

  let toastTimer = null;

  function showToast(message) {
    const t = document.getElementById('toast');
    if (!t) return;

    t.textContent = message;
    t.classList.add('show');

    clearTimeout(toastTimer);
    toastTimer = setTimeout(function () {
      t.classList.remove('show');
    }, 3000); // <-- CAMBIADO A 3000 (3 segundos exactos)
  }
  
  function welcome() {
    if (sessionStorage.getItem('mr_seen')) return;
    sessionStorage.setItem('mr_seen', '1');
    setTimeout(function () {
      showToast('✦ Bienvenido a Millenium Ring · BETA v0.3');
    }, 1200);
  }

  function init() {
    // Reservado para futuros inicializadores de UI
  }

  return { init, showToast, welcome, openLoginModal, openRegisterModal };
})();

  function openLoginModal() {
    // Se conectará en el script de auth modal (ver punto 14 en index.html)
    if (window.MR.authModal) window.MR.authModal.open('login');
  }
  function openRegisterModal() {
    if (window.MR.authModal) window.MR.authModal.open('register');
  }