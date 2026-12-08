/* ============================================================
   MILLENIUM RING · repository.js
   Única puerta de acceso a clanes. Hoy localStorage, mañana API.
   ============================================================ */
window.MR = window.MR || {};

window.MR.repository = (function () {
  'use strict';

  const STORAGE_KEY = 'mr_custom_clanes';

  function getLocalClanes() {
    try { return JSON.parse(localStorage.getItem(STORAGE_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveLocalClanes(clanes) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(clanes));
  }

  function getSeedClanes() {
    return (window.MR.data && window.MR.data.clanes) || [];
  }

  /* Todos los clanes (seed + custom), sin filtrar */
  function getAllClanes() {
    return [...getSeedClanes(), ...getLocalClanes()];
  }

  /* Solo aprobados: visible al público */
  function getClanesPublicos() {
    return getAllClanes().filter(c => c.estado === 'reclutando' || c.estado === 'cerrado');
  }

  /* Solo pendientes: para el panel admin */
  function getClanesPendientes() {
    return getLocalClanes().filter(c => c.estado === 'pendiente');
  }

  function getClanesDeUsuario(userId) {
    return getAllClanes().filter(c => c.capitanId === userId);
  }

  function getClanById(id) {
    return getAllClanes().find(c => c.id === id);
  }

  function addClan(clanData) {
    const custom = getLocalClanes();
    const baseId = clanData.tag.toLowerCase().replace(/[^a-z0-9]/g, '') || 'clan';
    let id = baseId, counter = 1;
    const allIds = getAllClanes().map(c => c.id);
    while (allIds.includes(id)) { id = `${baseId}${counter++}`; }

    const newClan = {
      ...clanData,
      id,
      esCustom: true,
      fundado: new Date().getFullYear(),
      puntos: 0,
      rango: 99,
      estado: 'pendiente',
      motivoRechazo: null,
      solicitante: clanData.solicitante || '—',
      miembros: [{ nombre: clanData.capitan, rol: 'Capitán', puntos: 0 }],
      trofeos: []
    };
    custom.push(newClan);
    saveLocalClanes(custom);

    // Notificar a todos los admins
    const admins = window.MR.auth.getAllUsers().filter(u => u.rol === 'admin');
    admins.forEach(a => {
      window.MR.notifications.create(
        a.id,
        'solicitud-clan',
        'Nueva solicitud de clan',
        `${newClan.solicitante} quiere fundar "${newClan.nombre}" (#${newClan.tag})`,
        'admin'
      );
    });

    return newClan;
  }

  function aprobarClan(id) {
    const custom = getLocalClanes();
    const clan = custom.find(c => c.id === id);
    if (!clan) return;
    clan.estado = 'reclutando';
    saveLocalClanes(custom);
    if (clan.capitanId) {
      window.MR.notifications.create(
        clan.capitanId,
        'clan-aprobado',
        '¡Clan aprobado!',
        `Tu clan "${clan.nombre}" (#${clan.tag}) ha sido aprobado. Ya eres Capitán.`,
        'perfil'
      );
    }
  }

  function rechazarClan(id, motivo) {
    const custom = getLocalClanes();
    const clan = custom.find(c => c.id === id);
    if (!clan) return;
    clan.estado = 'rechazado';
    clan.motivoRechazo = motivo;
    saveLocalClanes(custom);
    if (clan.capitanId) {
      window.MR.notifications.create(
        clan.capitanId,
        'clan-rechazado',
        'Solicitud rechazada',
        `Tu solicitud para "${clan.nombre}" fue rechazada. Motivo: ${motivo}`,
        'perfil'
      );
    }
  }

  function updateClan(id, datos) {
    const custom = getLocalClanes();
    const idx = custom.findIndex(c => c.id === id);
    if (idx < 0) return;
    custom[idx] = { ...custom[idx], ...datos };
    saveLocalClanes(custom);
  }

  function deleteClan(id) {
    const custom = getLocalClanes().filter(c => c.id !== id);
    saveLocalClanes(custom);
  }

  function init() { /* reservado */ }


    /* ---------- Gestión de Roster (Invitaciones) ---------- */
  const INVITES_KEY = 'mr_invitaciones';

  function getInvitaciones() {
    try { return JSON.parse(localStorage.getItem(INVITES_KEY)) || []; }
    catch (e) { return []; }
  }
  function saveInvitaciones(list) {
    localStorage.setItem(INVITES_KEY, JSON.stringify(list));
  }

  function invitarMiembro(clanId, usernameInvitado) {
    const user = window.MR.auth.getAllUsers().find(u => u.username === usernameInvitado.toLowerCase());
    if (!user) throw new Error('El usuario no existe.');
    
    if (getClanesDeUsuario(user.id).length > 0) {
      throw new Error('Este usuario ya pertenece a un clan.');
    }

    const clan = getClanById(clanId);
    if (clan.miembros.find(m => m.nombre === user.nombre)) {
      throw new Error('El usuario ya está en este clan.');
    }

    const invitaciones = getInvitaciones();
    if (invitaciones.find(i => i.clanId === clanId && i.invitadoId === user.id && i.estado === 'pendiente')) {
      throw new Error('Ya has enviado una invitación a este usuario.');
    }

    const nuevaInv = {
      id: 'inv-' + Date.now(),
      clanId,
      clanNombre: clan.nombre,
      capitanId: clan.capitanId,
      invitadoId: user.id,
      estado: 'pendiente'
    };
    invitaciones.push(nuevaInv);
    saveInvitaciones(invitaciones);

    // Notificar al usuario
    window.MR.notifications.create(
      user.id,
      'invitacion-clan',
      'Invitación a un clan',
      `${clan.nombre} te ha invitado a unirte a su equipo.`,
      null,
      { invId: nuevaInv.id, clanId: clan.id } // Metadata para los botones
    );

    return true;
  }

  function responderInvitacion(invId, aceptada) {
    const invitaciones = getInvitaciones();
    const inv = invitaciones.find(i => i.id === invId);
    if (!inv || inv.estado !== 'pendiente') return;

    inv.estado = aceptada ? 'aceptada' : 'rechazada';
    saveInvitaciones(invitaciones);

    const user = window.MR.auth.getAllUsers().find(u => u.id === inv.invitadoId);

    if (aceptada) {
      const custom = getLocalClanes();
      const clan = custom.find(c => c.id === inv.clanId);
      if (clan) {
        clan.miembros.push({ nombre: user.nombre, rol: 'Jugador', puntos: 0 });
        saveLocalClanes(custom);
      }
    }

    // Notificar al capitán
    window.MR.notifications.create(
      inv.capitanId,
      'respuesta-invitacion',
      aceptada ? 'Invitación aceptada' : 'Invitación rechazada',
      `${user.nombre} ha ${aceptada ? 'aceptado' : 'rechazado'} unirse a tu clan.`,
      'perfil'
    );
  }

  return {
    init, getClanesPublicos, getClanesPendientes, getAllClanes,
    getClanesDeUsuario, getClanById, addClan, aprobarClan,
    rechazarClan, updateClan, deleteClan,
    invitarMiembro, responderInvitacion // <-- NUEVAS
  };
})();