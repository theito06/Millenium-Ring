/* ============================================================
   MILLENIUM RING · render.js
   Pinta el contenido dinámico en el DOM a partir de data.js
   ============================================================ */

window.MR = window.MR || {};

window.MR.render = (function () {
  'use strict';

  const D = () => window.MR.data;
  const $ = (s, c = document) => c.querySelector(s);

  /* ---------- Utilidades ---------- */
  function crestSVG(tag) {
    return `<svg viewBox="0 0 60 70" aria-hidden="true">
      <path d="M30 4 L56 14 L56 40 Q30 66 4 40 L4 14 Z"
            fill="none" stroke="currentColor" stroke-width="1.6"/>
      <text x="30" y="38" text-anchor="middle" font-family="Cinzel, serif"
            font-size="15" font-weight="700" fill="currentColor">${tag}</text>
    </svg>`;
  }

  function escapeHtml(str) {
    return String(str).replace(/[&<>"']/g, m => ({
      '&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'
    }[m]));
  }

  /* ---------- Ticker de noticias ---------- */
  function renderTicker() {
    const track = $('.ticker-track');
    if (!track) return;
    const items = D().noticias.map(n => {
      const texto = n.destacado
        ? escapeHtml(n.texto).replace(n.destacado, `<b>${escapeHtml(n.destacado)}</b>`)
        : escapeHtml(n.texto);
      return `<span class="ticker-item">${texto}</span>`;
    }).join('');
    track.innerHTML = items + items; // duplicado para scroll infinito
  }

  /* ---------- Stats del home ---------- */
  function renderStats() {
    const el = $('#stats-container');
    if (!el) return;
    el.innerHTML = D().stats.map(s => `
      <div class="stat">
        <span class="stat-num" data-count="${s.num}">0</span>
        <span class="stat-label">${escapeHtml(s.label)}</span>
      </div>
    `).join('');
  }

  /* ---------- Grid de clanes ---------- */
  function renderClanes() {
    const el = $('#clan-grid');
    if (!el) return;
    const clanes = window.MR.repository.getClanesPublicos();

    el.innerHTML = clanes.map(c => `
      <article class="clan-card" data-clan-id="${c.id}" data-platform="${c.plataforma}"
               tabindex="0" role="button" aria-label="Ver detalles de ${escapeHtml(c.nombre)}">
        <span class="clan-badge ${c.estado}">${c.estado === 'reclutando' ? 'Reclutando' : 'Cerrado'}</span>
        <div class="clan-head">
          <div class="crest">${crestSVG(c.tag)}</div>
          <div>
            <div class="clan-name">${escapeHtml(c.nombre)}</div>
            <div class="clan-tag">#${c.tag} · Fundado ${c.fundado}</div>
          </div>
        </div>
        <div class="clan-meta">
          <div class="clan-meta-item"><span>Rango</span><b>#${c.rango === 99 ? '?' : c.rango}</b></div>
          <div class="clan-meta-item"><span>Miembros</span><b>${c.miembros.length}</b></div>
          <div class="clan-meta-item"><span>Puntos</span><b>${c.puntos}</b></div>
        </div>
      </article>
    `).join('');
  }

  /* ---------- Cabecera de liga ---------- */
  function renderLigaHero() {
    const el = $('#league-hero-container');
    if (!el) return;
    const L = D().liga_actual;
    const pct = Math.round(L.jornada_actual / L.jornadas_totales * 100);
    el.innerHTML = `
      <span class="league-tag">● En curso</span>
      <h3 class="league-title">${escapeHtml(L.nombre)}</h3>
      <p class="league-desc">${escapeHtml(L.descripcion)}<br>
        <strong style="color:var(--gold-2)">Formato:</strong> ${escapeHtml(L.formato)}.</p>
      <div class="progress"><div class="progress-fill" style="width:${pct}%"></div></div>
      <div class="progress-label">
        <span>Jornada ${L.jornada_actual} de ${L.jornadas_totales}</span>
        <span>${pct}% completado</span>
      </div>
    `;
  }

  /* ---------- Lista de torneos ---------- */
  function renderTorneos() {
    const el = $('#torneos-container');
    if (!el) return;
    el.innerHTML = D().torneos.map(t => `
      <div class="league-item">
        <div class="info">
          <h4>${escapeHtml(t.nombre)}</h4>
          <p>${escapeHtml(t.detalle)}</p>
        </div>
        <span class="status">${escapeHtml(t.estado)}</span>
      </div>
    `).join('');
  }

  /* ---------- Rankings: jugadores ---------- */
  function renderRankPlayers() {
    const view = $('#rank-players');
    if (!view) return;
    const list = D().rankings.jugadores;
    const top3 = list.slice(0, 3);

    view.innerHTML = `
      <div class="podium">
        ${top3.map((p, i) => `
          <div class="podium-item ${i === 0 ? 'first' : ''}">
            <div class="podium-place">${i === 0 ? '◆ ' : ''}${i + 1}º</div>
            <div class="podium-name">${escapeHtml(p.nombre)}</div>
            <div class="podium-score">${p.puntos} pts</div>
            <div class="podium-sub">${p.w}W · ${p.l}L</div>
          </div>
        `).join('')}
      </div>
      <table class="rank-table">
        <thead><tr>
          <th>#</th><th>Duelista</th><th class="hide-mobile">Clan</th>
          <th>W/L</th><th>Racha</th><th>Puntos</th>
        </tr></thead>
        <tbody>
          ${list.map((p, i) => `
            <tr>
              <td class="pos">${String(i + 1).padStart(2, '0')}</td>
              <td class="name">${escapeHtml(p.nombre)}</td>
              <td class="stat hide-mobile">${escapeHtml(p.clan)}</td>
              <td class="stat">${p.w}·${p.l}</td>
              <td class="stat">${p.racha}</td>
              <td class="points">${p.puntos}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  /* ---------- Rankings: clanes ---------- */
  function renderRankClans() {
    const view = $('#rank-clans');
    if (!view) return;
    const list = D().rankings.clanes;
    const top3 = list.slice(0, 3);

    view.innerHTML = `
      <div class="podium">
        ${top3.map((c, i) => `
          <div class="podium-item ${i === 0 ? 'first' : ''}">
            <div class="podium-place">${i === 0 ? '◆ ' : ''}${i + 1}º</div>
            <div class="podium-name">${escapeHtml(c.nombre)}</div>
            <div class="podium-score">${c.puntos} pts</div>
            <div class="podium-sub">${c.miembros} miembros</div>
          </div>
        `).join('')}
      </div>
      <table class="rank-table">
        <thead><tr>
          <th>#</th><th>Clan</th><th class="hide-mobile">Tag</th>
          <th>Miembros</th><th>Victorias</th><th>Puntos</th>
        </tr></thead>
        <tbody>
          ${list.map((c, i) => `
            <tr>
              <td class="pos">${String(i + 1).padStart(2, '0')}</td>
              <td class="name">${escapeHtml(c.nombre)}</td>
              <td class="stat hide-mobile">${c.tag}</td>
              <td class="stat">${c.miembros}</td>
              <td class="stat">${c.victorias}</td>
              <td class="points">${c.puntos}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    `;
  }

  function init() {
    renderTicker();
    renderStats();
    renderClanes();
    renderLigaHero();
    renderTorneos();
    renderRankPlayers();
    renderRankClans();
  }

return { init, renderClanes, crestSVG, escapeHtml };
})();