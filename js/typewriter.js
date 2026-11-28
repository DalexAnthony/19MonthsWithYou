/**
 * typewriter.js — Efecto de pluma escribiendo sobre carta de papel
 *
 * Escribe el poema verso por verso sin cursor parpadeante de terminal.
 * Cada letra aparece suavemente como si se escribiera a mano.
 */
window.Ramo = window.Ramo || {};

Ramo.Typewriter = (function () {
  'use strict';

  var elemento    = null;
  var contenedorCarta = null;
  var lineas      = [];
  var velocidad   = 42;
  var lineaActual = 0;
  var charActual  = 0;
  var timer       = null;
  var callbackFin = null;

  function inicializar(onFinish) {
    elemento        = document.getElementById('poema-texto');
    contenedorCarta = document.getElementById('carta-papel');
    lineas          = Ramo.CONFIG.poema;
    velocidad       = Ramo.CONFIG.velocidad.escritura || 42;
    callbackFin     = onFinish || null;
  }

  function iniciar() {
    if (!elemento) return;
    elemento.innerHTML = '';

    if (contenedorCarta) {
      contenedorCarta.classList.remove('oculto');
      void contenedorCarta.offsetWidth;
      contenedorCarta.classList.add('visible');
    }

    lineaActual = 0;
    charActual  = 0;

    // Pequeña pausa para que se despliegue el papel antes de escribir
    timer = setTimeout(escribir, 450);
  }

  function escribir() {
    if (lineaActual >= lineas.length) {
      if (callbackFin) callbackFin();
      return;
    }

    var linea = lineas[lineaActual];

    if (linea === '') {
      var br = document.createElement('p');
      br.className = 'linea-carta separador';
      br.innerHTML = '&nbsp;';
      elemento.appendChild(br);
      lineaActual++;
      charActual = 0;
      timer = setTimeout(escribir, velocidad * 3);
      return;
    }

    if (charActual === 0) {
      var p = document.createElement('p');
      p.className = 'linea-carta';
      elemento.appendChild(p);
    }

    var parrafo = elemento.lastElementChild;

    if (charActual < linea.length) {
      parrafo.textContent = linea.substring(0, charActual + 1);
      charActual++;

      // Auto-scroll suave siguiendo el verso actual
      if (contenedorCarta && contenedorCarta.scrollHeight > contenedorCarta.clientHeight) {
        if (contenedorCarta.scrollTo) {
          contenedorCarta.scrollTo({ top: contenedorCarta.scrollHeight, behavior: 'smooth' });
        } else {
          contenedorCarta.scrollTop = contenedorCarta.scrollHeight;
        }
      }

      var delay = velocidad + (Math.random() - 0.5) * 18;
      timer = setTimeout(escribir, delay);
    } else {
      lineaActual++;
      charActual = 0;
      timer = setTimeout(escribir, velocidad * 5);
    }
  }

  function detener() {
    if (timer) { clearTimeout(timer); timer = null; }
  }

  return {
    inicializar: inicializar,
    iniciar: iniciar,
    detener: detener
  };
})();
