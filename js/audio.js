/**
 * audio.js — Música de fondo con botón de silencio
 *
 * La canción suena en bucle a volumen medio. El botón NO pausa la música:
 * solo la silencia / la vuelve a activar, para quien prefiera no escucharla.
 *
 * Respeta las políticas de autoplay: la reproducción se inicia tras el
 * primer gesto del usuario (el tap en la pantalla de inicio).
 */
window.Ramo = window.Ramo || {};

Ramo.Audio = (function () {
  'use strict';

  var VOLUMEN_MEDIO = 0.45; // ni alto ni tan bajo

  var audio = null;
  var boton = null;
  var silenciado = false;

  /**
   * Crea el elemento de audio y conecta el botón
   */
  function inicializar() {
    audio = new Audio(encodeURI(Ramo.CONFIG.audioSrc));
    audio.loop = true;
    audio.volume = VOLUMEN_MEDIO;
    audio.preload = 'auto';

    boton = document.getElementById('btn-audio');
    if (boton) {
      boton.addEventListener('click', alternarSilencio);

      // Si el archivo no existe o falla, ocultamos el botón
      audio.addEventListener('error', function () {
        boton.style.display = 'none';
      });

      actualizarBoton();
    }
  }

  /**
   * Alterna entre silenciado y con sonido (sin detener la reproducción)
   */
  function alternarSilencio() {
    if (!audio) return;
    silenciado = !silenciado;
    audio.muted = silenciado;
    actualizarBoton();
  }

  /**
   * Sincroniza el estado visual y accesible del botón
   */
  function actualizarBoton() {
    if (!boton) return;
    boton.classList.toggle('silenciado', silenciado);
    boton.setAttribute('aria-pressed', String(silenciado));

    var etiqueta = silenciado ? 'Activar sonido' : 'Silenciar música';
    boton.setAttribute('aria-label', etiqueta);
    boton.setAttribute('title', etiqueta);
  }

  /**
   * Intenta reproducir (se llama tras el primer gesto del usuario)
   */
  function intentarReproducir() {
    if (!audio || !audio.paused) return;

    audio.play().then(function () {
      if (boton) boton.classList.add('reproduciendo');
    }).catch(function () {
      // El navegador bloqueó la reproducción; el botón sigue disponible
    });
  }

  return {
    inicializar: inicializar,
    alternarSilencio: alternarSilencio,
    intentarReproducir: intentarReproducir,
  };
})();
