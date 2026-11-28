/**
 * interaction.js — Interacción libre 360° en yaw, pitch limitado con retorno suave
 * y toque en flores para mostrar frase.
 */
window.Ramo = window.Ramo || {};

Ramo.Interaction = (function () {
  'use strict';

  var DEG_TO_RAD = Math.PI / 180;
  var canvas = null;

  var pitchMin    = -8  * DEG_TO_RAD;
  var pitchMax    =  12 * DEG_TO_RAD;
  var pitchReposo =  2  * DEG_TO_RAD;

  var rotacionY = 0;
  var rotacionX = pitchReposo;

  var arrastrando = false;
  var inicioX = 0, inicioY = 0;
  var ultimoX = 0, ultimoY = 0;

  var velocidadY = 0;
  var velocidadX = 0;

  var centrosFlores = [];
  var callbackFrase = null;

  var SENSIBILIDAD = 0.005;
  var FRICCION     = 0.94;
  var INERCIA_MIN  = 0.0002;
  var TAP_UMBRAL   = 12;

  function inicializar(canvasEl, onFraseTocada) {
    canvas = canvasEl;
    callbackFrase = onFraseTocada;

    var cfgInt = (Ramo.CONFIG && Ramo.CONFIG.interaccion) || {};
    pitchMin    = (cfgInt.pitchMinDeg    !== undefined ? cfgInt.pitchMinDeg    : -8) * DEG_TO_RAD;
    pitchMax    = (cfgInt.pitchMaxDeg    !== undefined ? cfgInt.pitchMaxDeg    : 12) * DEG_TO_RAD;
    pitchReposo = (cfgInt.pitchReposoDeg !== undefined ? cfgInt.pitchReposoDeg :  2) * DEG_TO_RAD;
    rotacionX   = pitchReposo;

    canvas.addEventListener('pointerdown',   onPointerDown);
    canvas.addEventListener('pointermove',   onPointerMove);
    canvas.addEventListener('pointerup',     onPointerUp);
    canvas.addEventListener('pointercancel', onPointerUp);

    canvas.addEventListener('touchstart', function (e) {
      if (e.touches.length === 1) e.preventDefault();
    }, { passive: false });
  }

  function onPointerDown(e) {
    arrastrando = true;
    inicioX = e.clientX;
    inicioY = e.clientY;
    ultimoX = e.clientX;
    ultimoY = e.clientY;
    velocidadY = 0;
    velocidadX = 0;

    if (canvas.setPointerCapture) {
      try { canvas.setPointerCapture(e.pointerId); } catch (err) {}
    }
  }

  function onPointerMove(e) {
    if (!arrastrando) return;

    var dx = e.clientX - ultimoX;
    var dy = e.clientY - ultimoY;

    velocidadY = dx * SENSIBILIDAD;
    velocidadX = dy * SENSIBILIDAD;

    rotacionY += velocidadY;
    rotacionX = Math.max(pitchMin, Math.min(pitchMax, rotacionX + velocidadX));

    ultimoX = e.clientX;
    ultimoY = e.clientY;
  }

  function onPointerUp(e) {
    if (!arrastrando) return;
    arrastrando = false;

    var dx = Math.abs(e.clientX - inicioX);
    var dy = Math.abs(e.clientY - inicioY);

    if (dx < TAP_UMBRAL && dy < TAP_UMBRAL) {
      verificarTapFlor(e.clientX, e.clientY);
    }
  }

  function verificarTapFlor(tapX, tapY) {
    if (!callbackFrase || centrosFlores.length === 0) return;

    var rect = canvas.getBoundingClientRect();
    var x = tapX - rect.left;
    var y = tapY - rect.top;

    var umbral = Math.max(36, Math.min(68, window.innerWidth * 0.12));
    var mejorDist = umbral;
    var mejorIdx  = -1;

    for (var i = 0; i < centrosFlores.length; i++) {
      var fc = centrosFlores[i];
      var ddx = x - fc.sx;
      var ddy = y - fc.sy;
      var dist = Math.sqrt(ddx * ddx + ddy * ddy);

      if (dist < mejorDist) {
        mejorDist = dist;
        mejorIdx  = i;
      }
    }

    if (mejorIdx >= 0) {
      var florIdx = centrosFlores[mejorIdx].indice !== undefined ? centrosFlores[mejorIdx].indice : mejorIdx;
      callbackFrase(florIdx, centrosFlores[mejorIdx]);
    }
  }

  function actualizar(dt, sinMovimiento) {
    if (arrastrando) return;

    if (Math.abs(velocidadY) > INERCIA_MIN) {
      rotacionY += velocidadY;
      velocidadY *= FRICCION;
    } else if (!sinMovimiento) {
      rotacionY += (Ramo.CONFIG.velocidad.rotacionAuto || 0.14) * dt;
    }

    if (Math.abs(velocidadX) > INERCIA_MIN) {
      rotacionX += velocidadX;
      velocidadX *= 0.86;
      rotacionX = Math.max(pitchMin, Math.min(pitchMax, rotacionX));
    } else if (Math.abs(rotacionX - pitchReposo) > 0.0005) {
      var factorEased = 1 - Math.exp(-3.2 * dt);
      rotacionX += (pitchReposo - rotacionX) * factorEased;
    } else {
      rotacionX = pitchReposo;
    }
  }

  function getRotacion() {
    return { y: rotacionY, x: rotacionX };
  }

  function setCentrosFlores(centros) {
    centrosFlores = centros;
  }

  return {
    inicializar: inicializar,
    actualizar: actualizar,
    getRotacion: getRotacion,
    setCentrosFlores: setCentrosFlores
  };
})();
