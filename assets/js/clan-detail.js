/* ============================================================
   MILLENIUM RING · clan-detail.js
   Modal con ficha ampliada al hacer click en un clan
   ============================================================ */

window.MR = window.MR || {};

window.MR.clanDetail = (function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const D = () => window.MR.data;
  const esc = () => window.MR.render.escapeHtml;
  const crest = () => window.MR.render.crestSVG;

  let overlay = null;

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'clan-modal';
    overlay.setAttribute('role', 'dialog');
    overlay.setAttribute('aria-modal', 'true');
    overlay.setAttribute('aria-hidden', 'true');
    overlay.innerHTML = `
      <div class="modal-card">
        <button class="modal-close" aria-label="Cerrar">×</button>
        <div class="modal-content" id="clan-modal-content"></div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.addEventListener('click', e => {
      if (e.target === overlay || e.target.classList.contains('modal-close')) {
        close();
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) close();
    });

    return overlay;
  }

  function buildContent(clan) {
    const escH = esc();
    const esCapitan = window.MR.auth.isCapitanOf(clan);

    // NUEVO: Formulario de invitación (solo visible para el capitán)
    const inviteBox = esCapitan ? `
      <div class="modal-section invite-section">
        <h3>Gestionar Roster</h3>
        <p style="font-size:12px; color:var(--parchment-dim); margin-bottom:10px;">
          Invita a un usuario registrado a unirse a tu equipo.
        </p>
        <div style="display:flex; gap:10px;">
          <input type="text" id="invite-username" placeholder="Nombre de usuario (ej. jugador1)" 
                 style="flex:1; background:var(--ink); border:1px solid var(--line); color:white; padding:8px 12px;">
          <button class="btn-primary" id="btn-invite" style="padding:8px 16px;">Invitar</button>
        </div>
        <div id="invite-error" style="color:var(--ember); font-size:11px; font-family:var(--mono); margin-top:8px;"></div>
      </div>
    ` : '';

    return `
      <div class="modal-header">
        <div class="crest crest-lg">${crest()(clan.tag)}</div>
        <div class="modal-header-text">
          <div class="modal-kicker">#${clan.tag} · Fundado ${clan.fundado} · Rango #${clan.rango}</div>
          <h2 class="modal-title">${escH(clan.nombre)}</h2>
        </div>
        <span class="clan-badge ${clan.estado}">${clan.estado === 'reclutando' ? 'Reclutando' : 'Cerrado'}</span>
      </div>

      <p class="modal-desc">${escH(clan.descripcion)}</p>

      <div class="modal-stats">
        <div class="modal-stat">
          <span class="modal-stat-label">Puntos</span>
          <span class="modal-stat-value">${clan.puntos}</span>
        </div>
        <div class="modal-stat">
          <span class="modal-stat-label">Miembros</span>
          <span class="modal-stat-value">${clan.miembros.length}</span>
        </div>
        <div class="modal-stat">
          <span class="modal-stat-label">Capitán</span>
          <span class="modal-stat-value" style="font-size:14px">${escH(clan.capitan)}</span>
        </div>
      </div>

      <div class="modal-section">
        <h3>Roster</h3>
        <ul class="roster-list">
          ${clan.miembros.map(m => `
            <li>
              <span class="roster-name">${escH(m.nombre)}</span>
              <span class="roster-role">${escH(m.rol)}</span>
              <span class="roster-points">${m.puntos} pts</span>
            </li>
          `).join('')}
        </ul>
      </div>

      ${inviteBox}

      ${clan.trofeos.length ? `
        <div class="modal-section">
          <h3>Trofeos</h3>
          <ul class="trophy-list">
            ${clan.trofeos.map(t => `<li>✦ ${escH(t)}</li>`).join('')}
          </ul>
        </div>
      ` : ''}

      <div class="modal-footer">
        ${clan.estado === 'reclutando'
          ? `<button class="btn-primary modal-cta" data-apply="${clan.id}">Postularse al clan →</button>`
          : `<button class="btn-ghost modal-cta" disabled style="opacity:.5;cursor:not-allowed">Reclutamiento cerrado</button>`}
      </div>
    `;
  }

  function open(clanId) {
    const clan = window.MR.repository.getClanById(clanId);
    if (!clan) return;

    const ov = ensureOverlay();
    $('#clan-modal-content').innerHTML = buildContent(clan);
    ov.classList.add('open');
    ov.setAttribute('aria-hidden', 'false');
    document.body.style.overflow = 'hidden';

    const applyBtn = ov.querySelector('[data-apply]');
    if (applyBtn) {
      applyBtn.addEventListener('click', () => {
        window.MR.ui.showToast(`✦ Postulación enviada a ${clan.nombre}`);
        close();
      });
    }

    // NUEVO: Listener del botón invitar
    const btnInvite = ov.querySelector('#btn-invite');
    if (btnInvite) {
      btnInvite.addEventListener('click', () => {
        const username = ov.querySelector('#invite-username').value.trim();
        const errEl = ov.querySelector('#invite-error');
        errEl.textContent = '';

        if (!username) return;

        try {
          window.MR.repository.invitarMiembro(clan.id, username);
          window.MR.ui.showToast('✦ Invitación enviada');
          ov.querySelector('#invite-username').value = ''; // Limpiar
        } catch (err) {
          errEl.textContent = err.message;
        }
      });
    }
  }

  function close() {
    if (!overlay) return;
    overlay.classList.remove('open');
    overlay.setAttribute('aria-hidden', 'true');
    document.body.style.overflow = '';
  }

  function init() {
    // Delegación: sobrevive a re-renders del grid
    document.addEventListener('click', e => {
      const card = e.target.closest('.clan-card');
      if (card && card.dataset.clanId) open(card.dataset.clanId);
    });
    // Accesibilidad por teclado
    document.addEventListener('keydown', e => {
      if (e.key !== 'Enter' && e.key !== ' ') return;
      const card = e.target.closest('.clan-card');
      if (card && card.dataset.clanId) {
        e.preventDefault();
        open(card.dataset.clanId);
      }
    });
  }

  return { init, open, close };
})();