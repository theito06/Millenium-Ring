/* ============================================================
   MILLENIUM RING · bracket.js
   Render del bracket eliminatorio a partir de data.bracket
   ============================================================ */

window.MR = window.MR || {};

window.MR.bracket = (function () {
  'use strict';

  const $ = (s, c = document) => c.querySelector(s);
  const esc = () => window.MR.render.escapeHtml;

  function teamRow(p, score, winner) {
    const cls = winner ? 'bracket-team winner' : 'bracket-team';
    return `
      <div class="${cls}">
        <span class="bracket-team-name">${esc()(p)}</span>
        <span class="bracket-score">${score}</span>
      </div>
    `;
  }

  function matchCard(m) {
    return `
      <div class="bracket-match">
        ${teamRow(m.p1, m.s1, m.ganador === 1)}
        ${teamRow(m.p2, m.s2, m.ganador === 2)}
      </div>
    `;
  }

  function init() {
    const container = $('#bracket-container');
    if (!container) return;

    const B = window.MR.data.bracket;

    const roundsHtml = B.rondas.map((ronda, idx) => `
      <div class="bracket-round" data-round="${idx}">
        <h4 class="bracket-round-title">${esc()(ronda.nombre)}</h4>
        <div class="bracket-round-matches">
          ${ronda.matches.map(m => matchCard(m)).join('')}
        </div>
      </div>
    `).join('');

    const championHtml = B.campeon ? `
      <div class="bracket-round bracket-final-round">
        <h4 class="bracket-round-title">Campeón</h4>
        <div class="bracket-champion">
          <div class="bracket-champion-crest">${window.MR.render.crestSVG(B.campeon)}</div>
          <div class="bracket-champion-tag">${esc()(B.campeon)}</div>
          <div class="bracket-champion-label">Campeón</div>
        </div>
      </div>
    ` : '';

    container.innerHTML = `
      <div class="bracket-header">
        <h3 class="bracket-title">${esc()(B.titulo)}</h3>
        <p class="bracket-sub">${esc()(B.subtitulo)}</p>
      </div>
      <div class="bracket">
        ${roundsHtml}
        ${championHtml}
      </div>
    `;
  }

  return { init };
})();