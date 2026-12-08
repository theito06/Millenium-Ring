/* ============================================================
   MILLENIUM RING · clan-form.js
   Modal para fundar un nuevo clan
   ============================================================ */
window.MR = window.MR || {};

window.MR.clanForm = (function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  let overlay = null;

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'modal-overlay';
    overlay.id = 'clan-form-modal';
    
    overlay.innerHTML = `
      <div class="modal-card">
        <button class="modal-close" aria-label="Cerrar">×</button>
        <div class="modal-content">
          <div class="modal-header" style="display:block; border:none; padding-bottom:0; margin-bottom:20px;">
            <div class="modal-kicker">Fundar un nuevo clan</div>
            <h2 class="modal-title">Registra tu equipo</h2>
            <p class="modal-desc" style="margin-top:10px; margin-bottom:0;">Una vez registrado, podrás invitar a tus miembros y competir en la próxima temporada.</p>
          </div>
          
          <form id="form-nuevo-clan" novalidate>
            <div class="form-row">
              <div class="form-group">
                <label for="cf-nombre">Nombre del Clan *</label>
                <input type="text" id="cf-nombre" name="nombre" required maxlength="30" placeholder="Ej: Dragones de Kairyu">
              </div>
              <div class="form-group" style="max-width:110px;">
                <label for="cf-tag">Tag *</label>
                <input type="text" id="cf-tag" name="tag" required maxlength="4" placeholder="DRG" style="text-transform:uppercase;">
              </div>
            </div>

            <div class="form-row">
              <div class="form-group">
                <label for="cf-plataforma">Plataforma *</label>
                <select id="cf-plataforma" name="plataforma" required>

                  <option value="md">Master Duel</option>

                </select>
              </div>
              <div class="form-group">
                <label for="cf-estado">Estado *</label>
                <select id="cf-estado" name="estado" required>
                  <option value="reclutando">Reclutando</option>
                  <option value="cerrado">Cerrado</option>
                </select>
              </div>
            </div>

            <div class="form-group">
              <label for="cf-capitan">Nombre del Capitán *</label>
              <input type="text" id="cf-capitan" name="capitan" required maxlength="20" placeholder="Tu nombre de duelista">
            </div>

            <div class="form-group">
              <label for="cf-descripcion">Descripción / Reglas *</label>
              <textarea id="cf-descripcion" name="descripcion" required maxlength="200" rows="3" placeholder="Describe el estilo de tu equipo, requisitos, horarios..."></textarea>
            </div>

            <div class="form-error" id="cf-error"></div>

            <div class="modal-footer" style="margin-top:10px; display:flex; gap:10px;">
              <button type="button" class="btn-ghost" id="cf-cancelar" style="flex:1;">Cancelar</button>
              <button type="submit" class="btn-primary" style="flex:2; justify-content:center;">Crear Clan</button>
            </div>
          </form>
        </div>
      </div>
    `;
    document.body.appendChild(overlay);

    overlay.addEventListener('click', e => {
      if (e.target === overlay || e.target.classList.contains('modal-close') || e.target.id === 'cf-cancelar') {
        close();
      }
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) close();
    });

    $('#form-nuevo-clan').addEventListener('submit', handleSubmit);
    return overlay;
  }

  function handleSubmit(e) {
    e.preventDefault();
    const form = e.target;
    const errorEl = $('#cf-error');
    errorEl.textContent = '';

    const user = window.MR.auth.getCurrentUser();
    if (!user) {
      errorEl.textContent = 'Debes iniciar sesión para fundar un clan.';
      return;
    }

    const yaTiene = window.MR.repository.getClanesDeUsuario(user.id);
    if (yaTiene.length) {
      errorEl.textContent = 'Ya tienes un clan (pendiente o aprobado). No puedes crear otro.';
      return;
    }

    const data = Object.fromEntries(new FormData(form).entries());
    if (!data.nombre || !data.tag || !data.capitan || !data.descripcion) {
      errorEl.textContent = 'Por favor, completa todos los campos.';
      return;
    }

    try {
      window.MR.repository.addClan({
        nombre: data.nombre,
        tag: data.tag.toUpperCase(),
        plataforma: data.plataforma,
        estado: 'pendiente',
        capitan: data.capitan,
        capitanId: user.id,
        solicitante: user.nombre,
        descripcion: data.descripcion
      });
      close();
      form.reset();
      window.MR.render.renderClanes();
      window.MR.header.render();
      window.MR.notifications.renderBell();
      window.MR.ui.showToast('✦ Solicitud enviada. Espera la aprobación de un admin.');
      if (window.location.hash !== '#clanes') window.MR.router.showPage('clanes');
    } catch (err) {
      console.error(err);
      errorEl.textContent = 'Hubo un error. Intenta de nuevo.';
    }
  }

  function open() {
    const ov = ensureOverlay();
    ov.classList.add('open');
    document.body.style.overflow = 'hidden';
    setTimeout(() => $('#cf-nombre').focus(), 100);
  }

  function close() {
    if (overlay) {
      overlay.classList.remove('open');
      document.body.style.overflow = '';
    }
  }

  function init() {
    document.addEventListener('click', e => {
      const btn = e.target.closest('[data-action="new-clan"]');
      if (!btn) return;
      e.preventDefault();
      const user = window.MR.auth.getCurrentUser();
      if (!user) {
        window.MR.ui.showToast('⚠ Inicia sesión para fundar un clan');
        return;
      }
      const yaTiene = window.MR.repository.getClanesDeUsuario(user.id);
      if (yaTiene.length) {
        window.MR.ui.showToast('⚠ Ya tienes un clan registrado');
        return;
      }
      open();
    });
  }

  return { init, open, close };
})();