# DinoMates 🦕

<p align="center">
  <img src="https://raw.githubusercontent.com/lsperezgarrido/dinomates/main/icon.svg" alt="Icono de DinoMates" width="160">
</p>

Juego educativo de cuentas y dinosaurios para el móvil, pensado para un niño que **aún no lee**:
cada pregunta se dice en voz alta y se apoya en dibujos o números.

**▶ Jugar ahora: https://lsperezgarrido.github.io/dinomates/**

- 🧮 **17 niveles de cuentas**, desde contar huevos hasta sumas y restas con dos cifras.
- 🎮 **52 minijuegos**: dinosaurios, números, letras, rascar fósiles y juego libre.
- 🌅 **Pantalla Hoy** con tres juegos recomendados cada día, para no tener que elegir entre 52.
- 🦖 **110 animales** coleccionables con su ficha, su curiosidad y su rugido, más complementos y dinos creados por el niño.
- 📈 Dificultad adaptativa: el nivel sube si acierta y baja solo si se atasca, sin cronómetros, vidas ni "game over".
- 🔊 Voz en español, silencio rápido y volumen ajustable; zona de padres con informe, niveles, límite de tiempo suave y copia de seguridad del progreso.
- 📴 PWA instalable que funciona **sin conexión**, sin cuentas, sin anuncios y sin compras. El progreso se guarda solo en el móvil.

## Cómo está organizado este repositorio
- Rama **`source`**: el código fuente (TypeScript + Vite) y este README.
- Rama **`main`**: la versión compilada (`dist/`) que publica GitHub Pages en la dirección de arriba, más este README para que se vea en la portada del repositorio. Al actualizar el README hay que subirlo a las dos ramas.

El progreso depende de la dirección (origen) donde se publica: hay que mantener siempre la misma para no perderlo.

## Probar en el ordenador

    npm install
    npm run dev

Para comprobar que ningún generador da preguntas imposibles (una única respuesta
correcta, sin opciones repetidas) y que la copia de seguridad se sanea bien:

    npm test

## Publicar e instalar en el móvil
1. `npm run build` (genera la PWA en `dist/`).
2. Sube el contenido de `dist/` a la rama `main` de este repositorio (es lo que sirve GitHub Pages),
   conservando el `README.md` de la raíz, y el código fuente a la rama `source`.
3. Abre la dirección en el móvil:
   - Android (Chrome): menú ⋮ > Instalar aplicación / Añadir a pantalla de inicio.
   - iPhone (Safari): Compartir > Añadir a pantalla de inicio.

## Sonido
El botón 🔊 de la pantalla de inicio silencia todo al momento (voz, melodías y rugidos) y lo vuelve a
activar. En la zona de padres se puede ajustar además el volumen.

## Zona de padres
En la pantalla de inicio, mantén pulsado ⚙️ durante 2 segundos (o toca el engranaje 5 veces seguidas). Desde ahí se elige la voz del móvil y el tono,
se graban hasta 3 felicitaciones, se consulta el progreso de las cuentas, se sube o baja el nivel de cada juego,
se ve un informe con lo más jugado y niveles sugeridos, se ajusta el límite de tiempo suave, se descarga, copia y
restaura el progreso (para seguir en otro móvil), se desbloquean todos los niveles y se puede borrar el progreso.

## Dónde tocar
- `src/questions.ts`: niveles y dificultad de las cuentas (17 niveles; al añadir uno, siempre al final)
- `src/games.ts`: menú 🎮 y los 52 juegos
- `src/dino.ts`: dibujos y datos de los 110 animales
- `src/main.ts`: pantallas, cuentas, álbum, ficha y zona de padres
- `src/style.css`: todos los estilos

## Diseño
Aspecto de cuento prehistórico pensado para un niño que aún no lee: fondo de cielo y colinas, botones grandes
con volumen de juguete, cada icono dentro de un medallón crema para que todos se vean igual de bien, y los
110 animales con el mismo acabado (contorno suave, mejilla rosada y un fondo según vivan en el mar, la tierra
o el cielo). Todo es CSS, SVG y emoji propios: sigue funcionando sin conexión y sin descargas.

## Hoy (botón 🌅 de la pantalla de inicio)
Tres juegos recomendados para no tener que elegir entre los 52: uno para practicar lo que le cuesta,
uno de sus favoritos y uno nuevo para él. La elección no cambia durante el día y los ya jugados se
marcan con ✔. Desde ahí también se llega a todos los juegos con el botón 🎮.

## Juegos (botón 🎮 de la pantalla de inicio)
El menú 🎮 agrupa los juegos por categorías: 🌟 Todos, 🦕 Dinos, 🔢 Números, 🔤 Letras, ⛏️ Rascar y 🎨 Libre.

52 juegos: ¿Quién es?, Casa y comida, Parejas, Tamaños, Mayor o menor, Antes y después, Pares e impares,
Dobles y mitades, Patrones, Reloj, Pon la hora, Monedas, Letras, Colores y emociones, Formas, Empieza igual,
Fósiles, Excava y encuentra, Rasca y cuenta, Rasca y suma, Rasca y resta, Mi dino, Construye el número,
Cuenta atrás del volcán, Saltos por las piedras, Adivina mi número, Partes iguales, Calendario, Horas que pasan,
Simetría de dino, Gráficos de dinos, Rompecabezas, Arma el esqueleto, Incubadora, Línea del tiempo,
¿Cuántos caben?, Cadena alimentaria, Mapa de dinosaurios, Crea tu dino, Trazar con el dedo, Mi nombre,
Palmas y sílabas, Rimas con dibujo, Aventura de Mosasaurus, Misión del día, Mi museo, Tienda de complementos,
Mi dino crece, Colorear, Laberintos, Memoria de colores y Dos jugadores.

Los juegos de preguntas tienen 3 o 4 niveles que suben solos al acertar 4 de 5 a la primera y bajan
un nivel tras dos rondas seguidas con 0 o 1 aciertos a la primera, para que no se atasque. Parejas, Pon la hora,
Adivina mi número, Excava y encuentra, Rasca y cuenta, Rasca y suma, Rasca y resta, Laberintos y Memoria de colores
también tienen niveles internos que gestionan ellos mismos. Fósiles (3 huesos por ronda) y Mi dino (juego libre) no
tienen niveles.

Cada ronda de 5 preguntas da un premio (un dinosaurio nuevo) y una merienda para contar de 1 en 1, 2, 5, 10 o 100.
El primero (Mosasaurus) viene de regalo. Cuando ya están los 110, empieza la segunda colección: 8 complementos
(🎈 🌈 🍦 🧸 🚀 🎸 🏅 🦴) para poner a los dinosaurios en Mi dino. Se ven en el álbum como "Complementos X / 8".

Crea tu dino guarda varios dinos (hasta 12), con 6 cabezas, 6 cuerpos, 6 colas, 10 colores, patrones, adornos y ojos.
Cada dino se puede volver a editar desde su ficha del álbum con el botón ✏️.

Los datos de cada animal (tamaño, dieta, curiosidad) están en `src/dino.ts`; los juegos, en `src/games.ts`.
El juego "Rugidos" se retiró porque confundía al niño: los sonidos son sintéticos y no se parecen a los reales.

## Actualizar la versión publicada
Sube la nueva carpeta `dist` al mismo sitio y dirección: así se conserva el progreso.
Cierra la app del móvil y vuelve a abrirla (a veces hacen falta dos veces).

## Voz
En la zona de padres se puede elegir la voz, el tono y grabar felicitaciones.
