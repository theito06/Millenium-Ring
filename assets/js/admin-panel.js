/* ============================================================
   MILLENIUM RING · admin-panel.js
   Panel #admin con tabs: Solicitudes, Clanes, Usuarios.
   ============================================================ */
window.MR = window.MR || {};

window.MR.adminPanel = (function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const $$ = (s, c = document) => Array.from(c.querySelectorAll(s));
  let currentTab = 'solicitudes';

  function render() {
    const section = document.getElementById('admin');
    if (!section) return;

    if (!window.MR.auth.isAdmin()) {
      section.innerHTML = `
        <div class="section-head">
          <div class="section-kicker">Acceso restringido</div>
          <h2 class="section-title">Zona de administradores</h2>
          <p class="section-sub">Debes iniciar sesión como administrador para ver esta página.</p>
        </div>
      `;
      return;
    }

    section.innerHTML = `
      <div class="section-head">
        <div class="section-kicker">Panel de administración</div>
        <h2 class="section-title">Centro de control</h2>
        <p class="section-sub">Gestiona clanes, usuarios y solicitudes pendientes.</p>
      </div>
      <div class="admin-tabs">
        <button class="admin-tab ${currentTab === 'solicitudes' ? 'active' : ''}" data-tab="solicitudes">Solicitudes</button>
        <button class="admin-tab ${currentTab === 'clanes' ? 'active' : ''}" data-tab="clanes">Clanes</button>
        <button class="admin-tab ${currentTab === 'usuarios' ? 'active' : ''}" data-tab="usuarios">Usuarios</button>
      </div>
      <div id="admin-content"></div>
    `;

    $$('.admin-tab').forEach(t => {
      t.addEventListener('click', () => {
        currentTab = t.dataset.tab;
        render();
      });
    });

    renderTab();
  }

  function renderTab() {
    const content = $('#admin-content');
    if (!content) return;
    if (currentTab === 'solicitudes') renderSolicitudes(content);
    else if (currentTab === 'clanes') renderClanes(content);
    else if (currentTab === 'usuarios') renderUsuarios(content);
  }

  function renderSolicitudes(content) {
    const pendientes = window.MR.repository.getClanesPendientes();
    if (!pendientes.length) {
      content.innerHTML = `<div class="admin-empty">✦ No hay solicitudes pendientes</div>`;
      return;
    }
    content.innerHTML = `
      <div class="solicitud-list">
        ${pendientes.map(c => `
          <div class="solicitud-card">
            <div class="solicitud-header">
              <div>
                <h3>${escapeHtml(c.nombre)} <span class="tag">#${escapeHtml(c.tag)}</span></h3>
                <div class="solicitud-meta">
                  Solicitado por <b>${escapeHtml(c.solicitante || '—')}</b> · ${c.plataforma.toUpperCase()}
                </div>
              </div>
            </div>
            <p class="solicitud-desc">${escapeHtml(c.descripcion)}</p>
            <div class="solicitud-actions">
              <button class="btn-primary" data-approve="${c.id}">✓ Aprobar</button>
              <button class="btn-ghost" data-reject="${c.id}">✗ Rechazar</button>
            </div>
          </div>
        `).join('')}
      </div>
    `;

    content.querySelectorAll('[data-approve]').forEach(b => {
      b.addEventListener('click', () => {
        window.MR.repository.aprobarClan(b.dataset.approve);
        window.MR.ui.showToast('✦ Clan aprobado');
        renderTab();
      });
    });
    content.querySelectorAll('[data-reject]').forEach(b => {
      b.addEventListener('click', () => {
        const motivo = prompt('Motivo del rechazo (visible para el solicitante):');
        if (motivo === null) return;
        window.MR.repository.rechazarClan(b.dataset.reject, motivo || 'Sin motivo especificado');
        window.MR.ui.showToast('✦ Clan rechazado');
        renderTab();
      });
    });
  }

  function renderClanes(content) {
    const clanes = window.MR.repository.getAllClanes();
    content.innerHTML = `
      <div class="admin-table-wrap">
        <table class="rank-table">
          <thead><tr>
            <th>Nombre</th><th>Tag</th><th>Estado</th><th>Plataforma</th><th>Miembros</th><th></th>
          </tr></thead>
          <tbody>
            ${clanes.map(c => `
              <tr>
                <td class="name">${escapeHtml(c.nombre)}</td>
                <td class="stat">${escapeHtml(c.tag)}</td>
                <td class="stat"><span class="estado-pill estado-${c.estado}">${c.estado}</span></td>
                <td class="stat">${c.plataforma}</td>
                <td class="stat">${c.miembros.length}</td>
                <td class="stat"><button class="btn-ghost btn-sm" data-del-clan="${c.id}">Eliminar</button></td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
    content.querySelectorAll('[data-del-clan]').forEach(b => {
      b.addEventListener('click', () => {
        if (!confirm('¿Eliminar este clan? Esta acción no se puede deshacer.')) return;
        window.MR.repository.deleteClan(b.dataset.delClan);
        window.MR.ui.showToast('✦ Clan eliminado');
        renderTab();
      });
    });
  }

  function renderUsuarios(content) {
    const users = window.MR.auth.getAllUsers();
    content.innerHTML = `
      <div class="admin-table-wrap">
        <table class="rank-table">
          <thead><tr><th>Usuario</th><th>Nombre</th><th>Rol</th><th>Discord</th><th>Creado</th></tr></thead>
          <tbody>
            ${users.map(u => `
              <tr>
                <td class="name">@${escapeHtml(u.username)}</td>
                <td class="stat">${escapeHtml(u.nombre)}</td>
                <td class="stat"><span class="estado-pill ${u.rol === 'admin' ? 'estado-reclutando' : ''}">${u.rol}</span></td>
                <td class="stat">${u.discord ? escapeHtml(u.discord) : '—'}</td>
                <td class="stat">${new Date(u.creadoEn).toLocaleDateString('es')}</td>
              </tr>
            `).join('')}
          </tbody>
        </table>
      </div>
    `;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[m]));
  }

  function init() {
    // Re-renderizar al cambiar de ruta a #admin
    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#admin') render();
    });
  }

  return { init, render };
})();