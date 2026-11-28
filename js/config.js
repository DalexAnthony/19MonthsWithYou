/**
 * config.js — Configuración personalizable del ramo de lirios ASCII 3D
 *
 * ═══════════════════════════════════════════════════════════
 *   ¡EDITA ESTE ARCHIVO para personalizar tu regalo!
 * ═══════════════════════════════════════════════════════════
 */
window.Ramo = window.Ramo || {};

Ramo.CONFIG = {

  // ─────────────────────────────────────
  // 📝 DATOS PERSONALES — ¡Cambia estos!
  // ─────────────────────────────────────
  nombre: 'Mi Amor',              // Nombre de ella
  miNombre: 'Anthony Andino',     // Tu nombre
  fechaInicio: '2024-06-01',      // Fecha de inicio de la relación (AAAA-MM-DD)
  meses: 19,                      // Meses de aniversario
  fraseArco: '',                  // Desactivada para dejar limpio el tope de las flores

  // ─────────────────────────────────────
  // 💐 CARTA / POEMA
  // ─────────────────────────────────────
  poema: [
    'Te ofrezco mis poemas,',
    'mis cartas,',
    'mi boca que siempre te hace preguntas,',
    'mis ojos que lloran y te miran con anhelo.',
    '',
    'Te ofrezco nada, pero ojalá a ti te parezca todo,',
    'porque amarte es lo más natural que he hecho en mi vida.',
    'Diecinueve meses y aún no me alcanzan las palabras.',
    'Te amo hoy, mi amor,',
    'y mañana también.',
  ],

  // ─────────────────────────────────────
  // 💬 FRASES — Aparecen al tocar flores
  // ─────────────────────────────────────
  frases: [
    '¿Te acuerdas de la primera vez que salimos?',
    'Me encanta cuando te ríes así',
    'Qué suerte haber coincidido contigo',
    'Contigo hasta los días simples se disfrutan',
    'Gracias por aguantar mis chistes malos',
    'Cada mes contigo se pasa volando',
  ],

  // ─────────────────────────────────────
  // 🎨 PALETA DE COLORES (Alto contraste entre elementos)
  // ─────────────────────────────────────
  colores: {
    fondo: '#000000',

    // Papel crema / marfil luminoso (contrasta muchísimo con el fondo negro y los lirios morados/borgoña)
    papel: {
      pliegue: '#9e9585',
      medio:   '#e0d8c8',
      cresta:  '#fffcf5',
      borde:   '#b8ae9c',
    },

    // Listón ciruela/carmesí brillante (resalta sobre el papel crema)
    liston: {
      oscuro: '#6b0f2a',
      medio:  '#b82550',
      brillo: '#f05482',
    },

    // Tallos y hojas de lirio en verde vivo brillante (como en la referencia)
    tallo: ['#2ea844', '#3ec456', '#57db6e'],
    follaje: ['#289c3d', '#3bc452', '#64e378'],
    follajeNervio: '#b5ffbe',

    // Paleta morado, borgoña y magenta luminosa (+ máx 1-2 crema de contraste)
    // Cada flor usa degradado de 2 tonos: centro más claro → punta saturada
    lirios: [
      { nombre: 'Borgoña Intenso',  familia: 'borgona', centro: '#f8bbd0', punta: '#c2185b' },
      { nombre: 'Morado Real',      familia: 'morado',  centro: '#e8cff8', punta: '#9c27b0' },
      { nombre: 'Magenta Vivo',     familia: 'magenta', centro: '#f5d0fe', punta: '#e040fb' },
      { nombre: 'Vino Profundo',    familia: 'borgona', centro: '#f4a8c0', punta: '#ad1457' },
      { nombre: 'Lila Claro',       familia: 'morado',  centro: '#f3e5f5', punta: '#b57edc' },
      { nombre: 'Crema Marfil',     familia: 'crema',   centro: '#ffffff', punta: '#e6dce8' },
      { nombre: 'Borgoña Rubí',     familia: 'borgona', centro: '#fce4ec', punta: '#d81b60' },
      { nombre: 'Orquídea Suave',   familia: 'magenta', centro: '#f8e1ff', punta: '#ce93d8' },
      { nombre: 'Amatista',         familia: 'morado',  centro: '#ede7f6', punta: '#ab47bc' },
      { nombre: 'Borgoña Carmín',   familia: 'borgona', centro: '#f8bbd0', punta: '#e91e63' },
      { nombre: 'Lavanda Luminosa', familia: 'morado',  centro: '#f5ebff', punta: '#d1a3ff' },
    ],
  },

  // ─────────────────────────────────────
  // 💐 ESTRUCTURA DEL BOUQUET
  // ─────────────────────────────────────
  bouquet: {
    floresRelleno: 2,       // 6 principales + 2 de acompañamiento = 8 lirios + capullos
    radioCupula: 82,        // Cúpula amplia para evitar solapamientos
    distanciaMinima: 52,    // Distancia mínima para ver cada estrella completa
  },

  // ─────────────────────────────────────
  // 🖥️ RENDERIZADO Z-BUFFER POR CELDAS (4 a 5 px)
  // ─────────────────────────────────────
  render: {
    anchoCelda: 4.5,
    altoCelda: 6.8,
    rampa: ' .,:;i1tfLCG08@',

    // Densidad adaptativa de puntos 3D (textura fina en pétalos)
    puntosTargetDesktop: 76000,
    puntosTargetMobile:  46000,

    fov: 560,
    luzAmbiental: 0.16,     // Ambiente bajo para máximo contraste
    luzDifusa:    0.84,     // Fuerte luz direccional
    luzDir: [-0.30, 0.72, -0.62],

    // Halo oscuro alrededor de cada flor en el Z-Buffer
    umbralHaloZ: 14,

    numEstrellas: 220,
  },

  // ─────────────────────────────────────
  // 🕐 VELOCIDADES Y TIEMPOS DE ANIMACIÓN
  // ─────────────────────────────────────
  velocidad: {
    rotacionAuto: 0.14,     // rad/s — rotación lenta continua en 360°
    crecimiento:  13500,    // ms — crecimiento lento: raíz/tallos → capullos → apertura gradual
    balanceo:     2.6,      // brisa muy leve
    escritura:    42,       // ms por carácter en efecto pluma
  },

  // ─────────────────────────────────────
  // 🧭 INTERACCIÓN Y LÍMITES DE CÁMARA
  // ─────────────────────────────────────
  interaccion: {
    pitchMinDeg:    -8,     // Inclinación mínima hacia abajo (grados)
    pitchMaxDeg:    12,     // Inclinación máxima hacia arriba (grados)
    pitchReposoDeg:  0,     // Completamente de frente en reposo
  },

  // ─────────────────────────────────────
  // 🔊 AUDIO
  // ─────────────────────────────────────
  audioSrc: 'assets/music/Phantom Thread - House of Woodcock (Official Audio).mp3',
};
