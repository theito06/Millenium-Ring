/* ============================================================
   MILLENIUM RING · auth-modal.js
   Modales de login, registro y recuperación de contraseña.
   ============================================================ */
window.MR = window.MR || {};

window.MR.authModal = (function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  let overlay = null;
  let currentView = 'login';

  function ensureOverlay() {
    if (overlay) return overlay;
    overlay = document.createElement('div');
    overlay.className = 'modal-overlay auth-modal';
    overlay.innerHTML = `
      <div class="modal-card">
        <button class="modal-close" aria-label="Cerrar">×</button>
        <div class="modal-content" id="auth-content"></div>
      </div>
    `;
    document.body.appendChild(overlay);
    overlay.addEventListener('click', e => {
      if (e.target === overlay || e.target.classList.contains('modal-close')) close();
    });
    document.addEventListener('keydown', e => {
      if (e.key === 'Escape' && overlay.classList.contains('open')) close();
    });
    return overlay;
  }

  function renderView() {
    const content = $('#auth-content');
    if (currentView === 'login') content.innerHTML = viewLogin();
    else if (currentView === 'register') content.innerHTML = viewRegister();
    else if (currentView === 'recover') content.innerHTML = viewRecover();
    bindHandlers();
  }

  function viewLogin() {
    return `
      <div class="auth-title">Iniciar sesión</div>
      <div class="auth-sub">Accede a tu cuenta</div>
      <form class="auth-form" id="form-login">
        <div class="form-group">
          <label for="login-username">Usuario</label>
          <input type="text" id="login-username" name="username" required autocomplete="username">
        </div>
        <div class="form-group">
          <label for="login-password">Contraseña</label>
          <input type="password" id="login-password" name="password" required autocomplete="current-password">
        </div>
        <div class="form-error" id="login-error"></div>
        <button type="submit" class="btn-primary auth-submit">Entrar</button>
      </form>
      <div class="auth-links">
        <a data-view="recover">¿Olvidaste tu contraseña?</a>
        · <a data-view="register">Crear cuenta</a>
      </div>
    `;
  }

  function viewRegister() {
    return `
      <div class="auth-title">Crear cuenta</div>
      <div class="auth-sub">Únete a la liga</div>
      <form class="auth-form" id="form-register">
        <div class="form-group">
          <label>Usuario (para iniciar sesión)</label>
          <input type="text" name="username" required minlength="3" pattern="[a-zA-Z0-9_]+">
        </div>
        <div class="form-group">
          <label>Nombre público (tu nombre de duelista)</label>
          <input type="text" name="nombre" required>
        </div>
        <div class="form-group">
          <label>Tag de Discord (opcional)</label>
          <input type="text" name="discord" placeholder="usuario#1234">
        </div>
        <div class="form-group">
          <label>Contraseña</label>
          <input type="password" name="password" required minlength="6">
        </div>
        <div class="form-group">
          <label>Confirmar contraseña</label>
          <input type="password" name="confirm" required minlength="6">
        </div>
        <div class="form-group">
          <label>Palabra secreta (para recuperar contraseña)</label>
          <input type="text" name="palabraSecreta" required minlength="3">
        </div>
        <div class="form-error" id="register-error"></div>
        <button type="submit" class="btn-primary auth-submit">Crear cuenta</button>
      </form>
      <div class="auth-links">
        ¿Ya tienes cuenta? <a data-view="login">Inicia sesión</a>
      </div>
    `;
  }

  function viewRecover() {
    return `
      <div class="auth-title">Recuperar contraseña</div>
      <div class="auth-sub">Usa tu palabra secreta</div>
      <form class="auth-form" id="form-recover">
        <div class="form-group">
          <label>Usuario</label>
          <input type="text" name="username" required>
        </div>
        <div class="form-group">
          <label>Palabra secreta</label>
          <input type="text" name="palabra" required>
        </div>
        <div class="form-group">
          <label>Nueva contraseña</label>
          <input type="password" name="newPass" required minlength="6">
        </div>
        <div class="form-error" id="recover-error"></div>
        <button type="submit" class="btn-primary auth-submit">Cambiar contraseña</button>
      </form>
      <div class="auth-links">
        <a data-view="login">Volver al login</a>
      </div>
    `;
  }

  function bindHandlers() {
    document.querySelectorAll('.auth-links [data-view]').forEach(a => {
      a.addEventListener('click', () => { currentView = a.dataset.view; renderView(); });
    });

    const loginForm = $('#form-login');
    if (loginForm) loginForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(loginForm);
      try {
        window.MR.auth.login(fd.get('username'), fd.get('password'));
        afterAuth();
      } catch (ex) {
        $('#login-error').textContent = ex.message;
      }
    });

    const regForm = $('#form-register');
    if (regForm) regForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(regForm);
      try {
        window.MR.auth.register({
          username: fd.get('username'),
          nombre: fd.get('nombre'),
          discord: fd.get('discord'),
          password: fd.get('password'),
          confirm: fd.get('confirm'),
          palabraSecreta: fd.get('palabraSecreta')
        });
        afterAuth();
      } catch (ex) {
        $('#register-error').textContent = ex.message;
      }
    });

    const recForm = $('#form-recover');
    if (recForm) recForm.addEventListener('submit', e => {
      e.preventDefault();
      const fd = new FormData(recForm);
      try {
        window.MR.auth.recoverPassword(fd.get('username'), fd.get('palabra'), fd.get('newPass'));
        window.MR.ui.showToast('✦ Contraseña cambiada. Ya puedes iniciar sesión');
        currentView = 'login';
        renderView();
      } catch (ex) {
        $('#recover-error').textContent = ex.message;
      }
    });
  }

  function afterAuth() {
    close();
    window.MR.header.render();
    window.MR.notifications.renderBell();
    window.MR.render.renderClanes();
    const user = window.MR.auth.getCurrentUser();
    window.MR.ui.showToast(`✦ Bienvenido, ${user.nombre}`);
  }

  function open(view) {
    ensureOverlay();
    currentView = view || 'login';
    renderView();
    overlay.classList.add('open');
    document.body.style.overflow = 'hidden';
  }

  function close() {
    if (!overlay) return;
    overlay.classList.remove('open');
    document.body.style.overflow = '';
  }

  function init() {
    document.addEventListener('click', e => {
      if (e.target.closest('[data-action="open-login"]')) { e.preventDefault(); open('login'); }
      if (e.target.closest('[data-action="open-register"]')) { e.preventDefault(); open('register'); }
    });
  }

  return { init, open, close };
})();