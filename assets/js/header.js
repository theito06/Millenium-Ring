/* ============================================================
   MILLENIUM RING · header.js
   Renderiza el contenido dinámico del header según la sesión.
   Incluye menú lateral para móviles.
   ============================================================ */
window.MR = window.MR || {};

window.MR.header = (function () {
  'use strict';

  function render() {
    const container = document.getElementById('header-actions');
    const sidebar = document.getElementById('mobile-sidebar');
    if (!container || !sidebar) return;

    const user = window.MR.auth.getCurrentUser();
    const fundarBtn = document.querySelector('[data-action="new-clan"]');

    // 1. Lógica del botón "Fundar Clan"
    if (fundarBtn) {
      if (!user || window.MR.repository.getClanesDeUsuario(user.id).length > 0) {
        fundarBtn.style.display = 'none';
      } else {
        fundarBtn.style.display = '';
      }
    }

    // 2. Renderizar Header de Escritorio
    if (!user) {
      container.innerHTML = `
        <button class="btn-ghost header-login" data-action="open-login">Iniciar sesión</button>
        <button class="btn-primary header-register" data-action="open-register">Crear cuenta</button>
      `;
      renderSidebar(sidebar, null);
      return;
    }

    const isAdmin = user.rol === 'admin';
    const unread = window.MR.notifications.getUnreadCount(user.id);

    container.innerHTML = `
      <div class="bell-wrapper" title="Notificaciones">
        <button class="bell-button" aria-label="Notificaciones">
          <svg viewBox="0 0 24 24" width="20" height="20" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round">
            <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9"/>
            <path d="M13.73 21a2 2 0 0 1-3.46 0"/>
          </svg>
        </button>
        <span class="bell-badge" style="${unread > 0 ? '' : 'display:none'}">${unread}</span>
      </div>
      ${isAdmin ? `<button class="btn-primary header-admin" data-nav="admin">Panel</button>` : ''}
      <button class="btn-ghost header-user" data-nav="perfil">${user.nombre}</button>
      <button class="btn-ghost header-logout" data-action="logout" title="Cerrar sesión">Salir</button>
    `;

    // 3. Renderizar Menú Lateral
    renderSidebar(sidebar, user);
  }

  function renderSidebar(sidebar, user) {
    let html = `
      <div class="sidebar-header">
        <span class="sidebar-title">Menú</span>
        <button class="sidebar-close" id="close-sidebar">×</button>
      </div>
    `;

    if (user) {
      html += `
        <div class="sidebar-user">
          <div class="sidebar-user-name">${user.nombre}</div>
          <div class="sidebar-user-role">${user.rol === 'admin' ? 'Administrador' : 'Duelista'}</div>
        </div>
        <div class="sidebar-nav">
          <button data-nav="home">Inicio</button>
          <button data-nav="clanes">Clanes</button>
          <button data-nav="ligas">Ligas</button>
          <button data-nav="rankings">Rankings</button>
          <button data-nav="recursos">Recursos</button>
          <button data-nav="perfil" class="admin-link">Mi Perfil</button>
          ${user.rol === 'admin' ? `<button data-nav="admin" class="admin-link">Panel Admin</button>` : ''}
        </div>
        <div class="sidebar-footer">
          <button class="btn-ghost" data-action="logout">Cerrar sesión</button>
        </div>
      `;
    } else {
      html += `
        <div class="sidebar-nav">
          <button data-nav="home">Inicio</button>
          <button data-nav="clanes">Clanes</button>
          <button data-nav="ligas">Ligas</button>
          <button data-nav="rankings">Rankings</button>
          <button data-nav="recursos">Recursos</button>
        </div>
        <div class="sidebar-footer">
          <button class="btn-ghost" data-action="open-login">Iniciar sesión</button>
          <button class="btn-primary" data-action="open-register">Crear cuenta</button>
        </div>
      `;
    }

    sidebar.innerHTML = html;

    // Cerrar al hacer clic en un enlace
    sidebar.querySelectorAll('[data-nav]').forEach(btn => {
      btn.addEventListener('click', closeSidebar);
    });
    // Cerrar con la X
    const closeBtn = sidebar.querySelector('#close-sidebar');
    if (closeBtn) closeBtn.addEventListener('click', closeSidebar);
  }

  /* --- Control del Menú Lateral --- */
  function openSidebar() {
    document.getElementById('mobile-sidebar').classList.add('open');
    document.getElementById('mobile-overlay').classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function closeSidebar() {
    document.getElementById('mobile-sidebar').classList.remove('open');
    document.getElementById('mobile-overlay').classList.remove('open');
    document.body.style.overflow = '';
  }

  function init() {
    render();
    
    // Escuchar clics en el botón hamburguesa (lo crearemos en el HTML)
    document.addEventListener('click', e => {
      if (e.target.closest('.mobile-menu-toggle')) {
        e.preventDefault();
        openSidebar();
      }
      if (e.target.id === 'mobile-overlay') {
        closeSidebar();
      }
      if (e.target.closest('[data-action="logout"]')) {
        window.MR.auth.logout();
        window.MR.ui.showToast('✦ Sesión cerrada');
        render();
        window.MR.render.renderClanes();
        window.MR.router.showPage('home');
      }
    });
  }

  return { init, render };
})();