/**
 * counter.js — Contador discreto en una línea simple
 *
 * Calcula el tiempo transcurrido desde la fecha de inicio:
 * "Llevamos X meses y Y días juntos"
 */
window.Ramo = window.Ramo || {};

Ramo.Counter = (function () {
  'use strict';

  var elemento = null;
  var fechaInicio = null;
  var intervalo = null;

  function inicializar() {
    elemento = document.getElementById('contador');
    fechaInicio = new Date(Ramo.CONFIG.fechaInicio + 'T00:00:00');
  }

  function iniciar() {
    if (!elemento || !fechaInicio) return;
    actualizar();
    intervalo = setInterval(actualizar, 60000); // Cada minuto es suficiente sin segundos
  }

  function actualizar() {
    var ahora = new Date();
    var diff = ahora - fechaInicio;
    if (diff < 0) { elemento.textContent = ''; return; }

    var meses = calcularMeses(fechaInicio, ahora);
    var ref = new Date(fechaInicio.getTime());
    ref.setMonth(ref.getMonth() + meses);

    var restante = ahora - ref;
    if (restante < 0) {
      meses--;
      ref = new Date(fechaInicio.getTime());
      ref.setMonth(ref.getMonth() + meses);
      restante = ahora - ref;
    }

    var dias = Math.floor(restante / 86400000);
    var textoMeses = meses + (meses === 1 ? ' mes' : ' meses');
    var textoDias  = dias  + (dias  === 1 ? ' día' : ' días');

    if (dias > 0) {
      elemento.textContent = 'Llevamos ' + textoMeses + ' y ' + textoDias + ' juntos';
    } else {
      elemento.textContent = 'Llevamos ' + textoMeses + ' juntos';
    }
  }

  function calcularMeses(desde, hasta) {
    var m = (hasta.getFullYear() - desde.getFullYear()) * 12;
    m += hasta.getMonth() - desde.getMonth();
    if (hasta.getDate() < desde.getDate()) m--;
    return Math.max(0, m);
  }

  function detener() {
    if (intervalo) { clearInterval(intervalo); intervalo = null; }
  }

  return {
    inicializar: inicializar,
    iniciar: iniciar,
    detener: detener
  };
})();
