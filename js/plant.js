/**
 * plant.js — Ramo de Lirios ASCII 3D (estilo referencia: solo lirios protagonistas + verde abajo)
 *
 * - 8 lirios grandes de 6 pétalos (3 exteriores + 3 interiores intercalados),
 *   pétalos en forma de lanza (ancho máximo al 40%), curvatura atrás, puntas enrolladas,
 *   línea central oscura y motas cerca del centro.
 * - 6 estambres largos con anteras marrón/naranja + 1 pistilo central más largo.
 * - 4 capullos cerrados verdes con punta de color en los bordes.
 * - Sin papel blanco grande: tallos finos verdes y hojas largas arqueadas de lirio
 *   con nervio central en la base, atados con un listón discreto.
 */
window.Ramo = window.Ramo || {};

Ramo.Plant = (function () {
  'use strict';

  function generarRamo() {
    var cfg = Ramo.CONFIG;
    var esMovil = /Mobi|Android|iPhone|iPad/i.test(navigator.userAgent) || window.innerWidth < 768;
    var targetPuntos = esMovil ? cfg.render.puntosTargetMobile : cfg.render.puntosTargetDesktop;
    var factorD = targetPuntos / 76000;

    var puntos = [];
    var paletaLirios = cfg.colores.lirios;
    var colTallo = cfg.colores.tallo;
    var colFollaje = cfg.colores.follaje;
    var colNervio = cfg.colores.follajeNervio || '#b5ffbe';

    // ─── 1. DISPOSICIÓN 3D BIEN LLENA EN 360° (31 LIRIOS + 5 CAPULLOS) ───
    var numAbiertos = 31;
    var nodos = generarDisposicionCupula(numAbiertos, paletaLirios);

    var abiertos = [];
    var capullos = [];
    for (var i = 0; i < nodos.length; i++) {
      if (nodos[i].esCapullo) capullos.push(nodos[i]);
      else abiertos.push(nodos[i]);
    }

    // ─── 2. TALLOS VERDES CONECTANDO A LA BASE + HOJAS DE LIRIO + LISTÓN DISCRETO ───
    puntos = puntos.concat(generarTallosHaciaBase(nodos, factorD, colTallo));
    puntos = puntos.concat(generarHojasLirioBase(factorD, colFollaje, colNervio));
    puntos = puntos.concat(generarListonDiscreto(factorD, cfg.colores.liston));

    // ─── 3. LIRIOS ABIERTOS (ALTA DENSIDAD EN PÉTALOS) ───
    for (var a = 0; a < abiertos.length; a++) {
      puntos = puntos.concat(generarLirioEstrella(abiertos[a], factorD));
    }

    // ─── 4. CAPULLOS CERRADOS EN LOS BORDES ───
    for (var c = 0; c < capullos.length; c++) {
      puntos = puntos.concat(generarCapullo(capullos[c], factorD, colFollaje[1]));
    }

    return puntos;
  }

  /**
   * Genera una cúpula 3D equilibrada en 360° (14 lirios + 4 capullos):
   * - Anclas en corona + 4 lados (-Z, +X, +Z, -X) para que no haya lados vacíos.
   * - Mayor separación (distMin = 44) para que las flores no se amontonen ni se peguen.
   * - Todas las flores miran hacia afuera y hacia arriba/frente (nFinal.y >= 0.10), NUNCA hacia abajo.
   */
  function generarDisposicionCupula(numAbiertos, paleta) {
    var centroCupula = { x: 0, y: 26, z: 0 };
    var radioDomo = 78;
    var GOLDEN_ANGLE = Math.PI * (3 - Math.sqrt(5));

    // 14 anclas cubriendo corona + 4 lados + anillo inferior de flores
    var anclas = [
      { pos: { x:   0, y:  88, z:  -4 }, perfilTipo: 0, escala: 1.20, apertura: 1.00 }, // Corona superior
      { pos: { x: -42, y:  48, z: -48 }, perfilTipo: 0, escala: 1.18, apertura: 1.00 }, // Frente-izq
      { pos: { x:  44, y:  42, z: -46 }, perfilTipo: 0, escala: 1.18, apertura: 1.00 }, // Frente-der
      { pos: { x:   0, y:  14, z: -66 }, perfilTipo: 0, escala: 1.20, apertura: 1.00 }, // Frente-centro
      // Anillo inferior de flores (parte baja del ramo, mirando al frente/afuera)
      { pos: { x: -34, y: -14, z: -52 }, perfilTipo: 0, escala: 1.12, apertura: 1.00 }, // Abajo frente-izq
      { pos: { x:  36, y: -16, z: -50 }, perfilTipo: 0, escala: 1.12, apertura: 1.00 }, // Abajo frente-der
      { pos: { x:   0, y: -22, z: -56 }, perfilTipo: 0, escala: 1.14, apertura: 1.00 }, // Abajo frente-centro
      { pos: { x:  66, y: -10, z: -12 }, perfilTipo: 1, escala: 1.06, apertura: 1.00 }, // Abajo der
      { pos: { x: -66, y: -12, z: -10 }, perfilTipo: 1, escala: 1.06, apertura: 1.00 }, // Abajo izq
      { pos: { x:  38, y: -14, z:  50 }, perfilTipo: 0, escala: 1.08, apertura: 1.00 }, // Abajo atrás-der
      { pos: { x: -38, y: -12, z:  50 }, perfilTipo: 0, escala: 1.08, apertura: 1.00 }, // Abajo atrás-izq
      // Costados y atrás medios
      { pos: { x:  68, y:  32, z:  -2 }, perfilTipo: 1, escala: 1.12, apertura: 1.00 }, // Lado derecho (+X)
      { pos: { x:  40, y:  44, z:  54 }, perfilTipo: 0, escala: 1.14, apertura: 1.00 }, // Atrás-der (+Z)
      { pos: { x: -42, y:  46, z:  52 }, perfilTipo: 0, escala: 1.14, apertura: 1.00 }, // Atrás-izq (+Z)
      { pos: { x:   0, y:  14, z:  64 }, perfilTipo: 0, escala: 1.14, apertura: 0.65 }, // Atrás-centro (+Z)
      { pos: { x: -68, y:  30, z:   2 }, perfilTipo: 1, escala: 1.12, apertura: 1.00 }, // Lado izquierdo (-X)
    ];

    var nodos = [];
    var cremaUsados = 0;

    for (var i = 0; i < anclas.length && i < numAbiertos; i++) {
      var a = anclas[i];
      nodos.push(crearNodoFlor(i, a.pos, a.perfilTipo, a.escala, a.apertura, i < 7, nodos, paleta, centroCupula, numAbiertos, cremaUsados));
      if (nodos[nodos.length - 1].paleta.familia === 'crema') cremaUsados++;
    }

    // Poisson-Disk para llenar hasta 27 flores cubriendo también la zona baja
    var intento = 0;
    var maxIntentos = 5500;
    var distMin = 36;

    while (nodos.length < numAbiertos && intento < maxIntentos) {
      intento++;
      var theta = intento * GOLDEN_ANGLE;
      var u = srand(intento * 23.1);
      var phiMin = 0.16;
      var phiMax = 1.56; // Hasta el ecuador/parte baja (~89°), sin mirar hacia abajo
      var phi = Math.acos(Math.cos(phiMin) - u * (Math.cos(phiMin) - Math.cos(phiMax)));

      var sinP = Math.sin(phi), cosP = Math.cos(phi);
      var px = sinP * Math.cos(theta) * radioDomo;
      var py = centroCupula.y + cosP * (radioDomo * 0.96);
      var pz = sinP * Math.sin(theta) * radioDomo;
      var pos = { x: px, y: py, z: pz };

      var req = (intento > 2600) ? distMin * 0.84 : distMin;
      var valido = true;
      for (var j = 0; j < nodos.length; j++) {
        if (dist3D(pos, nodos[j].centro) < req) { valido = false; break; }
      }
      if (!valido) continue;

      var idx = nodos.length;
      var perfilTipo = idx % 3;
      var escala = (py > 52) ? 1.06 : 0.94;
      var apertura = (idx === 12 || idx === 18) ? 0.66 : 1.00;

      var nodo = crearNodoFlor(idx, pos, perfilTipo, escala, apertura, false, nodos, paleta, centroCupula, numAbiertos, cremaUsados);
      if (nodo.paleta.familia === 'crema') cremaUsados++;
      nodos.push(nodo);
    }

    // 5 capullos cerrados inclinados hacia afuera y arriba
    var slotsCapullos = [
      { pos: { x: -24, y: 114, z: -10 }, escala: 0.90 },
      { pos: { x:  26, y: 110, z:  16 }, escala: 0.88 },
      { pos: { x: -76, y:  50, z: -18 }, escala: 0.86 },
      { pos: { x:  76, y:  46, z:  18 }, escala: 0.86 },
      { pos: { x:   4, y: 118, z:  22 }, escala: 0.88 },
    ];

    for (var c = 0; c < slotsCapullos.length; c++) {
      var sc = slotsCapullos[c];
      var dxC = sc.pos.x - centroCupula.x;
      var dyC = sc.pos.y - centroCupula.y;
      var dzC = sc.pos.z - centroCupula.z;
      var nCap = normalizar(dxC * 1.15, Math.max(0.25, dyC * 0.85), dzC * 1.15);
      var colCap = elegirColorFamilia(sc.pos, nodos.length, nodos, paleta, 99);

      nodos.push({
        id: nodos.length,
        esPrincipal: false,
        esCapullo: true,
        centro: sc.pos,
        normal: nCap,
        escala: sc.escala,
        rotacionEje: srand((nodos.length + 1) * 71.1) * Math.PI * 2,
        colorIdx: colCap,
        paleta: paleta[colCap],
        tInicio: 0.22 + (c / slotsCapullos.length) * 0.14,
        tDur: 0.14
      });
    }

    return nodos;
  }

  function crearNodoFlor(idx, pos, perfilTipo, escala, apertura, esPrincipal, existentes, paleta, centroCupula, totalAbiertos, cremaUsados) {
    var dx = pos.x - centroCupula.x;
    var dy = pos.y - centroCupula.y;
    var dz = pos.z - centroCupula.z;
    var dirBase = normalizar(dx, dy, dz);

    // Base ortogonal alrededor de dirBase para variar la orientación (frente / ladeada / perfil)
    // SIEMPRE hacia afuera de la cúpula (nunca mirando hacia adentro en 360°)
    var basisDir = construirBaseOrtogonal(dirBase);
    var tiltRad;
    if (perfilTipo === 0) {
      tiltRad = (12 + srand(idx * 31.7) * 14) * Math.PI / 180; // Casi de frente a su lado (12°-26°)
    } else if (perfilTipo === 1) {
      tiltRad = (34 + srand(idx * 41.1) * 16) * Math.PI / 180; // Ladeada (34°-50°)
    } else {
      tiltRad = (52 + srand(idx * 53.3) * 14) * Math.PI / 180; // Perfil moderado (52°-66°) con volumen
    }

    var az = srand(idx * 17.3) * Math.PI * 2;
    var nFinal = rotarABase(
      Math.sin(tiltRad) * Math.cos(az),
      Math.cos(tiltRad),
      Math.sin(tiltRad) * Math.sin(az),
      basisDir
    );

    // Orientación centrada de frente al espectador de cada lado (sin mirar al cielo ni hacia abajo)
    if (pos.y < 35) {
      nFinal = normalizar(nFinal.x, Math.max(0.02, Math.min(0.22, nFinal.y * 0.45)), nFinal.z);
    } else if (nFinal.y < 0.08) {
      nFinal = normalizar(nFinal.x, 0.08, nFinal.z);
    }

    var elegido = elegirColorFamilia(pos, idx, existentes, paleta, cremaUsados);
    var fracIdx = idx / totalAbiertos;
    return {
      id: idx,
      esPrincipal: esPrincipal,
      esCapullo: false,
      centro: pos,
      normal: nFinal,
      escala: escala,
      apertura: apertura,
      rotacionEje: srand(idx * 97.3 + 5.1) * Math.PI * 2,
      colorIdx: elegido,
      paleta: paleta[elegido],
      tBrote: 0.20 + fracIdx * 0.16,  // Primero aparece como capullo cerrado (0.20..0.36)
      tInicio: 0.34 + fracIdx * 0.30, // Luego se abre lentamente (0.34..0.64 + 0.34 = 0.98)
      tDur: 0.34
    };
  }

  function elegirColorFamilia(pos, idx, existentes, paleta, cremaUsados) {
    var tonosProhibidos = {};
    var familiasProhibidas = {};
    for (var j = 0; j < existentes.length; j++) {
      if (dist3D(pos, existentes[j].centro) < 78) {
        tonosProhibidos[existentes[j].colorIdx] = true;
        if (existentes[j].paleta && existentes[j].paleta.familia) {
          familiasProhibidas[existentes[j].paleta.familia] = true;
        }
      }
    }

    // 1. Intentar distinto tono Y distinta familia (alternando borgoña/morado/magenta)
    for (var k = 0; k < paleta.length; k++) {
      var cand = (idx * 3 + k) % paleta.length;
      var pal = paleta[cand];
      if (pal.familia === 'crema' && cremaUsados >= 2) continue;
      if (!tonosProhibidos[cand] && !familiasProhibidas[pal.familia]) return cand;
    }
    // 2. Fallback: distinto tono exacto
    for (var k2 = 0; k2 < paleta.length; k2++) {
      var cand2 = (idx + k2) % paleta.length;
      if (paleta[cand2].familia === 'crema' && cremaUsados >= 2) continue;
      if (!tonosProhibidos[cand2]) return cand2;
    }
    return idx % paleta.length;
  }

  /* ================================================================
   *  LIRIO DE 6 PÉTALOS (forma de lanza al 40%, motas, estambres y pistilo)
   * ================================================================ */
  function generarLirioEstrella(fl, factorD) {
    var pts = [];
    var paleta = fl.paleta;
    var escala = fl.escala;
    var basis = construirBaseOrtogonal(fl.normal);

    // Densidad fina y pétalos más anchos para llenar los espacios negros entre flores
    var pasosU = Math.max(20, Math.round((fl.esPrincipal ? 32 : 25) * Math.sqrt(factorD)));
    var pasosV = Math.max(10, Math.round((fl.esPrincipal ? 15 : 12) * Math.sqrt(factorD)));

    var largoPetalo = 37 * escala;
    var anchoPetalo = 16.8 * escala;
    var rotacionInicial = (fl.rotacionEje !== undefined) ? fl.rotacionEje : (fl.id * 0.52);
    var apertura = (fl.apertura !== undefined) ? fl.apertura : 1.0;

    // 6 pétalos: 3 exteriores + 3 interiores intercalados
    for (var p = 0; p < 6; p++) {
      var esInterior = (p % 2 === 1);
      var ang = (p / 6) * Math.PI * 2 + rotacionInicial;
      var cosA = Math.cos(ang), sinA = Math.sin(ang);
      var perpX = -sinA, perpZ = cosA;

      for (var iu = 0; iu <= pasosU; iu++) {
        var u = iu / pasosU; // 0 (centro) a 1 (punta)

        // Forma de lanza con ancho máximo al 40% del largo (u = 0.40) y punta afilada
        var tAncho = (u < 0.40) ? (u / 0.40) : (1.0 - (u - 0.40) / 0.60);
        var wEnU = Math.pow(Math.max(0, Math.sin(tAncho * Math.PI * 0.5)), 0.80) * anchoPetalo;

        for (var iv = 0; iv <= pasosV; iv++) {
          var v = (iv / pasosV) * 2 - 1; // -1 a +1
          var esBorde = (Math.abs(v) > 0.84 || u > 0.93);
          var esLineaCentral = (Math.abs(v) < 0.085);

          // Concavidad suave del pétalo
          var concavo = -(v * v) * (wEnU * 0.18);

          // Capullo cerrado (inicio de animación)
          var rCer = u * 4.5 * escala + 1.8;
          var hCer = u * largoPetalo * 1.05;
          var pCer = transformarABase(
            cosA * rCer + perpX * (v * wEnU * 0.22),
            hCer,
            sinA * rCer + perpZ * (v * wEnU * 0.22),
            basis, fl.centro
          );

          // Abierto (o medio abierto): embudo/campana 3D con profundidad real + punta enrollada
          var maxIncl = (esInterior ? 0.52 : 0.62) + (esInterior ? 0.64 : 0.72) * apertura;
          var incl = maxIncl * Math.pow(u, 0.80);
          var rAbi = Math.sin(incl) * (u * largoPetalo * 1.12) + 2.5;
          var hAbi = Math.cos(incl) * (u * largoPetalo * 0.85) + (esInterior ? 2.5 : 0);

          if (u > 0.70 && apertura > 0.75) {
            var curl = Math.pow((u - 0.70) / 0.30, 2);
            hAbi -= curl * 8.5 * escala; // Punta ligeramente enrollada hacia atrás
          }

          var pAbi = transformarABase(
            cosA * rAbi + perpX * (v * wEnU * 0.5),
            hAbi + concavo,
            sinA * rAbi + perpZ * (v * wEnU * 0.5),
            basis, fl.centro
          );

          var nLocal = normalizar(
            cosA * 0.30 + perpX * (v * 0.42),
            0.88 - u * 0.25,
            sinA * 0.30 + perpZ * (v * 0.42)
          );
          var nWorld = rotarABase(nLocal.x, nLocal.y, nLocal.z, basis);

          // Degradado de 2 tonos de la misma familia: centro más claro → puntas saturadas
          var color = lerpColorHex(paleta.centro, paleta.punta, Math.pow(u, 0.90));

          // Línea central más oscura en cada pétalo
          if (esLineaCentral && u > 0.14 && u < 0.90) {
            color = oscurecerColor(color, 0.72);
          }

          // Puntitos tipo motas cerca del centro (u: 0.16..0.44)
          if (u > 0.16 && u < 0.44 && Math.abs(v) < 0.60 && !esLineaCentral) {
            if (srand(p * 137 + iu * 41 + iv * 19 + fl.id * 7) > 0.88) {
              color = oscurecerColor(color, 0.60);
            }
          }

          // Bordes de pétalo ligeramente más claros que el centro
          if (esBorde) {
            color = lerpColorHex(paleta.centro, '#ffffff', 0.26);
          }

          pts.push({
            x: pAbi.x, y: pAbi.y, z: pAbi.z,
            cx: pCer.x, cy: pCer.y, cz: pCer.z,
            nx: nWorld.x, ny: nWorld.y, nz: nWorld.z,
            tipo: 'petalo',
            esFlorAnimada: true,
            indiceFlor: fl.id,
            centroFlor: fl.centro,
            color: color,
            esBorde: esBorde,
            tiempoBrote: fl.tBrote,
            tiempoCrecimiento: fl.tInicio,
            duracionApertura: fl.tDur
          });
        }
      }
    }

    // 6 filamentos finos y pequeños en dorado o crema
    for (var e = 0; e < 6; e++) {
      var angE = (e / 6) * Math.PI * 2 + rotacionInicial + 0.52;
      var cosE = Math.cos(angE), sinE = Math.sin(angE);
      for (var se = 1; se <= 8; se++) {
        var te = se / 8;
        var pCerE = transformarABase(cosE * 1.5, te * largoPetalo * 0.40, sinE * 1.5, basis, fl.centro);
        var pAbiE = transformarABase(
          cosE * te * largoPetalo * (0.24 * apertura + 0.08),
          te * largoPetalo * 0.42,
          sinE * te * largoPetalo * (0.24 * apertura + 0.08),
          basis, fl.centro
        );
        var esAntera = (se >= 7);

        pts.push({
          x: pAbiE.x, y: pAbiE.y, z: pAbiE.z,
          cx: pCerE.x, cy: pCerE.y, cz: pCerE.z,
          nx: cosE * 0.3, ny: 0.95, nz: sinE * 0.3,
          tipo: 'estambre',
          esFlorAnimada: true,
          indiceFlor: fl.id,
          centroFlor: fl.centro,
          color: esAntera ? '#ffe082' : '#fff3c4',
          tiempoBrote: fl.tBrote,
          tiempoCrecimiento: fl.tInicio,
          duracionApertura: fl.tDur
        });
      }
    }

    // Pistilo central crema/dorado
    for (var sp = 1; sp <= 10; sp++) {
      var tp = sp / 10;
      var pCerP = transformarABase(0, tp * largoPetalo * 0.48, 0, basis, fl.centro);
      var pAbiP = transformarABase(0.6 * Math.sin(tp * 2), tp * largoPetalo * 0.48, 0.4 * Math.sin(tp * 2), basis, fl.centro);
      pts.push({
        x: pAbiP.x, y: pAbiP.y, z: pAbiP.z,
        cx: pCerP.x, cy: pCerP.y, cz: pCerP.z,
        nx: 0, ny: 1, nz: 0,
        tipo: 'estambre',
        esFlorAnimada: true,
        indiceFlor: fl.id,
        centroFlor: fl.centro,
        color: (sp >= 9) ? '#ffe082' : '#fff3c4',
        tiempoBrote: fl.tBrote,
        tiempoCrecimiento: fl.tInicio,
        duracionApertura: fl.tDur
      });
    }

    return pts;
  }

  /* ================================================================
   *  CAPULLO CERRADO (alargado, verde en base con punta de color)
   * ================================================================ */
  function generarCapullo(cap, factorD, colVerde) {
    var pts = [];
    var basis = construirBaseOrtogonal(cap.normal);
    var largo = 34 * cap.escala;
    var radioMax = 7.5 * cap.escala;
    var pasosU = Math.max(16, Math.round(22 * Math.sqrt(factorD)));
    var pasosT = Math.max(12, Math.round(16 * Math.sqrt(factorD)));

    for (var iu = 0; iu <= pasosU; iu++) {
      var u = iu / pasosU;
      var r = Math.sin(Math.pow(u, 0.72) * Math.PI) * radioMax * (1 - u * 0.2);
      var y = u * largo;

      for (var it = 0; it < pasosT; it++) {
        var ang = (it / pasosT) * Math.PI * 2;
        var lx = Math.cos(ang) * r;
        var lz = Math.sin(ang) * r;
        var pW = transformarABase(lx, y, lz, basis, cap.centro);
        var nW = rotarABase(Math.cos(ang) * 0.85, 0.5, Math.sin(ang) * 0.85, basis);

        var color = (u < 0.45)
          ? colVerde
          : lerpColorHex(colVerde, cap.paleta.punta, (u - 0.45) / 0.55);

        pts.push({
          x: pW.x, y: pW.y, z: pW.z,
          cx: cap.centro.x, cy: cap.centro.y, cz: cap.centro.z,
          nx: nW.x, ny: nW.y, nz: nW.z,
          tipo: 'petalo',
          esHojaAnimada: true,
          indiceFlor: cap.id,
          centroFlor: cap.centro,
          color: color,
          tiempoCrecimiento: cap.tInicio,
          duracionCrecimiento: cap.tDur
        });
      }
    }
    return pts;
  }

  /* ================================================================
   *  TALLOS VERDES CONECTANDO A LA BASE (SALEN DESDE ABAJO DE LA PÁGINA)
   * ================================================================ */
  function generarTallosHaciaBase(nodos, factorD, colPaleta) {
    var pts = [];
    var pasos = Math.max(26, Math.round(36 * Math.sqrt(factorD)));
    var baseY = -88;

    // 1. Tallos desde el nudo/listón (-88) hasta cada flor
    for (var i = 0; i < nodos.length; i++) {
      var fl = nodos[i];
      var fx = fl.centro.x;
      var fy = fl.centro.y;
      var fz = fl.centro.z;

      var bx = fx * 0.14 + (i % 3 - 1) * 3.5;
      var bz = fz * 0.14 + ((i + 1) % 3 - 1) * 3.0;
      var by = baseY - (i % 4) * 3;

      for (var s = 0; s <= pasos; s++) {
        var u = s / pasos; // 0 = base nudo, 1 = flor
        var curva = Math.sin(u * Math.PI) * 5.5;
        var x = bx + (fx - bx) * u + curva * (fx >= 0 ? 0.4 : -0.4);
        var y = by + (fy - by) * u;
        var z = bz + (fz - bz) * u;

        for (var g = 0; g < 2; g++) {
          pts.push({
            x: x + g * 1.1, y: y, z: z,
            cx: bx, cy: by, cz: bz,
            nx: (fx >= 0 ? 0.3 : -0.3), ny: 0.2, nz: -0.9,
            tipo: 'tallo',
            color: colPaleta[(i + s) % colPaleta.length],
            tiempoCrecimiento: 0.08 + u * 0.16
          });
        }
      }
    }

    // 2. Haz de tallos/raíz que sale desde fuera de la pantalla por abajo (-380) hasta el nudo (-82)
    //    Marcados con ignorarBBox: true para no encoger el encuadre del ramo.
    var numRaices = 9;
    var pasosRaiz = Math.max(48, Math.round(64 * Math.sqrt(factorD)));
    var yFondo = -380;
    var yNudo = -80;

    for (var r = 0; r < numRaices; r++) {
      var ang = (r / numRaices) * Math.PI * 2 + 0.3;
      var radioTop = 3.5 + (r % 3) * 2.4;
      var radioBot = 6.0 + (r % 3) * 3.2;
      var fase = r * 0.9;

      for (var ir = 0; ir <= pasosRaiz; ir++) {
        var ur = ir / pasosRaiz; // 0 = fondo de la página (-380), 1 = nudo (-80)
        var rad = radioBot + (radioTop - radioBot) * ur;
        var onda = Math.sin(ur * Math.PI * 2 + fase) * 2.2;
        var rx = Math.cos(ang) * rad + onda;
        var rz = Math.sin(ang) * rad + Math.cos(ur * Math.PI * 2 + fase) * 1.5;
        var ry = yFondo + (yNudo - yFondo) * ur;

        pts.push({
          x: rx, y: ry, z: rz,
          nx: Math.cos(ang), ny: 0.15, nz: Math.sin(ang),
          tipo: 'tallo',
          ignorarBBox: (ry < -105),
          color: colPaleta[(r + ir) % colPaleta.length],
          tiempoCrecimiento: ur * 0.10 // Crece desde abajo hacia arriba al instante de iniciar
        });
      }
    }

    return pts;
  }

  /* ================================================================
   *  HOJAS LARGAS, ESTRECHAS Y ARQUEADAS DE LIRIO EN LA BASE
   * ================================================================ */
  function generarHojasLirioBase(factorD, colFollaje, colNervio) {
    var pts = [];
    var numHojas = 12;
    var pasosL = Math.max(18, Math.round(24 * Math.sqrt(factorD)));
    var pasosA = Math.max(5, Math.round(7 * Math.sqrt(factorD)));

    for (var h = 0; h < numHojas; h++) {
      var ang = (h / numHojas) * Math.PI * 2 + 0.18;
      var cosH = Math.cos(ang), sinH = Math.sin(ang);
      var perpX = -sinH, perpZ = cosH;

      var oy = -92 + (h % 4) * 14;
      var ox = cosH * 6;
      var oz = sinH * 6;

      var largoH = 54 + (h % 3) * 10;
      var anchoH = 8.5;

      for (var il = 0; il <= pasosL; il++) {
        var u = il / pasosL;
        var wU = Math.sin(Math.pow(u, 0.78) * Math.PI) * anchoH;
        // Hoja estrecha y arqueada hacia arriba y afuera sin tapar los pétalos superiores
        var rOut = u * largoH * 0.82;
        var dy = u * 44 - u * u * 22;

        for (var ia = 0; ia <= pasosA; ia++) {
          var v = (ia / pasosA) * 2 - 1;
          var esNervio = (Math.abs(v) < 0.18);
          var px = ox + cosH * rOut + perpX * (v * wU * 0.5);
          var py = oy + dy;
          var pz = oz + sinH * rOut + perpZ * (v * wU * 0.5);

          pts.push({
            x: px, y: py, z: pz,
            cx: ox, cy: oy, cz: oz,
            nx: cosH * 0.45, ny: 0.78, nz: sinH * 0.45,
            tipo: 'follaje',
            color: esNervio ? colNervio : colFollaje[(il + ia + h) % colFollaje.length],
            esBorde: (Math.abs(v) > 0.82),
            tiempoCrecimiento: 0.14 + u * 0.16
          });
        }
      }
    }
    return pts;
  }

  /* ================================================================
   *  LISTÓN DISCRETO ATANDO LOS TALLOS ABAJO
   * ================================================================ */
  function generarListonDiscreto(factorD, col) {
    var pts = [];
    var pasosY = Math.round(7 * Math.sqrt(factorD));
    var pasosT = Math.round(36 * Math.sqrt(factorD));

    for (var iy = 0; iy <= pasosY; iy++) {
      var vy = iy / pasosY;
      var y = -82 + vy * 7;
      for (var it = 0; it < pasosT; it++) {
        var ang = (it / pasosT) * Math.PI * 2;
        var r = 11.5;
        pts.push({
          x: Math.cos(ang) * r, y: y, z: Math.sin(ang) * r,
          cx: 0, cy: -82, cz: 0,
          nx: Math.cos(ang), ny: 0.1, nz: Math.sin(ang),
          tipo: 'liston',
          esBaseAnimada: true,
          color: (vy < 0.25 || vy > 0.75) ? col.oscuro : col.medio,
          tiempoCrecimiento: 0.10,
          duracionCrecimiento: 0.15
        });
      }
    }
    return pts;
  }

  /* ================================================================
   *  UTILIDADES
   * ================================================================ */
  function dist3D(a, b) {
    var dx = a.x - b.x, dy = a.y - b.y, dz = a.z - b.z;
    return Math.sqrt(dx * dx + dy * dy + dz * dz);
  }

  function normalizar(x, y, z) {
    var l = Math.sqrt(x * x + y * y + z * z) || 1;
    return { x: x / l, y: y / l, z: z / l };
  }

  function construirBaseOrtogonal(normalUp) {
    var up = normalizar(normalUp.x, normalUp.y, normalUp.z);
    var ref = (Math.abs(up.y) < 0.9) ? { x: 0, y: 1, z: 0 } : { x: 1, y: 0, z: 0 };
    var tx = ref.y * up.z - ref.z * up.y;
    var ty = ref.z * up.x - ref.x * up.z;
    var tz = ref.x * up.y - ref.y * up.x;
    var tangent = normalizar(tx, ty, tz);
    var bx = up.y * tangent.z - up.z * tangent.y;
    var by = up.z * tangent.x - up.x * tangent.z;
    var bz = up.x * tangent.y - up.y * tangent.x;
    return { u: tangent, v: up, w: { x: bx, y: by, z: bz } };
  }

  function transformarABase(lx, ly, lz, basis, origen) {
    return {
      x: origen.x + lx * basis.u.x + ly * basis.v.x + lz * basis.w.x,
      y: origen.y + lx * basis.u.y + ly * basis.v.y + lz * basis.w.y,
      z: origen.z + lx * basis.u.z + ly * basis.v.z + lz * basis.w.z
    };
  }

  function rotarABase(lx, ly, lz, basis) {
    return normalizar(
      lx * basis.u.x + ly * basis.v.x + lz * basis.w.x,
      lx * basis.u.y + ly * basis.v.y + lz * basis.w.y,
      lx * basis.u.z + ly * basis.v.z + lz * basis.w.z
    );
  }

  function srand(seed) {
    var x = Math.sin(seed + 1) * 43758.5453;
    return x - Math.floor(x);
  }

  function lerpColorHex(hex1, hex2, t) {
    var r1 = parseInt(hex1.slice(1, 3), 16) || 0;
    var g1 = parseInt(hex1.slice(3, 5), 16) || 0;
    var b1 = parseInt(hex1.slice(5, 7), 16) || 0;
    var r2 = parseInt(hex2.slice(1, 3), 16) || 0;
    var g2 = parseInt(hex2.slice(3, 5), 16) || 0;
    var b2 = parseInt(hex2.slice(5, 7), 16) || 0;
    var r = Math.round(r1 + (r2 - r1) * t);
    var g = Math.round(g1 + (g2 - g1) * t);
    var b = Math.round(b1 + (b2 - b1) * t);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  function oscurecerColor(colorHex, factor) {
    var r = parseInt(colorHex.slice(1, 3), 16) || 0;
    var g = parseInt(colorHex.slice(3, 5), 16) || 0;
    var b = parseInt(colorHex.slice(5, 7), 16) || 0;
    r = Math.round(r * factor);
    g = Math.round(g * factor);
    b = Math.round(b * factor);
    return '#' + ((1 << 24) + (r << 16) + (g << 8) + b).toString(16).slice(1);
  }

  return {
    generarRamo: generarRamo,
    lerpColorHex: lerpColorHex
  };
})();
