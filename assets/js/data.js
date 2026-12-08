/* ============================================================
   MILLENIUM RING · data.js
   Fuente única de contenido. Edita aquí para actualizar la web.
   ============================================================ */

window.MR = window.MR || {};

window.MR.data = {

  stats: [
    { num: 24,   label: 'Clanes activos' },
    { num: 187,  label: 'Duelistas' },
    { num: 1284, label: 'Duelos jugados' },
    { num: 3,    label: 'Temporadas' }
  ],

  noticias: [
    { texto: "RDU Chosen venció a los brasucas de HDS para seguir avanzando", destacado: "RDU" },
    { texto: 'Nueva temporada de la Copa Millenium proximamente' },
    { texto: 'RDU suma 12 victorias consecutivas', destacado: 'RDU' },
    { texto: 'Reclutamiento abierto en Herejes Del Necrovalle' },
    { texto: 'Torneo Relámpago · 15 de diciembre · Bo1' }
  ],

  clanes: [
    {
      id: 'hpc',
      tag: 'HPC',
      nombre: "Hierophant's Chosen",
      fundado: 2019,
      plataforma: 'md',
      estado: 'cerrado',
      rango: 1,
      puntos: 1840,
      descripcion: 'Hermandad fundada por veteranos del formato Advanced. Su estilo es el control del tempo: niegan recursos, agotan el mazo rival y cierran con un único golpe letal. No reclutan: se heredan.',
      capitan: 'SetoFang',
      miembros: [
        { nombre: 'SetoFang',       rol: 'Capitán',  puntos: 1840 },
        { nombre: 'DarkMagicianG',  rol: 'Jugador',  puntos: 1650 },
        { nombre: 'ObeliskTribute', rol: 'Jugador',  puntos: 1580 },
        { nombre: 'Lightsworn_X',   rol: 'Suplente', puntos: 1420 }
      ],
      trofeos: [
        'Copa Millenium · T1 (2024)',
        'Torneo del Ojo de Horus · Ed. II (2026)'
      ]
    },
    {
      id: 'blv',
      tag: 'BLV',
      nombre: 'Black Luster Vanguard',
      fundado: 2020,
      plataforma: 'md',
      estado: 'reclutando',
      rango: 2,
      puntos: 1760,
      descripcion: 'Equipo de agresión pura en Master Duel. Su lema: "el primer turno no se defiende, se conquista". Requieren nivel Platino o superior y disponibilidad para 2 duelos por semana.',
      capitan: 'YamiNoTenshi',
      miembros: [
        { nombre: 'YamiNoTenshi',  rol: 'Capitán',  puntos: 1760 },
        { nombre: 'BlueEyes_Ace',  rol: 'Jugador',  puntos: 1590 },
        { nombre: 'CyberDragonX',  rol: 'Jugador',  puntos: 1480 }
      ],
      trofeos: ['Subcampeón Copa Millenium · T2 (2025)']
    },
    {
      id: 'eht',
      tag: 'EHT',
      nombre: 'Ehtnam Legacy',
      fundado: 2018,
      plataforma: 'md',
      estado: 'cerrado',
      rango: 3,
      puntos: 1710,
      descripcion: 'El clan más antiguo de la liga. Su fuerte son los formatos retro: Goat, Edison y HAT. Organizan torneos internos mensuales solo para sus miembros.',
      capitan: 'KaibaCorp_CEO',
      miembros: [
        { nombre: 'KaibaCorp_CEO', rol: 'Capitán',  puntos: 1710 },
        { nombre: 'Bastion_M',      rol: 'Jugador',  puntos: 1420 },
        { nombre: 'ParaDox_Bro',    rol: 'Jugador',  puntos: 1390 }
      ],
      trofeos: ['Copa Millenium · T2 (2025)']
    },
    {
      id: 'rol',
      tag: 'ROL',
      nombre: 'Realm of Light',
      fundado: 2021,
      plataforma: 'md',
      estado: 'reclutando',
      rango: 4,
      puntos: 1650,
      descripcion: 'Especialistas en arquetipos de luz y fairy. Ambiente relajado, entrenamientos semanales y buena tolerancia con jugadores que recién comienzan en competitivo.',
      capitan: 'BlueEyes_Ace',
      miembros: [
        { nombre: 'BlueEyes_Ace', rol: 'Capitán',  puntos: 1650 },
        { nombre: 'Honest_Soul',  rol: 'Jugador',  puntos: 1380 },
        { nombre: 'Celestia_Xyz', rol: 'Jugador',  puntos: 1310 }
      ],
      trofeos: []
    },
    {
      id: 'chp',
      tag: 'CHP',
      nombre: 'Chaos Protocol',
      fundado: 2022,
      plataforma: 'md',
      estado: 'cerrado',
      rango: 5,
      puntos: 1590,
      descripcion: 'Jugadores de Master Duel que migraron del competitivo de TCG. Su fuerte son los combos de OTK y la lectura del meta en tiempo real.',
      capitan: 'KuribohKing',
      miembros: [
        { nombre: 'KuribohKing', rol: 'Capitán',  puntos: 1590 },
        { nombre: 'Sangan_Seeker', rol: 'Jugador', puntos: 1440 }
      ],
      trofeos: []
    },
    {
      id: 'scb',
      tag: 'SCB',
      nombre: 'Sacred Beasts',
      fundado: 2023,
      plataforma: 'md',
      estado: 'reclutando',
      rango: 6,
      puntos: 1520,
      descripcion: 'Clan nuevo, orientado a jugadores que quieren aprender sin presión. Aceptan miembros de cualquier nivel a partir de Bronce.',
      capitan: 'ExodiaSeeker',
      miembros: [
        { nombre: 'ExodiaSeeker', rol: 'Capitán', puntos: 1520 },
        { nombre: 'Hamon_Thunder', rol: 'Jugador', puntos: 1290 }
      ],
      trofeos: []
    }
  ],

  liga_actual: {
    nombre: 'Copa Millenium · Temporada VI',
    estado: 'en_curso',
    jornada_actual: 10,
    jornadas_totales: 16,
    formato: 'Banlist diciembre 2026',
    descripcion: '16 clanes se enfrentan a doble vuelta en fase regular. Los cuatro mejores avanzan a la fase eliminatoria que se disputará a finales de enero.'
  },

  torneos: [
    { nombre: 'Torneo Relámpago · Edición Duelo Rápido', detalle: '15 DIC 2026 · Bo1 · 32 jugadores · Master Duel', estado: 'Próximo' },
    { nombre: 'Fase Eliminatoria · Copa Millenium · Temporada VI',  detalle: '28 ENE 2027 · Bo3 · Top 4 clanes clasificados',  estado: 'Programado' },
    { nombre: 'Torneo del Ojo de Horus · Edición II',    detalle: "Finalizado · Campeón: Hierophant's Chosen",     estado: 'Archivado' },
    { nombre: 'Copa Millenium · Temporada II',           detalle: 'Finalizado · Campeón: Ehtnam Legacy',            estado: 'Archivado' }
  ],

  bracket: {
    titulo: 'Fase Eliminatoria · Copa Millenium VI',
    subtitulo: 'Top 4 clanes · Bo5 · 28 ENE 2027',
    rondas: [
      {
        nombre: 'Semifinales',
        matches: [
          { p1: 'HPC', p2: 'BLV', s1: 3, s2: 1, ganador: 1 },
          { p1: 'EHT', p2: 'ROL', s1: 2, s2: 3, ganador: 2 }
        ]
      },
      {
        nombre: 'Gran Final',
        matches: [
          { p1: 'HPC', p2: 'ROL', s1: 3, s2: 2, ganador: 1 }
        ]
      }
    ],
    campeon: 'HPC'
  },

  rankings: {
    jugadores: [
      { nombre: 'SetoFang',       clan: 'HPC', w: 42, l: 8,  racha: '+12', puntos: 1840 },
      { nombre: 'YamiNoTenshi',   clan: 'BLV', w: 38, l: 11, racha: '+7',  puntos: 1760 },
      { nombre: 'KaibaCorp_CEO',  clan: 'EHT', w: 35, l: 12, racha: '+3',  puntos: 1710 },
      { nombre: 'DarkMagicianG',  clan: 'HPC', w: 32, l: 14, racha: '+5',  puntos: 1650 },
      { nombre: 'BlueEyes_Ace',   clan: 'ROL', w: 30, l: 16, racha: '-1',  puntos: 1590 },
      { nombre: 'KuribohKing',    clan: 'CHP', w: 28, l: 18, racha: '+2',  puntos: 1520 },
      { nombre: 'ExodiaSeeker',   clan: 'SCB', w: 26, l: 20, racha: '+1',  puntos: 1480 },
      { nombre: 'Bastion_M',      clan: 'EHT', w: 24, l: 22, racha: '-2',  puntos: 1420 }
    ],
    clanes: [
      { nombre: "Hierophant's Chosen", tag: 'HPC', miembros: 12, victorias: 28, puntos: 1840 },
      { nombre: 'Black Luster Vanguard', tag: 'BLV', miembros: 10, victorias: 25, puntos: 1760 },
      { nombre: 'Ehtnam Legacy',         tag: 'EHT', miembros: 9,  victorias: 22, puntos: 1710 },
      { nombre: 'Realm of Light',        tag: 'ROL', miembros: 11, victorias: 20, puntos: 1650 },
      { nombre: 'Chaos Protocol',        tag: 'CHP', miembros: 8,  victorias: 18, puntos: 1590 },
      { nombre: 'Sacred Beasts',         tag: 'SCB', miembros: 7,  victorias: 15, puntos: 1520 }
    ]
  }

};