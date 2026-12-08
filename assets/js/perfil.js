/* ============================================================
   MILLENIUM RING · perfil.js
   Vista #perfil: datos del usuario, estado de su clan, cambio
   de contraseña.
   ============================================================ */
window.MR = window.MR || {};

window.MR.perfil = (function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);

  function render() {
    const section = document.getElementById('perfil');
    if (!section) return;

    const user = window.MR.auth.getCurrentUser();
    if (!user) {
      section.innerHTML = `
        <div class="section-head">
          <div class="section-kicker">Perfil</div>
          <h2 class="section-title">Inicia sesión</h2>
          <p class="section-sub">Necesitas una cuenta para ver tu perfil.</p>
        </div>
      `;
      return;
    }

    const clanes = window.MR.repository.getClanesDeUsuario(user.id);
    const clan = clanes[0];

    section.innerHTML = `
      <div class="section-head">
        <div class="section-kicker">Tu cuenta</div>
        <h2 class="section-title">${escapeHtml(user.nombre)}</h2>
        <p class="section-sub">@${escapeHtml(user.username)} · ${user.rol === 'admin' ? 'Administrador' : 'Duelista'}</p>
      </div>

      <div class="perfil-grid">
        <div class="perfil-card">
          <h3 class="perfil-card-title">Tu clan</h3>
          ${clan ? renderClanBlock(clan) : `
            <p class="perfil-empty">Aún no tienes un clan. Puedes solicitar fundar uno desde la sección Clanes.</p>
            <button class="btn-primary" data-nav="clanes" style="margin-top:14px">Ir a Clanes →</button>
          `}
        </div>

        <div class="perfil-card">
          <h3 class="perfil-card-title">Cambiar contraseña</h3>
          <form id="change-pass-form" class="perfil-form">
            <div class="form-group">
              <label>Contraseña actual</label>
              <input type="password" name="oldPass" required>
            </div>
            <div class="form-group">
              <label>Nueva contraseña</label>
              <input type="password" name="newPass" required minlength="6">
            </div>
            <div class="form-group">
              <label>Confirmar nueva contraseña</label>
              <input type="password" name="confirm" required minlength="6">
            </div>
            <div class="form-error" id="pass-error"></div>
            <button type="submit" class="btn-primary">Actualizar contraseña</button>
          </form>
        </div>
      </div>
    `;

    const form = $('#change-pass-form');
    if (form) {
      form.addEventListener('submit', e => {
        e.preventDefault();
        const fd = new FormData(form);
        const err = $('#pass-error');
        err.textContent = '';
        if (fd.get('newPass') !== fd.get('confirm')) {
          err.textContent = 'Las contraseñas nuevas no coinciden.';
          return;
        }
        try {
          window.MR.auth.changePassword(user.id, fd.get('oldPass'), fd.get('newPass'));
          window.MR.ui.showToast('✦ Contraseña actualizada');
          form.reset();
        } catch (ex) {
          err.textContent = ex.message;
        }
      });
    }
  }

  function renderClanBlock(clan) {
    const estadoMap = {
      pendiente: '⏳ En revisión',
      reclutando: '🟢 Reclutando',
      cerrado: '⚪ Cerrado',
      rechazado: '❌ Rechazado'
    };
    return `
      <div class="perfil-clan">
        <div class="perfil-clan-name">${escapeHtml(clan.nombre)} <span class="tag">#${escapeHtml(clan.tag)}</span></div>
        <div class="perfil-clan-estado estado-${clan.estado}">${estadoMap[clan.estado] || clan.estado}</div>
        <p class="perfil-clan-desc">${escapeHtml(clan.descripcion)}</p>
        ${clan.motivoRechazo ? `<p class="perfil-clan-motivo">Motivo del rechazo: ${escapeHtml(clan.motivoRechazo)}</p>` : ''}
        <div class="perfil-clan-meta">
          <span><b>Miembros:</b> ${clan.miembros.length}</span>
          <span><b>Plataforma:</b> ${clan.plataforma}</span>
        </div>
      </div>
    `;
  }

  function escapeHtml(s) {
    return String(s).replace(/[&<>"']/g, m => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[m]));
  }

  function init() {
    window.addEventListener('hashchange', () => {
      if (window.location.hash === '#perfil') render();
    });
  }

  return { init, render };
})();