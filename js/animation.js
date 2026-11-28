/**
 * animation.js — Animación de crecimiento desde la base y balanceo suave
 *
 * 1. Crecimiento continuo (0 → 1) con easing suave:
 *    - Tallos, papel kraft y listón crecen desde la base.
 *    - Follaje verde oscuro se despliega entre las flores.
 *    - Cada lirio brota como capullo y se abre progresivamente uno tras otro.
 * 2. Al completarse, queda balanceo leve y rotación lenta.
 */
window.Ramo = window.Ramo || {};

Ramo.Animation = (function () {
  'use strict';

  var progreso     = 0;
  var duracion     = 7500;
  var tiempoInicio = 0;
  var creciendo    = false;
  var callbackFin  = null;

  var amplitudBalanceo = 2.6;

  function inicializar() {
    var v = Ramo.CONFIG.velocidad;
    duracion         = v.crecimiento || 7500;
    amplitudBalanceo = v.balanceo    || 2.6;
  }

  function iniciarCrecimiento(onFinish) {
    progreso     = 0;
    creciendo    = true;
    tiempoInicio = performance.now();
    callbackFin  = onFinish;
  }

  function setProgreso(valor) {
    progreso  = valor;
    creciendo = false;
  }

  function actualizar(tiempoActual) {
    if (!creciendo) return;

    var elapsed = tiempoActual - tiempoInicio;
    var lineal  = Math.min(1, elapsed / duracion);

    // Easing continuo suave (easeInOutSine)
    progreso = -(Math.cos(Math.PI * lineal) - 1) / 2;

    if (lineal >= 1) {
      progreso = 1;
      creciendo = false;
      if (callbackFin) callbackFin();
    }
  }

  function balanceo(punto, tiempo) {
    var t = tiempo * 0.0012;
    var factorAltura = Math.max(0, Math.min(1, ((punto.y || 0) + 30) / 170));
    var faseP = (punto.indiceFlor !== undefined ? punto.indiceFlor : 0) * 1.4;

    return {
      x: amplitudBalanceo * factorAltura * Math.sin(t + faseP),
      z: amplitudBalanceo * factorAltura * Math.cos(t * 0.8 + faseP)
    };
  }

  function obtenerProgreso() { return progreso; }
  function obtenerPetalos()  { return null; }

  return {
    inicializar: inicializar,
    iniciarCrecimiento: iniciarCrecimiento,
    setProgreso: setProgreso,
    actualizar: actualizar,
    balanceo: balanceo,
    obtenerProgreso: obtenerProgreso,
    obtenerPetalos: obtenerPetalos
  };
})();
