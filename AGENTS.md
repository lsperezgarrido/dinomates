# AGENTS.md — DinoMates

Juego educativo de matemáticas y dinosaurios para un niño de 4 años que **aún no lee**, pero cuenta hasta 9999,
suma con dos cifras y le gustan mucho los dinosaurios (su favorito es el Mosasaurus). Se usa como **PWA instalada
en un móvil Android**. Todo el texto de la interfaz y de la voz está en **español de España**.

## Comandos
- `npm install`
- `npm run dev` — servidor de desarrollo
- `npm run build` — `tsc` + Vite; genera la PWA en `dist/` (service worker y manifiesto con `vite-plugin-pwa`)
- `npx vite build --mode single` — un único HTML en `dist-single/index.html` (sin PWA); útil para probar con
  Playwright abriendo `file://…/dist-single/index.html`
- No hay tests automáticos ni linter (Playwright está instalado como dependencia de desarrollo para las revisiones
  manuales). Antes de dar algo por hecho: `npx tsc --noEmit` y recorrer la pantalla afectada en un viewport de móvil
  (por ejemplo 360×680) con Playwright, mirando capturas y errores de consola.

## Estructura (`src/`)
| Archivo | Contenido |
|---|---|
| `main.ts` | Inicio, mapa de niveles de cuentas, partida de cuentas, álbum, ficha, zona de padres, grabación de voz |
| `games.ts` | Menú 🎮 y todos los juegos (motor de burbujas, motor de rascar, memoria, reloj, fósiles, cuidar al dino…) |
| `questions.ts` | Generadores de las cuentas por nivel (`LEVELS`), `options()`, `rnd()`, `shuffle()` |
| `help.ts` | Ayudas visuales de las cuentas (huevos, bloques de 10, saltos, centenas) |
| `dino.ts` | Los animales: arte SVG, datos (`SPECIES`), complementos (`ACCESSORIES`), `dino()` y `wear()` |
| `arena.ts` | Escenario donde el niño arrastra a su animal con el dedo hasta una burbuja |
| `rewards.ts` | Pantalla de premio (nace un animal o se gana un complemento) y merienda para contar de 1 en 1, 2, 5, 10 o 100 |
| `core.ts` | Estado global (`state.p`), `screen()`, `tap()`, `el()`, `later()`, `nav`, botón atrás del móvil |
| `audio.ts` | Voz del navegador (`say`), grabaciones de casa (`cheer`), tonos y sonidos sintéticos |
| `store.ts` | Progreso en `localStorage` (clave `dinomates-v1`) |
| `style.css` | Todos los estilos |

## Reglas de diseño (no romper)
- **Sin lectura obligatoria.** Cada pregunta se dice en voz alta y se apoya en dibujos o números. El texto en
  pantalla es opcional (los números sí los lee).
- **Sin cronómetros, vidas ni "game over".** Si falla, se anima y se muestra una ayuda (💡). Una ronda son 5 preguntas.
- **Botones grandes** (mínimo ~60 px) y manejo táctil; nada de teclado.
- **Sin anuncios, enlaces externos ni compras.** Todo funciona sin conexión.
- Cada ronda terminada da un premio y una merienda. Mientras queden animales, el premio es uno nuevo
  (`state.p.stickers++` en `rewards.ts`); el primero (Mosasaurus) viene de regalo y hay 110 en total. Con la colección
  completa, el premio pasa a ser uno de los 8 complementos extra (`state.p.gear++`): segunda colección para que el
  premio no se agote.
- Los juegos suben de nivel solos: `state.p.gl[id]` sube cuando acierta 4 de 5 a la primera. Los padres pueden
  verlo y ajustarlo juego a juego en la zona de padres (tabla "Niveles de los juegos").
- Tono infantil: nada de iconos "serios" (se cambió la balanza ⚖️ por un elefante 🐘).

