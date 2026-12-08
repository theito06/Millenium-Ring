/* ============================================================
   MILLENIUM RING · notifications.js
   Sistema de notificaciones por usuario + campana en el header.
   ============================================================ */
window.MR = window.MR || {};

window.MR.notifications = (function () {
  'use strict';

  const STORAGE_KEY = 'mr_notifications';
  const $ = (s, c = document) => c.querySelector(s);

  function getAll() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (e) { return []; }
  }
  function save(list) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(list));
  }

  function create(userId, tipo, titulo, mensaje, enlace, metadata) {
    const list = getAll();
    list.push({
      id: 'n-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      userId,
      tipo,          // 'solicitud-clan' | 'clan-aprobado' | 'clan-rechazado' | 'invitacion-clan'
      titulo,
      mensaje,
      enlace: enlace || null,
      leida: false,
      metadata: metadata || null,
      creadaEn: new Date().toISOString()
    });
    save(list);
  }

  function getForUser(userId) {
    return getAll()
      .filter(n => n.userId === userId)
      .sort((a, b) => new Date(b.creadaEn) - new Date(a.creadaEn));
  }

  function getUnreadCount(userId) {
    return getAll().filter(n => n.userId === userId && !n.leida).length;
  }

  function markAsRead(id) {
    const list = getAll();
    const n = list.find(x => x.id === id);
    if (n) { n.leida = true; save(list); }
  }

  function markAllAsRead(userId) {
    const list = getAll();
    list.forEach(n => { if (n.userId === userId) n.leida = true; });
    save(list);
  }

  /* ---------- Render campana ---------- */
  let dropdownEl = null;

  function renderBell() {
    const actions = document.getElementById('header-actions');
    if (!actions) return;
    const user = window.MR.auth.getCurrentUser();
    if (!user) return;

    const existing = actions.querySelector('.bell-wrapper');
    if (!existing) return;

    const unread = getUnreadCount(user.id);
    const badge = existing.querySelector('.bell-badge');
    if (badge) {
      badge.textContent = unread;
      badge.style.display = unread > 0 ? '' : 'none';
    }
    if (dropdownEl && dropdownEl.classList.contains('open')) {
      renderDropdownContent(user);
    }
  }

  function renderDropdownContent(user) {
    if (!dropdownEl) return;
    const list = getForUser(user.id).slice(0, 12);
    const body = dropdownEl.querySelector('.notif-list');
    if (!body) return;

    if (!list.length) {
      body.innerHTML = `<div class="notif-empty">No tienes notificaciones</div>`;
      return;
    }

    body.innerHTML = list.map(n => {
      let actionHtml = '';
      // Si es una invitación sin leer, mostramos botones
      if (n.tipo === 'invitacion-clan' && !n.leida && n.metadata) {
        actionHtml = `
          <div class="notif-actions">
            <button class="btn-primary btn-xs" data-inv-accept="${n.metadata.invId}">Aceptar</button>
            <button class="btn-ghost btn-xs" data-inv-reject="${n.metadata.invId}">Rechazar</button>
          </div>
        `;
      }

      return `
        <div class="notif-item ${n.leida ? 'read' : 'unread'}" data-notif-id="${n.id}" data-enlace="${n.enlace || ''}">
          <div class="notif-icon">${iconFor(n.tipo)}</div>
          <div class="notif-body">
            <div class="notif-title">${escapeHtml(n.titulo)}</div>
            <div class="notif-msg">${escapeHtml(n.mensaje)}</div>
            <div class="notif-time">${timeAgo(n.creadaEn)}</div>
            ${actionHtml}
          </div>
        </div>
      `;
    }).join('');
  }

  function iconFor(tipo) {
    return {
      'solicitud-clan': '🆕',
      'clan-aprobado': '✅',
      'clan-rechazado': '❌',
      'invitacion-clan': '✉️'
    }[tipo] || '🔔';
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[m]));
  }

  function timeAgo(iso) {
    const diff = Date.now() - new Date(iso).getTime();
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'ahora';
    if (mins < 60) return `hace ${mins} min`;
    const hrs = Math.floor(mins / 60);
    if (hrs < 24) return `hace ${hrs} h`;
    const days = Math.floor(hrs / 24);
    return `hace ${days} d`;
  }

  function openDropdown(user) {
    if (!dropdownEl) {
      dropdownEl = document.createElement('div');
      dropdownEl.className = 'notif-dropdown';
      dropdownEl.innerHTML = `
        <div class="notif-header">
          <span>Notificaciones</span>
          <button class="notif-mark-all">Marcar todas</button>
        </div>
        <div class="notif-list"></div>
      `;
      document.body.appendChild(dropdownEl);

      dropdownEl.addEventListener('click', e => {
        const currentUser = window.MR.auth.getCurrentUser();

        // ── 1. Aceptar invitación ──────────────────────────────
        const acceptBtn = e.target.closest('[data-inv-accept]');
        if (acceptBtn) {
          e.stopPropagation();
          const invId = acceptBtn.dataset.invAccept;
          window.MR.repository.responderInvitacion(invId, true);
          if (currentUser) markAllAsRead(currentUser.id); // Simplificado
          window.MR.ui.showToast('✦ Te has unido al clan');
          renderBell();
          renderDropdownContent(currentUser);
          return;
        }

        // ── 2. Rechazar invitación ─────────────────────────────
        const rejectBtn = e.target.closest('[data-inv-reject]');
        if (rejectBtn) {
          e.stopPropagation();
          const invId = rejectBtn.dataset.invReject;
          window.MR.repository.responderInvitacion(invId, false);
          if (currentUser) markAllAsRead(currentUser.id);
          window.MR.ui.showToast('✦ Invitación rechazada');
          renderBell();
          renderDropdownContent(currentUser);
          return;
        }

        // ── 3. Marcar todas como leídas ────────────────────────
        if (e.target.classList.contains('notif-mark-all')) {
          if (currentUser) {
            markAllAsRead(currentUser.id);
            renderBell();
            renderDropdownContent(currentUser);
          }
          return;
        }

        // ── 4. Click normal en una notificación ────────────────
        const item = e.target.closest('.notif-item');
        if (item) {
          markAsRead(item.dataset.notifId);
          const enlace = item.dataset.enlace;
          if (enlace) {
            closeDropdown();
            window.MR.router.showPage(enlace);
          } else if (currentUser) {
            renderBell();
            renderDropdownContent(currentUser);
          }
        }
      });
    }
    renderDropdownContent(user);
    dropdownEl.classList.add('open');
    positionDropdown();
  }

  function positionDropdown() {

    if (window.innerWidth <= 900) return;

    const bell = document.querySelector('.bell-wrapper');
    if (!bell || !dropdownEl) return;
    const r = bell.getBoundingClientRect();
    dropdownEl.style.top = (r.bottom + 8) + 'px';
    dropdownEl.style.right = (window.innerWidth - r.right) + 'px';
  }

  function closeDropdown() {
    if (dropdownEl) dropdownEl.classList.remove('open');
  }

  function init() {
    document.addEventListener('click', e => {
      const bell = e.target.closest('.bell-wrapper');
      if (bell) {
        e.preventDefault();
        const user = window.MR.auth.getCurrentUser();
        if (!user) return;
        if (dropdownEl && dropdownEl.classList.contains('open')) closeDropdown();
        else openDropdown(user);
        return;
      }
      if (dropdownEl && !e.target.closest('.notif-dropdown')) closeDropdown();
    });
    window.addEventListener('resize', () => {
      if (dropdownEl && dropdownEl.classList.contains('open')) positionDropdown();
    });
  }

  return { init, create, getForUser, getUnreadCount, markAsRead, markAllAsRead, renderBell };
})();