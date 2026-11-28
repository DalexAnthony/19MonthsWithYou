/**
 * main.js — Arranque y orquestación del regalo de aniversario
 *
 * Flujo:
 *   1. Pantalla inicial "Toca para empezar".
 *   2. Cálculo de Bounding Box para encuadre exacto en cualquier pantalla.
 *   3. La mano sube desde abajo entregando el ramo envuelto.
 *   4. Las flores se abren una a una dentro del ramo.
 *   5. Aparece la carta de papel crema escrita a mano (efecto pluma) y su firma final.
 */
window.Ramo = window.Ramo || {};

Ramo.Main = (function () {
  'use strict';

  var canvas = null;
  var puntos = [];
  var tiempoPrevio = 0;
  var animando = false;
  var reduccionMovimiento = false;

  // Elementos DOM
  var pantallaInicio   = null;
  var contenedorFinal  = null;
  var textoFinalFirma  = null;
  var toastFrase       = null;
  var toastTimeout     = null;

  function iniciar() {
    canvas = document.getElementById('canvas-ramo');
    pantallaInicio   = document.getElementById('pantalla-inicio');
    contenedorFinal  = document.getElementById('mensaje-final');
    textoFinalFirma  = document.getElementById('final-firma');
    toastFrase       = document.getElementById('toast-frase');

    var mql = window.matchMedia('(prefers-reduced-motion: reduce)');
    reduccionMovimiento = mql && mql.matches;

    if (textoFinalFirma) {
      textoFinalFirma.textContent = Ramo.CONFIG.miNombre;
    }

    Ramo.Renderer.inicializar(canvas);
    Ramo.Renderer.setSinMovimiento(reduccionMovimiento);
    Ramo.Animation.inicializar();
    Ramo.Audio.inicializar();

    // Generar geometría 3D completa
    puntos = Ramo.Plant.generarRamo();

    // Calcular Bounding Box para encuadrar con margen >= 12% en cualquier dispositivo
    Ramo.Renderer.calcularBoundingBox(puntos);

    Ramo.Interaction.inicializar(canvas, onFlorTocada);

    Ramo.Typewriter.inicializar(function () {
      mostrarMensajeFinal();
    });

    pantallaInicio.addEventListener('click', comenzarExperiencia);
    pantallaInicio.addEventListener('touchstart', comenzarExperiencia, { passive: true });
  }

  function comenzarExperiencia() {
    pantallaInicio.removeEventListener('click', comenzarExperiencia);
    pantallaInicio.removeEventListener('touchstart', comenzarExperiencia);

    pantallaInicio.classList.add('oculto');
    setTimeout(function () {
      pantallaInicio.style.display = 'none';
    }, 600);

    Ramo.Audio.intentarReproducir();

    animando = true;
    tiempoPrevio = performance.now();
    requestAnimationFrame(bucle);

    if (reduccionMovimiento) {
      Ramo.Animation.setProgreso(1);
      Ramo.Typewriter.iniciar();
    } else {
      Ramo.Animation.iniciarCrecimiento(function () {
        Ramo.Typewriter.iniciar();
      });
    }
  }

  function mostrarMensajeFinal() {
    if (!contenedorFinal) return;
    contenedorFinal.classList.remove('oculto');
    void contenedorFinal.offsetWidth;
    contenedorFinal.classList.add('visible');

    var carta = document.getElementById('carta-papel');
    if (carta && carta.scrollHeight > carta.clientHeight) {
      carta.scrollTop = carta.scrollHeight;
    }

    if (Ramo.Renderer && Ramo.Renderer.activarDestelloFinal) {
      Ramo.Renderer.activarDestelloFinal();
    }
  }

  function onFlorTocada(indiceFlor) {
    var frases = Ramo.CONFIG.frases;
    if (!frases || frases.length === 0 || !toastFrase) return;

    var frase = frases[indiceFlor % frases.length];
    toastFrase.textContent = frase;
    toastFrase.classList.remove('visible');
    void toastFrase.offsetWidth;
    toastFrase.classList.add('visible');

    if (toastTimeout) clearTimeout(toastTimeout);
    toastTimeout = setTimeout(function () {
      toastFrase.classList.remove('visible');
    }, 3600);
  }

  function bucle(timestamp) {
    if (!animando) return;

    var dt = (timestamp - tiempoPrevio) * 0.001;
    if (dt > 0.1) dt = 0.1;
    tiempoPrevio = timestamp;

    Ramo.Animation.actualizar(timestamp);
    Ramo.Interaction.actualizar(dt, reduccionMovimiento);

    var rotacion       = Ramo.Interaction.getRotacion();
    var progresoFlores = Ramo.Animation.obtenerProgreso();
    var swayFn         = reduccionMovimiento ? null : Ramo.Animation.balanceo;

    var centrosFlores = Ramo.Renderer.renderizar(
      puntos,
      null,
      rotacion.y,
      rotacion.x,
      progresoFlores,
      swayFn,
      timestamp
    );

    Ramo.Interaction.setCentrosFlores(centrosFlores);

    requestAnimationFrame(bucle);
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', iniciar);
  } else {
    iniciar();
  }

  return {
    iniciar: iniciar
  };
})();