## Cómo se añade…
**Un animal** (`dino.ts`): añadir una entrada a `EXTRA` (o `BASE`) con `name`, `habitat`, `meat` y `art`, y **la fila
correspondiente en el mismo orden en `META`**: `[tamaño en m, curiosidad, [x, y] del ojo, nombre de color o '', color hex]`.
El ojo se usa para colocar los complementos. Opcional: `OMNI` (dieta variada, no se pregunta "¿qué come?") y
`WING` (medida con alas abiertas, no entra en "cuántos caben"). Los rugidos van en `ROARS` de `audio.ts`, por
posición: los 43 primeros son propios de cada especie; el resto se genera automáticamente hasta 120 para que
`roar(i)` nunca dé la vuelta. Si añades un animal **con su rugido propio**, pon su fila en `ROARS` en su posición y
sube el límite del bucle o quítalo cuando ya no falten filas. Dibujar mirando a la **derecha** en un `viewBox` de 200×150 y revisar el resultado renderizado,
no solo el código. Los tamaños son enteros y aproximados. El total actual es de 110 animales, y `BASE` + `EXTRA` y
`META` deben seguir teniendo la misma longitud.

**Un juego con burbujas** (`games.ts`): escribir `(lvl) => Round` y añadirlo a `GAMES` con `levels`. `Round` lleva
`key` (identificador para no repetir la misma pregunta seguida), `say`, `board` (HTML), `opts` (`{html, ok, say?}`), y
opcionalmente `help`, `after`, `setup`, `thanks`. El motor `runQuiz` ya gestiona fallos, ayuda, premio y subida de
nivel. Para rascar tierra, usar `runScratch` + `dirt()`; los juegos con pantalla propia (memoria, reloj, fósiles,
cuidar) llevan `start`. Los juegos con `start` no usan `state.p.gl` automáticamente: si tienen niveles, los suben
ellos con `bump(id, max)`.
Al añadir un juego, añadirlo también al conjunto correspondiente de `CATS` en `games.ts` (si no, solo aparecerá
en la categoría 🌟 Todos): 🦕 dinos, 🔢 números, 🔤 letras, ⛏️ rascar o 🎨 libre.

**Un nivel de cuentas** (`questions.ts`): **añadir siempre al final** de `LEVELS`. El progreso guardado usa la posición
del nivel; reordenar rompe el avance de quien ya juega. Ahora hay 17 niveles, y `unlocked` guarda cuántos hay
desbloqueados (empieza en 1), así que subir el total no rompe partidas antiguas.

## Trampas conocidas
- **El nombre de clase de `screen('nombre', …)` se aplica a `<main id="app">`.** Si coincide con una clase interior
  (pasó con `dig`), los estilos se pisan. Por eso la pantalla de fósiles se llama `digging`.
- **Progreso guardado:** `store.ts` fusiona lo guardado con los valores por defecto, así que se pueden añadir campos
  nuevos sin romper datos antiguos. No cambiar el significado de los existentes ni la clave `dinomates-v1`.
- **Copia de seguridad:** la zona de padres exporta `state.p` como JSON descargable y permite importarlo desde archivo o
  texto. Al importar se fusiona con `reset()`, se pasa por `migrate()`, se pide confirmación y, si `save()` falla, se
  recupera el progreso anterior.
- **Botón atrás de Android:** `core.ts` mete una entrada en el historial al salir del inicio y, al pulsar atrás, hace clic
  en `.back` (o `.next` en el premio). Toda pantalla nueva que no sea el inicio debe tener un `.back`.
- **Zona de padres:** se abre manteniendo pulsado ⚙️ 2 s en el inicio, **o tocándolo 5 veces seguidas** (salida
  alternativa por si el long-press falla en algún móvil). El engranaje va en el flujo, a ~40-50 px del borde:
  pegado al borde inferior Android se lo queda la barra de gestos y el toque nunca llega al navegador.
- **Voz:** usa `speechSynthesis` con la voz del móvil y el tono subido (parámetro de padres). Cada `say()` cancela
  la anterior. En escritorio sin voces en español no suena nada: no es un fallo.
- **`later()` en vez de `setTimeout`** para pasar de pregunta: `screen()` cancela los temporizadores al cambiar de pantalla.
- **Arrastrar con `setPointerCapture`:** `document.elementFromPoint` puede devolver el propio elemento arrastrado, no el
  destino. Para soltar en una sala o hueco, comprobar la geometría con `getBoundingClientRect` (o desactivar
  `pointer-events` mientras se arrastra). Pasó en Museo y Esqueleto.
