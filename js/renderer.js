/**
 * renderer.js — Motor Z-Buffer por Celdas (4-5 px) con Halo de Profundidad y Alto Contraste
 *
 * Mantiene el encuadre automático por Bounding Box y el Z-Buffer por celdas,
 * añadiendo:
 *   - Celdas pequeñas (~4.4 x 6.8 px) para máxima definición.
 *   - Detección de discontinuidad en el Z-Buffer (halo oscuro entre flores delanteras y traseras).
 *   - Alto contraste de luminosidad en la rampa " .,:;i1tfLCG08@".
 */
window.Ramo = window.Ramo || {};

Ramo.Renderer = (function () {
  'use strict';

  var canvas, ctx;
  var ancho, alto, dpr;
  var centroX, centroY;
  var factorEscalaGlobal = 1.0;

  var bbox = {
    minX: -90, maxX: 90,
    minY: -80, maxY: 165,
    minZ: -90, maxZ: 90,
    midX: 0, midY: 42, midZ: 0,
    spanX: 180, spanY: 245, spanZ: 180
  };

  var celdaW = 4.5;
  var celdaH = 6.8;
  var cols = 0;
  var rows = 0;
  var totalCeldas = 0;

  // Buffers tipados
  var zBuffer = null;
  var florBuffer = null;
  var colorBufferR = null;
  var colorBufferG = null;
  var colorBufferB = null;
  var lumBuffer = null;
  var papelBuffer = null;
  var celdasOcupadas = null;
  var numCeldasOcupadas = 0;

  var RAMPA = ' .,:;i1tfLCG08@';
  var lenRampa = RAMPA.length;

  var LUZ_X = -0.30, LUZ_Y = 0.72, LUZ_Z = -0.62;
  var lenL = Math.sqrt(LUZ_X * LUZ_X + LUZ_Y * LUZ_Y + LUZ_Z * LUZ_Z);
  LUZ_X /= lenL; LUZ_Y /= lenL; LUZ_Z /= lenL;

  var fov = 560;
  var camaraZ = 520;
  var luzAmbiental = 0.16;
  var luzDifusa = 0.84;
  var umbralHaloZ = 14;

  var estrellas = [];
  var radioArcoPx = 180;
  var tiempoFinFlores = null;
  var sinMovimiento = false;
  var destellosFinales = [];

  function inicializar(canvasEl) {
    canvas = canvasEl;
    ctx = canvas.getContext('2d', { alpha: false });

    var rc = Ramo.CONFIG.render;
    celdaW       = rc.anchoCelda   || 4.5;
    celdaH       = rc.altoCelda    || 6.8;
    fov          = rc.fov          || 560;
    luzAmbiental = rc.luzAmbiental || 0.16;
    luzDifusa    = rc.luzDifusa    || 0.84;
    umbralHaloZ  = rc.umbralHaloZ  || 14;
    if (rc.rampa) RAMPA = rc.rampa;
    lenRampa = RAMPA.length;

    generarEstrellasFondo(rc.numEstrellas || 220);
    ajustarTamano();
    window.addEventListener('resize', ajustarTamano);
    window.addEventListener('orientationchange', function () {
      setTimeout(ajustarTamano, 120);
    });
  }

  function calcularBoundingBox(puntos) {
    if (!puntos || puntos.length === 0) return;

    var minX = Infinity, maxX = -Infinity;
    var minY = Infinity, maxY = -Infinity;
    var minZ = Infinity, maxZ = -Infinity;

    for (var i = 0; i < puntos.length; i++) {
      var p = puntos[i];
      if (p.ignorarBBox) continue;
      if (p.x < minX) minX = p.x;
      if (p.x > maxX) maxX = p.x;
      if (p.y < minY) minY = p.y;
      if (p.y > maxY) maxY = p.y;
      if (p.z < minZ) minZ = p.z;
      if (p.z > maxZ) maxZ = p.z;
    }

    bbox.minX = minX; bbox.maxX = maxX;
    bbox.minY = minY; bbox.maxY = maxY;
    bbox.minZ = minZ; bbox.maxZ = maxZ;

    bbox.midX = (minX + maxX) * 0.5;
    bbox.midY = (minY + maxY) * 0.5;
    bbox.midZ = (minZ + maxZ) * 0.5;

    bbox.spanX = Math.max(50, maxX - minX);
    bbox.spanY = Math.max(50, maxY - minY);
    bbox.spanZ = Math.max(50, maxZ - minZ);

    ajustarTamano();
  }

  function generarEstrellasFondo(num) {
    estrellas = [];
    for (var i = 0; i < num; i++) {
      estrellas.push({
        x: (Math.random() - 0.5) * 2200,
        y: (Math.random() - 0.5) * 1400,
        velocidadParpadeo: 0.7 + Math.random() * 1.8,
        fase: Math.random() * Math.PI * 2,
        caracter: ['.', '·', '+'][Math.floor(Math.random() * 3)]
      });
    }
  }

  function ajustarTamano() {
    dpr = Math.min(window.devicePixelRatio || 1, 2);
    ancho = window.innerWidth;
    alto  = window.innerHeight;

    canvas.width  = Math.floor(ancho * dpr);
    canvas.height = Math.floor(alto  * dpr);
    canvas.style.width  = ancho + 'px';
    canvas.style.height = alto  + 'px';

    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);

    var esMovil = (ancho <= 900);
    var esHorizontal = (ancho > alto);
    var esMovilVertical = (esMovil && !esHorizontal);

    // Tamaño de celda de 4 a 5 px
    celdaW = esMovil ? 4.8 : 4.4;
    celdaH = esMovil ? 7.2 : 6.8;

    cols = Math.ceil(ancho / celdaW) + 1;
    rows = Math.ceil(alto  / celdaH) + 1;
    totalCeldas = cols * rows;

    zBuffer        = new Float32Array(totalCeldas);
    florBuffer     = new Int16Array(totalCeldas);
    colorBufferR   = new Uint8Array(totalCeldas);
    colorBufferG   = new Uint8Array(totalCeldas);
    colorBufferB   = new Uint8Array(totalCeldas);
    lumBuffer      = new Float32Array(totalCeldas);
    papelBuffer    = new Uint8Array(totalCeldas);
    celdasOcupadas = new Int32Array(totalCeldas);

    var topSeguro, bottomSeguro, anchoUtil, altoUtil;

    if (esMovilVertical) {
      // Celular vertical: el ramo ocupa el 45% superior de la pantalla
      topSeguro    = Math.max(alto * 0.08, 44);
      bottomSeguro = alto * 0.55;
      anchoUtil    = Math.max(140, ancho * 0.84);
      altoUtil     = Math.max(120, alto - topSeguro - bottomSeguro);
      centroX      = ancho * 0.50;
      centroY      = topSeguro + altoUtil * 0.50;
    } else {
      // Escritorio (>900px) y horizontal/landscape: ramo al 36% del ancho, poema cerca a la derecha (54vw)
      var bordeCartaIzq = ancho * 0.54 - 24;
      centroX      = ancho * 0.36;
      var semiAncho = Math.max(90, Math.min(centroX - ancho * 0.05, bordeCartaIzq - centroX));
      anchoUtil    = semiAncho * 2;
      topSeguro    = Math.max(alto * 0.16, 72);
      bottomSeguro = alto * 0.08;
      altoUtil     = Math.max(140, alto - topSeguro - bottomSeguro);
      centroY      = topSeguro + altoUtil * 0.50;
    }

    camaraZ = Math.max(480, bbox.spanZ * 3.0);

    var maxExtentX = Math.max(bbox.spanX, bbox.spanZ) * 1.08;
    var maxExtentY = bbox.spanY * 1.02;

    var factorProyCercano = fov / (camaraZ - bbox.spanZ * 0.42);
    var escalaX = anchoUtil / (maxExtentX * factorProyCercano);
    var escalaY = altoUtil  / (maxExtentY * factorProyCercano);

    factorEscalaGlobal = Math.max(0.35, Math.min(3.5, Math.min(escalaX, escalaY)));

    // Radio proyectado del ramo + 12% para la frase en arco superior sin tocar capullos
    var radioRamoPx = (Math.max(bbox.spanX, bbox.spanY) * 0.5 * factorEscalaGlobal) * (fov / camaraZ);
    radioArcoPx = radioRamoPx * 1.12 + 20;
  }

  function renderizar(puntos, petalos, rotY, rotX, progreso, swayFn, tiempo) {
    ctx.fillStyle = '#000000';
    ctx.fillRect(0, 0, ancho, alto);

    dibujarEstrellas(tiempo);

    zBuffer.fill(Infinity);
    florBuffer.fill(-1);
    papelBuffer.fill(0);
    numCeldasOcupadas = 0;

    var cosY = Math.cos(rotY), sinY = Math.sin(rotY);
    var cosX = Math.cos(rotX), sinX = Math.sin(rotX);

    var centrosFlores = [];
    var centrosVistos = {};
    var centroZPorFlor = {};

    var sweepActivo = (progreso >= 0.95);
    var tSeg = tiempo * 0.001;

    // ── 1. RASTERIZAR PUNTOS 3D AL Z-BUFFER ──
    for (var i = 0; i < puntos.length; i++) {
      var p = puntos[i];
      var tAparicion = (p.tiempoBrote !== undefined) ? p.tiempoBrote : p.tiempoCrecimiento;
      if (tAparicion > progreso) continue;

      var px = p.x, py = p.y, pz = p.z;
      var nx = p.nx || 0, ny = p.ny || 1, nz = p.nz || 0;

      // Interpolación suave por etapas:
      // 1) Brote gradual del capullo desde el centro de la flor (tBrote → tBrote + 0.08)
      // 2) Apertura lenta de capullo cerrado (cx,cy,cz) a flor abierta (x,y,z)
      if (p.esFlorAnimada && p.cx !== undefined) {
        var frac = Math.max(0, Math.min(1, (progreso - p.tiempoCrecimiento) / (p.duracionApertura || 0.34)));
        var ease = frac * frac * (3 - 2 * frac);

        px = p.cx + (p.x - p.cx) * ease;
        py = p.cy + (p.y - p.cy) * ease;
        pz = p.cz + (p.z - p.cz) * ease;

        if (p.tiempoBrote !== undefined && p.centroFlor) {
          var fracB = Math.max(0, Math.min(1, (progreso - p.tiempoBrote) / 0.08));
          var easeB = fracB * fracB * (3 - 2 * fracB);
          var escB = 0.18 + 0.82 * easeB;
          px = p.centroFlor.x + (px - p.centroFlor.x) * escB;
          py = p.centroFlor.y + (py - p.centroFlor.y) * escB;
          pz = p.centroFlor.z + (pz - p.centroFlor.z) * escB;
        }
      } else if ((p.esHojaAnimada || p.esBaseAnimada) && p.cx !== undefined) {
        var tIni = p.tiempoCrecimiento;
        var tDur = p.duracionCrecimiento || 0.18;
        var fracH = Math.max(0, Math.min(1, (progreso - tIni) / tDur));
        var easeH = fracH * fracH * (3 - 2 * fracH);

        px = p.cx + (p.x - p.cx) * easeH;
        py = p.cy + (p.y - p.cy) * easeH;
        pz = p.cz + (p.z - p.cz) * easeH;
      }

      if (swayFn) {
        var s = swayFn(p, tiempo);
        px += s.x;
        pz += s.z;
      }

      px = (px - bbox.midX) * factorEscalaGlobal;
      py = (py - bbox.midY) * factorEscalaGlobal;
      pz = (pz - bbox.midZ) * factorEscalaGlobal;

      // Rotación 3D
      var rx = px * cosY - pz * sinY;
      var rz = px * sinY + pz * cosY;
      var ry = py * cosX - rz * sinX;
      rz = py * sinX + rz * cosX;

      var rnx = nx * cosY - nz * sinY;
      var rnz = nx * sinY + nz * cosY;
      var rny = ny * cosX - rnz * sinX;
      rnz = ny * sinX + rnz * cosX;

      var viewZ = rz + camaraZ;
      if (viewZ < 15) continue;

      var escala = fov / viewZ;
      var sx = centroX + rx * escala;
      var sy = centroY - ry * escala;

      var col = Math.floor(sx / celdaW);
      var row = Math.floor(sy / celdaH);
      if (col < 0 || col >= cols || row < 0 || row >= rows) continue;

      // Ordenar por profundidad del centro de cada flor para que una flor entera
      // quede siempre delante de la otra sin mezclarse ni cortarse entre sí
      var zTest = viewZ;
      if (p.indiceFlor !== undefined && p.centroFlor) {
        var czFlor = centroZPorFlor[p.indiceFlor];
        if (czFlor === undefined) {
          var cf0 = p.centroFlor;
          var cfx0 = (cf0.x - bbox.midX) * factorEscalaGlobal;
          var cfy0 = (cf0.y - bbox.midY) * factorEscalaGlobal;
          var cfz0 = (cf0.z - bbox.midZ) * factorEscalaGlobal;
          var crz0 = cfx0 * sinY + cfz0 * cosY;
          czFlor = (cfy0 * sinX + crz0 * cosX) + camaraZ;
          centroZPorFlor[p.indiceFlor] = czFlor;
        }
        zTest = czFlor + (viewZ - czFlor) * 0.15;
      }

      var celdaIdx = row * cols + col;

      if (zTest < zBuffer[celdaIdx]) {
        if (zBuffer[celdaIdx] === Infinity) {
          celdasOcupadas[numCeldasOcupadas++] = celdaIdx;
        }
        zBuffer[celdaIdx] = zTest;
        florBuffer[celdaIdx] = (p.indiceFlor !== undefined) ? p.indiceFlor : -1;
        papelBuffer[celdaIdx] = (p.tipo === 'papel') ? 1 : 0;

        // Iluminación de alto contraste
        var dotLuz = rnx * LUZ_X + rny * LUZ_Y + rnz * LUZ_Z;
        var difusa = Math.max(0, dotLuz);
        // Exagerar curva de contraste entre luz y sombra
        var luz = luzAmbiental + luzDifusa * Math.pow(difusa, 0.85);

        // Luminosidad mínima más alta (0.48) en flores para llenar de color sin zonas oscuras
        if (p.tipo === 'petalo') {
          luz = Math.max(0.48, luz);
        } else if (p.tipo === 'follaje' || p.tipo === 'tallo' || p.tipo === 'estambre') {
          luz = Math.max(0.42, luz);
        }

        if (p.esBorde && p.tipo !== 'petalo') {
          luz *= 0.58; // Bordes de hojas bien marcados; bordes de pétalos más claros
        }

        var factorProf = Math.max(0.55, Math.min(1.15, camaraZ / viewZ));
        luz *= factorProf;

        if (sweepActivo) {
          var onda = Math.sin((ry * 0.03) - tSeg * 1.6);
          if (onda > 0) {
            luz += Math.pow(onda, 4) * 0.25;
          }
        }

        lumBuffer[celdaIdx] = Math.max(0.06, Math.min(1.0, luz));

        var colHex = p.color;
        if (colHex && colHex.charCodeAt(0) === 35) {
          colorBufferR[celdaIdx] = parseInt(colHex.slice(1, 3), 16) || 180;
          colorBufferG[celdaIdx] = parseInt(colHex.slice(3, 5), 16) || 180;
          colorBufferB[celdaIdx] = parseInt(colHex.slice(5, 7), 16) || 180;
        } else {
          colorBufferR[celdaIdx] = 180;
          colorBufferG[celdaIdx] = 180;
          colorBufferB[celdaIdx] = 180;
        }
      }

      // Registrar centros para taps en flores
      if (p.tipo === 'petalo' && p.indiceFlor !== undefined && !centrosVistos[p.indiceFlor]) {
        centrosVistos[p.indiceFlor] = true;
        var cf = p.centroFlor;
        if (cf) {
          var cfx = (cf.x - bbox.midX) * factorEscalaGlobal;
          var cfy = (cf.y - bbox.midY) * factorEscalaGlobal;
          var cfz = (cf.z - bbox.midZ) * factorEscalaGlobal;
          var crx = cfx * cosY - cfz * sinY;
          var crz = cfx * sinY + cfz * cosY;
          var cry = cfy * cosX - crz * sinX;
          crz = cfy * sinX + crz * cosX;
          var cvZ = crz + camaraZ;
          if (cvZ > 15) {
            centrosFlores.push({
              sx: centroX + crx * (fov / cvZ),
              sy: centroY - cry * (fov / cvZ),
              indice: p.indiceFlor
            });
          }
        }
      }
    }

    // ── 2. HALO OSCURO EN EL Z-BUFFER (Separación de flores) ──
    // Si una celda tiene un vecino delantero a más de umbralHaloZ por delante,
    // oscurece la celda trasera para crear un contorno oscuro de separación.
    var umbralEsc = umbralHaloZ * factorEscalaGlobal;
    for (var h = 0; h < numCeldasOcupadas; h++) {
      var idxH = celdasOcupadas[h];
      var cColH = idxH % cols;
      var cRowH = (idxH / cols) | 0;
      var zAct = zBuffer[idxH];
      var fAct = florBuffer[idxH];

      // Comprobar 4 vecinos directos
      var oscurecer = false;
      if (cColH > 0) {
        var zL = zBuffer[idxH - 1];
        if (zAct - zL > umbralEsc || (fAct !== florBuffer[idxH - 1] && zAct > zL)) oscurecer = true;
      }
      if (!oscurecer && cColH < cols - 1) {
        var zR = zBuffer[idxH + 1];
        if (zAct - zR > umbralEsc || (fAct !== florBuffer[idxH + 1] && zAct > zR)) oscurecer = true;
      }
      if (!oscurecer && cRowH > 0) {
        var zU = zBuffer[idxH - cols];
        if (zAct - zU > umbralEsc || (fAct !== florBuffer[idxH - cols] && zAct > zU)) oscurecer = true;
      }
      if (!oscurecer && cRowH < rows - 1) {
        var zD = zBuffer[idxH + cols];
        if (zAct - zD > umbralEsc || (fAct !== florBuffer[idxH + cols] && zAct > zD)) oscurecer = true;
      }

      if (oscurecer) {
        lumBuffer[idxH] *= 0.55; // Halo sutil que separa flores sin crear huecos negros
      }
    }

    // ── 3. DIBUJADO AGRUPADO POR LOTES DE COLOR ──
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold ' + Math.round(celdaH * 1.04) + 'px "Courier New", monospace';

    var batches = {};
    for (var k = 0; k < numCeldasOcupadas; k++) {
      var idx = celdasOcupadas[k];
      var lum = lumBuffer[idx];

      // En el papel: usar caracteres densos (G, 0, 8, @) para que se vea sólido,
      // manteniendo el sombreado en el color
      var lumChar = papelBuffer[idx] ? (0.76 + lum * 0.24) : lum;
      var charIdx = Math.min(lenRampa - 1, Math.max(0, Math.floor(lumChar * (lenRampa - 1) + 0.4)));
      if (charIdx === 0 && lum < 0.08) continue;

      var char = RAMPA[charIdx];
      var multColor = Math.min(1.18, 0.25 + lum * 0.95);
      var rF = Math.min(255, Math.round(colorBufferR[idx] * multColor));
      var gF = Math.min(255, Math.round(colorBufferG[idx] * multColor));
      var bF = Math.min(255, Math.round(colorBufferB[idx] * multColor));

      var rq = (rF >> 3) << 3;
      var gq = (gF >> 3) << 3;
      var bq = (bF >> 3) << 3;
      var key = 'rgb(' + rq + ',' + gq + ',' + bq + ')';

      if (!batches[key]) batches[key] = [];

      var cCol = idx % cols;
      var cRow = (idx / cols) | 0;
      batches[key].push({
        char: char,
        x: cCol * celdaW + celdaW * 0.5,
        y: cRow * celdaH + celdaH * 0.5
      });
    }

    for (var colorKey in batches) {
      ctx.fillStyle = colorKey;
      var items = batches[colorKey];
      for (var bIdx = 0; bIdx < items.length; bIdx++) {
        ctx.fillText(items[bIdx].char, items[bIdx].x, items[bIdx].y);
      }
    }

    // ── 4. DESTELLOS SUTILES AL TERMINAR EL POEMA ──
    dibujarDestellosFinales(tiempo);

    return centrosFlores;
  }

  function activarDestelloFinal() {
    if (sinMovimiento) return;
    var chars = ['✦', '·', '*', '+'];
    var colores = ['244, 236, 216', '225, 195, 245', '255, 224, 180'];
    var ahora = (typeof performance !== 'undefined' && performance.now) ? performance.now() : Date.now();

    destellosFinales = [];
    for (var i = 0; i < 34; i++) {
      var ang = Math.random() * Math.PI * 2;
      var dist = (0.45 + Math.random() * 0.75) * radioArcoPx;
      destellosFinales.push({
        x: centroX + Math.cos(ang) * dist + (Math.random() > 0.65 ? ancho * 0.16 : 0),
        y: centroY + Math.sin(ang) * dist * 0.85 + 25,
        vy: 14 + Math.random() * 18,
        ampX: 4 + Math.random() * 8,
        fase: Math.random() * Math.PI * 2,
        char: chars[i % chars.length],
        rgb: colores[i % colores.length],
        retraso: Math.random() * 900,
        duracion: 3200 + Math.random() * 1400,
        inicio: ahora
      });
    }
  }

  function dibujarDestellosFinales(tiempo) {
    if (!destellosFinales || destellosFinales.length === 0) return;

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '10px "Courier New", monospace';

    var activos = 0;
    for (var i = 0; i < destellosFinales.length; i++) {
      var d = destellosFinales[i];
      var elapsed = tiempo - d.inicio - d.retraso;
      if (elapsed < 0) { activos++; continue; }
      if (elapsed >= d.duracion) continue;

      activos++;
      var prog = elapsed / d.duracion;
      var op = prog < 0.20 ? (prog / 0.20) : Math.max(0, 1 - (prog - 0.20) / 0.80);
      var tSeg = elapsed * 0.001;
      var px = d.x + Math.sin(tSeg * 2.1 + d.fase) * d.ampX;
      var py = d.y - d.vy * tSeg;

      if (px > 8 && px < ancho - 8 && py > 8 && py < alto - 8) {
        ctx.fillStyle = 'rgba(' + d.rgb + ', ' + (op * 0.72).toFixed(2) + ')';
        ctx.fillText(d.char, px, py);
      }
    }
    ctx.restore();

    if (activos === 0) {
      destellosFinales = [];
    }
  }

  function dibujarFraseArco(progreso, tiempo) {
    var frase = Ramo.CONFIG && Ramo.CONFIG.fraseArco;
    if (!frase || progreso < 0.98) return;

    if (tiempoFinFlores === null) {
      tiempoFinFlores = tiempo;
    }

    var transcurrido = Math.max(0, tiempo - tiempoFinFlores);
    var numLetras = sinMovimiento
      ? frase.length
      : Math.min(frase.length, Math.floor(transcurrido / 65) + 1);

    if (numLetras <= 0) return;

    var rArco = Math.min(radioArcoPx, Math.min(centroY - 34, ancho * 0.36));
    if (rArco < 60) return;

    var fontSize = (ancho <= 900) ? 11 : 13;
    var pasoAngular = (fontSize * 0.72) / rArco;
    var anchoTotalAng = (frase.length - 1) * pasoAngular;

    // Giro muy lento sobre la parte superior (-PI/2) sin tapar las flores
    var offsetGiro = sinMovimiento ? 0 : Math.sin(transcurrido * 0.00028) * 0.14;
    var angInicio = -Math.PI * 0.5 - anchoTotalAng * 0.5 + offsetGiro;

    ctx.save();
    ctx.font = (fontSize + 4) + 'px "CAC Champagne", "Rochester", "Great Vibes", cursive';
    ctx.fillStyle = 'rgba(236, 228, 212, 0.88)';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    for (var i = 0; i < numLetras; i++) {
      var ang = angInicio + i * pasoAngular;
      var lx = centroX + Math.cos(ang) * rArco;
      var ly = centroY + Math.sin(ang) * rArco;

      ctx.save();
      ctx.translate(lx, ly);
      ctx.rotate(ang + Math.PI * 0.5);
      ctx.fillText(frase[i], 0, 0);
      ctx.restore();
    }
    ctx.restore();
  }

  function setSinMovimiento(valor) {
    sinMovimiento = !!valor;
  }

  function dibujarEstrellas(tiempo) {
    var tSeg = tiempo * 0.001;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = '7px "Courier New", monospace';

    for (var i = 0; i < estrellas.length; i++) {
      var est = estrellas[i];
      var opacidad = 0.2 + 0.3 * Math.sin(tSeg * est.velocidadParpadeo + est.fase);
      if (opacidad <= 0.05) continue;

      var sx = (ancho * 0.5) + est.x;
      var sy = (alto * 0.5) + est.y;

      if (sx > 8 && sx < ancho - 8 && sy > 8 && sy < alto - 8) {
        ctx.fillStyle = 'rgba(215, 230, 255, ' + opacidad.toFixed(2) + ')';
        ctx.fillText(est.caracter, sx, sy);
      }
    }
  }

  function obtenerDimensiones() {
    return { ancho: ancho, alto: alto, centroX: centroX, centroY: centroY };
  }

  return {
    inicializar: inicializar,
    calcularBoundingBox: calcularBoundingBox,
    renderizar: renderizar,
    obtenerDimensiones: obtenerDimensiones,
    setSinMovimiento: setSinMovimiento,
    activarDestelloFinal: activarDestelloFinal
  };
})();
