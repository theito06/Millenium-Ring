/* ============================================================
   MILLENIUM RING · auth.js
   Registro, login, logout, sesión, cambio y recuperación de
   contraseña. Almacén: localStorage (usuarios), sessionStorage
   (sesión), localStorage (intentos).
   ============================================================ */
window.MR = window.MR || {};

window.MR.auth = (function () {
  'use strict';

  const USERS_KEY = 'mr_users';
  const SESSION_KEY = 'mr_session';
  const ATTEMPTS_KEY = 'mr_login_attempts';
  const MAX_ATTEMPTS = 5;
  const LOCK_MINUTES = 15;

  /* ---------- Hash simple (FNV extendido, síncrono) ---------- */
  function hashPassword(password, salt) {
    const str = salt + ':' + password + ':' + salt;
    let h1 = 0x811c9dc5, h2 = 0xdeadbeef, h3 = 0x9e3779b9;
    for (let round = 0; round < 15; round++) {
      for (let i = 0; i < str.length; i++) {
        const c = str.charCodeAt(i);
        h1 = Math.imul(h1 ^ c, 0x01000193);
        h2 = Math.imul(h2 ^ c, 0x85ebca6b);
        h3 = Math.imul(h3 ^ c, 0xc2b2ae35);
      }
      h1 ^= h1 >>> 16;
      h2 ^= h2 >>> 13;
      h3 ^= h3 >>> 15;
    }
    const hex = n => (n >>> 0).toString(16).padStart(8, '0');
    return hex(h1) + hex(h2) + hex(h3);
  }

  function generateSalt() {
    return Math.random().toString(36).slice(2) + Math.random().toString(36).slice(2);
  }

  function storePassword(plain) {
    const salt = generateSalt();
    return salt + ':' + hashPassword(plain, salt);
  }

  function verifyPassword(plain, stored) {
    if (!stored || !stored.includes(':')) return false;
    const [salt, expected] = stored.split(':');
    return hashPassword(plain, salt) === expected;
  }

  /* ---------- Storage helpers ---------- */
  function getUsers() {
    try { return JSON.parse(localStorage.getItem(USERS_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveUsers(users) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
  }

  function getAttempts() {
    try { return JSON.parse(localStorage.getItem(ATTEMPTS_KEY)) || {}; }
    catch (e) { return {}; }
  }
  function saveAttempts(a) {
    localStorage.setItem(ATTEMPTS_KEY, JSON.stringify(a));
  }

  /* ---------- Seed de admins ---------- */
  function seedAdmins() {
    const users = getUsers();
    let changed = false;
    window.MR.admins.forEach(admin => {
      if (!users.find(u => u.username === admin.username)) {
        users.push({
          id: admin.id,
          username: admin.username,
          nombre: admin.nombre,
          rol: admin.rol,
          password: storePassword(admin.passwordSeed),
          palabraSecreta: null,
          discord: null,
          creadoEn: new Date().toISOString()
        });
        changed = true;
      }
    });
    if (changed) saveUsers(users);
  }

  /* ---------- Sesión ---------- */
  function getSession() {
    try { return JSON.parse(sessionStorage.getItem(SESSION_KEY)); }
    catch (e) { return null; }
  }
  function setSession(user) {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({
      userId: user.id,
      username: user.username,
      loginEn: new Date().toISOString()
    }));
  }
  function clearSession() {
    sessionStorage.removeItem(SESSION_KEY);
  }

  function getCurrentUser() {
    const s = getSession();
    if (!s) return null;
    return getUsers().find(u => u.id === s.userId) || null;
  }

  /* ---------- Intentos fallidos ---------- */
  function getLockState(username) {
    const a = getAttempts()[username];
    if (!a) return { locked: false, remaining: 0 };
    if (a.until && Date.now() < a.until) {
      return { locked: true, remaining: Math.ceil((a.until - Date.now()) / 60000) };
    }
    if (a.until && Date.now() >= a.until) {
      delete a.until; a.count = 0;
      const all = getAttempts();
      all[username] = a;
      saveAttempts(all);
    }
    return { locked: false, remaining: MAX_ATTEMPTS - (a.count || 0) };
  }

  function registerFailedAttempt(username) {
    const all = getAttempts();
    const a = all[username] || { count: 0 };
    a.count = (a.count || 0) + 1;
    if (a.count >= MAX_ATTEMPTS) {
      a.until = Date.now() + LOCK_MINUTES * 60000;
    }
    all[username] = a;
    saveAttempts(all);
  }

  function clearAttempts(username) {
    const all = getAttempts();
    delete all[username];
    saveAttempts(all);
  }

  /* ---------- API pública ---------- */
  function login(username, password) {
    username = username.trim().toLowerCase();
    const lock = getLockState(username);
    if (lock.locked) {
      throw new Error(`Cuenta bloqueada. Intenta en ${lock.remaining} min.`);
    }
    const user = getUsers().find(u => u.username === username);
    if (!user || !verifyPassword(password, user.password)) {
      registerFailedAttempt(username);
      const remaining = MAX_ATTEMPTS - ((getAttempts()[username] || {}).count || 0);
      if (remaining <= 0) throw new Error('Demasiados intentos. Bloqueado 15 min.');
      throw new Error(`Usuario o contraseña incorrectos. Intentos restantes: ${remaining}`);
    }
    clearAttempts(username);
    setSession(user);
    return user;
  }

  function logout() {
    clearSession();
  }

  function register(data) {
    const users = getUsers();
    const username = data.username.trim().toLowerCase();

    if (username.length < 3) throw new Error('El usuario debe tener al menos 3 caracteres.');
    if (!/^[a-z0-9_]+$/.test(username)) throw new Error('Solo letras, números y guion bajo.');
    if (users.find(u => u.username === username)) throw new Error('Ese usuario ya está registrado.');
    if (data.password.length < 6) throw new Error('La contraseña debe tener al menos 6 caracteres.');
    if (data.password !== data.confirm) throw new Error('Las contraseñas no coinciden.');
    if (!data.palabraSecreta || data.palabraSecreta.length < 3) throw new Error('La palabra secreta es obligatoria (mín. 3 caracteres).');

    const newUser = {
      id: 'u-' + Date.now() + '-' + Math.random().toString(36).slice(2, 6),
      username: username,
      nombre: data.nombre || username,
      rol: 'usuario',
      password: storePassword(data.password),
      palabraSecreta: storePassword(data.palabraSecreta),
      discord: data.discord || null,
      creadoEn: new Date().toISOString()
    };
    users.push(newUser);
    saveUsers(users);
    setSession(newUser);
    return newUser;
  }

  function changePassword(userId, oldPass, newPass) {
    const users = getUsers();
    const user = users.find(u => u.id === userId);
    if (!user) throw new Error('Usuario no encontrado.');
    if (!verifyPassword(oldPass, user.password)) throw new Error('Contraseña actual incorrecta.');
    if (newPass.length < 6) throw new Error('La nueva contraseña debe tener al menos 6 caracteres.');
    user.password = storePassword(newPass);
    saveUsers(users);
    return true;
  }

  function recoverPassword(username, palabra, newPass) {
    username = username.trim().toLowerCase();
    const users = getUsers();
    const user = users.find(u => u.username === username);
    if (!user) throw new Error('Usuario no encontrado.');
    if (!user.palabraSecreta) throw new Error('Esta cuenta no tiene palabra secreta configurada.');
    if (!verifyPassword(palabra, user.palabraSecreta)) throw new Error('Palabra secreta incorrecta.');
    if (newPass.length < 6) throw new Error('La nueva contraseña debe tener al menos 6 caracteres.');
    user.password = storePassword(newPass);
    saveUsers(users);
    clearAttempts(username);
    return true;
  }

  function getAllUsers() {
    return getUsers();
  }

  function isLoggedIn() { return !!getCurrentUser(); }
  function isAdmin() {
    const u = getCurrentUser();
    return u && u.rol === 'admin';
  }
  function isCapitanOf(clan) {
    const u = getCurrentUser();
    return u && clan && clan.capitanId === u.id;
  }

  function init() {
    seedAdmins();
  }

  return {
    init, login, logout, register, changePassword, recoverPassword,
    getCurrentUser, isLoggedIn, isAdmin, isCapitanOf, getAllUsers,
    verifyPassword
  };
})();