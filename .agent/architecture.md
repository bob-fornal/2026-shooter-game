# 2. Core Architecture
The project must use the following file structure and separation of concerns within the project directory:
- `index.html`: Main HTML file with `<canvas>` and UI overlays.
- `styles.css`: All styling, using native CSS variables.
- `game.js`: Main 60 FPS `requestAnimationFrame` loop, canvas initialization, and game state (`start`, `playing`, `paused`, `gameOver`).
- `entities.js`: ES6 Classes: `Entity` (base), `Player`, `Asteroid`, `Bullet`, `Enemy`, `PowerUp`.
- `particles.js`: Particle system logic for thrust and explosions.
- `collision.js`: Math and circle-based collision detection.
- `input.js`: Normalizing input from Desktop (Arrow keys, WASD, Spacebar, P).
- `ui.js`: DOM manipulation for HUD (Score, Lives, Level, Power-up Timers) and screen management.
- `utils.js`: Math utilities (random ranges, wrapping coordinates).