- **Memoria de colores:** cada color debe decirse en voz alta además de iluminarse; solo iluminar es confuso.
- **Rimas:** las opciones van solo con dibujo, sin texto, y la voz enumera las opciones antes de elegir.
- **Mi nombre:** si `childName` está vacío, pedir el nombre en la propia pantalla antes de empezar; no usar "Dino".
- **Héroe personalizado:** `state.p.heroCustom` guarda el id del dino creado con el que se juega; `heroSvg()`,
  `heroName()`, `heroMeat()` y `heroIndex()` de `core.ts` resuelven ambos casos (especie o creado, con índice -1).
  Elegir una especie en el álbum pone `heroCustom = null`.
- **Botón de ayuda:** todos los 💡 usan `.hint hint2`, viven fuera de `.arena` y se alinean a la derecha. No volver
  a meterlos dentro del arena ni crear variantes nuevas.
- **Rompecabezas:** el arte se recorta a su `getBBox` y el grid usa `--rows` con proporción dinámica; así las piezas
  de las esquinas no salen casi vacías.
- **Crea tu dino:** `state.p.custom` es un array de `CustomDino` (`id`, `name`, `head`, `body`, `tail`, `color`,
  `pattern`, `extra`, `eyes`). `migrate()` convierte el dino único de versiones anteriores. El editor guarda hasta
  12 dinos; cada tarjeta de la galería y cada ficha del álbum permiten editar el suyo. El preview queda fijo arriba y
  las opciones van en `.create-scroll`; no volver a hacer el preview sticky dentro del scroll.
- **Rondas en juegos con `start`:** al completar una pregunta hay que incrementar `n` (`if (++n < ROUND) …`). Usar
  `n + 1` sin actualizar `n` repite la primera ronda y nunca sube de nivel; pasó en Laberintos y otros juegos.
- **Rugidos:** los sonidos son sintéticos e inventados y **no se parecen a los reales**; el juego "Rugidos" se retiró porque
  confundía al niño. Siguen sonando en la ficha, el premio y los fósiles. No presentarlos como sonidos reales.
- **Exactitud:** Mosasaurus, Plesiosaurio, Pteranodon, Megalodón, Dimetrodon, Mamut y otros no son dinosaurios; las fichas
  lo dicen cuando procede. Mantener las curiosidades verificables y cortas.
- **Sin descargas externas:** el entorno de desarrollo habitual no permite bajar imágenes o sonidos; todo es SVG, emoji,
  CSS y Web Audio propios.
- Los emojis nuevos (🪺 🪨 🦣) requieren un móvil reciente.

## Publicar
Subir `dist/` a un alojamiento con HTTPS (Netlify, Cloudflare Pages, GitHub Pages) en la **misma dirección** para
conservar el progreso (el `localStorage` depende del origen). Tras actualizar, cerrar la app del móvil y abrirla
dos veces (el service worker se activa en la segunda).

## Pendiente / ideas
- Probar en un móvil real: tacto, voz, micrófono y la instalación de la PWA.
- Sonidos o voz grabados en casa para sustituir a los sintéticos (la zona de padres ya graba hasta 3 felicitaciones).
- Más juegos de rascar y más complementos si se agotan los 8 (reloj y esqueleto ya están).
- Primera tanda ya añadida: construir números con bloques, cuenta atrás del volcán, saltos de 2/5/10, adivina mi número,
  partes iguales, calendario, horas que pasan, simetría y gráficos sencillos.
- Segunda tanda ya añadida: rompecabezas, esqueleto, incubadora, línea del tiempo, comparaciones con niños/coches/autobuses,
  cadena alimentaria, mapa y crea tu dino (se guarda en el álbum).
- Tercera tanda ya añadida: trazar números y letras con el dedo, reconocer y trazar su nombre, palmas y sílabas,
  y rimas con dibujo. El nombre del niño se escribe en la zona de padres.
- Cuarta tanda ya añadida: aventura de islas, misión del día, museo, tienda con monedas, dino que crece,
  colorear, laberintos, memoria de colores y modo dos jugadores.
- Quinta tanda ya añadida: informe de juegos y niveles sugeridos en la zona de padres, y límite de tiempo suave
  con el dino durmiéndose.
- Ideas pendientes: subitizar cantidades (dados), emociones con contexto y un juego de espacio (arriba/abajo, dentro/fuera).
