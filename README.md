# ANT-ONIA

Juego de plataformas en 2D para navegador, hecho con [Phaser 3](https://phaser.io/).
Ayuda a Antonia, una hormiga, a empujar su burbuja por el bosque esquivando mosquitos, y luego a volar recogiendo frutos antes de que se acabe el tiempo.

**Jugar en línea:** https://unfolange.github.io/Ant-onia

## Cómo se juega

### Controles

| Acción | Tecla |
| --- | --- |
| Moverse | `←` `→` |
| Saltar | `↑` o `Espacio` |
| Saltar una cinemática | `Espacio` |
| Empezar / reintentar | Clic en el botón |

### Niveles

1. **Niveles 1 a 3 – Empujar la burbuja.** Lleva la burbuja hasta el borde derecho de la pantalla. Los mosquitos te quitan una vida al tocarte; tienes 3 vidas para los tres niveles.
2. **Cinemática.**
3. **Nivel de vuelo.** Durante 60 segundos, recoge frutos y esquiva lo que cae. La dificultad sube por fases:
   - al inicio caen gotas de agua;
   - cuando quedan 40 s aparecen hojas que caen ondulando;
   - cuando quedan 20 s caen ramitas a gran velocidad.

Si terminas el nivel de vuelo con **10 frutos o más, ganas**. La puntuación más alta se guarda en el navegador.

## Ejecutarlo en local

Requisitos: [Node.js](https://nodejs.org/) 18 o superior.

```bash
npm install
npm start
```

Después abre http://localhost:8001 en el navegador.

> El juego tiene que servirse desde un servidor (no basta con abrir `index.html` con doble clic), porque usa módulos de JavaScript y carga imágenes, sonidos y videos. Para usar otro puerto, define la variable `PORT` (en PowerShell: `$env:PORT=3000; npm start`; en macOS/Linux: `PORT=3000 npm start`).

## Publicar en GitHub Pages

```bash
npm run deploy
```

Publica `index.html`, `src/`, `assets/` y `sounds/` en la rama `gh-pages`. En GitHub, la página debe estar configurada para servirse desde esa rama (*Settings → Pages*).

## Estructura del proyecto

```
index.html          Carga Phaser (desde CDN) y src/main.js
server.js           Servidor Express para desarrollo local
src/
  main.js           Configuración de Phaser y lista de escenas
  menuScene.js      Menú principal
  CinematicScene.js Cinemática de introducción
  gameScene.js      Nivel 1
  gameScene2.js     Nivel 2
  gameScene3.js     Nivel 3
  CinematicScene2.js Cinemática antes del vuelo
  infiniteBackground.js  Nivel de vuelo
  endGame.js        Transición final y número de frutos para ganar
  gameOver.js       Pantalla de derrota
  gameOverWin.js    Pantalla de victoria
assets/             Imágenes, sprites y videos
sounds/             Música y efectos de sonido
```

Orden de las escenas:

```
MenuScene → CinematicScene → gameScene → gameScene2 → gameScene3
          → CinematicScene2 → InfiniteBackgroundScene → endGame → gameOverWin / gameOver
```

### Ajustes rápidos

- **Frutos necesarios para ganar:** `SCORE_TO_WIN` en `src/endGame.js`.
- **Duración del nivel de vuelo:** `TIME_LIMIT` en `src/infiniteBackground.js`.
- **Tamaño de la pantalla:** `width` y `height` en `src/main.js` (las posiciones de los niveles están pensadas para 1000×800).

## Tecnologías

- Phaser 3.70 (física Arcade)
- JavaScript (módulos ES)
- Express (servidor local)
- gh-pages (publicación)
