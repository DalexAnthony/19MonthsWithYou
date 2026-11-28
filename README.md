# 💐 Ramo de Flores ASCII 3D — Regalo de Aniversario

Una experiencia web interactiva y romántica hecha con **HTML5 Canvas, CSS y JavaScript Vanilla puro**, sin frameworks ni dependencias pesadas. Diseñada para verse increíble tanto en teléfonos móviles como en computadoras.

---

## ✨ Características

- **Render 3D en ASCII procedural:** Tallos, hojas y flores generados matemáticamente con curvas paramétricas, espirales de ángulo áureo (Fibonacci) y nubes de puntos 3D.
- **Animación de crecimiento orgánico:** Los tallos brotan desde la base, las hojas se despliegan y las flores se abren una por una (una por cada mes juntos).
- **Física de brisa y pétalos flotantes:** Balanceo suave y partículas que caen lentamente.
- **Interacción táctil y mouse:** Arrastra libremente para rotar el ramo en 3D con inercia. Toca cualquier flor para descubrir un recuerdo o frase especial.
- **Poema con efecto máquina de escribir (Typewriter):** Aparece verso por verso con cursor parpadeante.
- **Contador en vivo:** Calcula con exactitud los meses, días, horas, minutos y segundos transcurridos desde que comenzó su historia de amor.
- **Música de fondo opcional:** Botón toggle discreto preparado para reproducir tu canción favorita.
- **Accesibilidad:** Respeta `prefers-reduced-motion`.

---

## 📁 Estructura del Proyecto

```text
/ramo-ascii
├── index.html              # Página web principal
├── README.md               # Esta guía
├── css/
│   └── styles.css          # Estilos visuales, tipografías y soporte responsive
├── js/
│   ├── config.js           # ⚙️ ¡AQUÍ PERSONALIZAS TODO! (Nombres, fechas, poema...)
│   ├── plant.js            # Geometría procedural 3D (tallos, hojas, flores)
│   ├── renderer.js         # Proyección en perspectiva 3D, z-sorting y dibujo en canvas
│   ├── animation.js        # Crecimiento, balanceo por brisa y pétalos
│   ├── interaction.js      # Rotación con arrastre táctil/mouse y detección de flores
│   ├── typewriter.js       # Efecto de escritura letra por letra para el poema
│   ├── counter.js          # Contador en tiempo real
│   ├── audio.js            # Controlador de música de fondo
│   └── main.js             # Orquestación de escenas y bucle a 60 fps
└── assets/
    └── musica.mp3          # (Opcional) Coloca aquí tu archivo de música
```

---

## 🛠️ ¿Cómo personalizar el regalo?

Solo necesitas editar el archivo **`js/config.js`** en un bloc de notas o editor de código:

### 1. Datos personales y fecha
```javascript
nombre: 'Valentina',            // El nombre de tu novia
miNombre: 'Mateo',              // Tu nombre
fechaInicio: '2024-05-18',      // Fecha de inicio (AAAA-MM-DD)
meses: 6,                       // Número de meses (se generará 1 flor por mes)
```

### 2. Poema
Escribe los versos que desees en el array `poema`. Usa `''` para dejar renglones en blanco:
```javascript
poema: [
  'Desde aquel primer café juntos,',
  'supe que mi lugar estaba contigo.',
  '',
  'Cada sonrisa tuya me llena el alma,',
  'y cada mes a tu lado es un regalo.',
  '',
  'Gracias por estos meses maravillosos.',
  'Te amo con todo mi corazón.'
],
```

### 3. Frases o recuerdos al tocar las flores
Puedes colocar chistes internos, fechas o recuerdos especiales:
```javascript
frases: [
  '¿Recuerdas nuestra primera salida juntos? 💕',
  'Amo cuando te ríes de mis malos chistes 🌸',
  'Eres mi persona favorita en todo el universo ✨',
  'Gracias por cada abrazo cuando más lo necesité 🌺',
  'Siempre serás mi mejor coincidencia 💐',
  'Te amo hoy más que ayer y menos que mañana 🌹'
],
```

### 4. Colores de las flores
Puedes modificar los colores hexadecimales en `colores.flores`:
```javascript
flores: [
  { primario: '#cc1133', secundario: '#ff5577' }, // Rosas rojas
  { primario: '#ddaa00', secundario: '#ffdd44' }, // Girasoles amarillos
  { primario: '#ee6699', secundario: '#ffaacc' }, // Rosas pastel
]
```

### 5. Agregar música de fondo (opcional)
Copia tu archivo de música favorito en formato `.mp3` dentro de la carpeta `assets/` y renómbralo a:
```text
assets/musica.mp3
```
*(Si no colocas música, el botón no interferirá ni causará errores).*

---

## 🚀 Cómo probarlo en tu computadora

Simplemente haz **doble clic en `index.html`** para abrirlo en tu navegador favorito (Chrome, Edge, Safari, Firefox).

---

## 🌐 Cómo publicarlo GRATIS en Internet

Para que tu novia pueda abrirlo desde su celular mediante un enlace, utiliza cualquiera de estos métodos gratuitos:

### Opción A: Netlify Drop (La más fácil y rápida — 1 minuto)
1. Entra a [https://app.netlify.com/drop](https://app.netlify.com/drop).
2. Si te pide crear cuenta, inicia sesión con Google o GitHub.
3. Arrastra la carpeta completa `ramo-ascii` al recuadro en la pantalla.
4. ¡Listo! Te dará un enlace web instantáneo (ej. `https://mi-ramo-amor.netlify.app`).

### Opción B: GitHub Pages
1. Sube los archivos a un repositorio en GitHub.
2. Ve a **Settings** > **Pages**.
3. En **Branch**, selecciona `main` o `master` y la carpeta `/ (root)`, luego pulsa **Save**.
4. En 1-2 minutos tendrás un enlace público (ej. `https://tu-usuario.github.io/ramo-ascii`).

---

## 💌 Cómo enviárselo por WhatsApp

Una vez que tengas tu enlace publicado (por ejemplo en Netlify), cópialo y envíaselo con un mensaje tierno:

> *"Hola mi amor ❤️ Te preparé un pequeño detalle hecho con mucho cariño. Abre este enlace desde tu celular, toca la pantalla y sube un poco el volumen: [TU ENLACE AQUÍ] 💐✨"*
