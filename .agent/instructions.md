# Space Shooter - Agent Instructions

Welcome to the Space Shooter project! You are an AI assistant tasked with building and maintaining a modern, browser-based 2D arcade game. This document contains the comprehensive rules, architecture, and requirements you must strictly adhere to.

## 1. Project Overview & Constraints
- **Platform:** Web Browser (Desktop and Mobile)
- **Tech Stack:** Vanilla JavaScript (ES6+), HTML5 `<canvas>`, Vanilla CSS3.
- **NO External Libraries:** Do not use React, Vue, Tailwind, Phaser, or any other third-party frameworks or bundlers. Use native browser APIs.
- **Theme:** Deep-space sci-fi, neon glows, high contrast. Color Palette:
  - Background: Deep space blue (`#0a0e27`)
  - Accent 1: Neon cyan (`#00ffff`)
  - Accent 2: Electric purple (`#bf00ff`)
  - Warning/Enemy: Warning orange (`#ff6600`)

## 2. Core Architecture
The project must use the following file structure and separation of concerns within `c:/Projects/EDJE/2026-shooter-game`:
- `index.html`: Main HTML file with `<canvas>` and UI overlays.
- `styles.css`: All styling, using native CSS variables.
- `game.js`: Main 60 FPS `requestAnimationFrame` loop, canvas initialization, and game state (`start`, `playing`, `paused`, `gameOver`).
- `entities.js`: ES6 Classes: `Entity` (base), `Player`, `Asteroid`, `Bullet`, `Enemy`, `PowerUp`.
- `particles.js`: Particle system logic for thrust and explosions.
- `collision.js`: Math and circle-based collision detection.
- `input.js`: Normalizing input from Desktop (Arrow keys, WASD, Spacebar, P) and Mobile (On-screen mapping).
- `ui.js`: DOM manipulation for HUD (Score, Lives, Level, Power-up Timers) and screen management.
- `utils.js`: Math utilities (random ranges, wrapping coordinates).

## 3. Game Balance Parameters
When implementing gameplay code, rely on the following tuning values:
- Initial Asteroids: 4 (Increases by 1 per level, max 12)
- Player Acceleration: 0.15 px/frame
- Player Rotation Speed: 0.1 radians/frame
- Bullet Speed: 7 px/frame
- Bullet Lifetime: 60 frames (~1 sec)
- Fire Cooldown: 250ms
- Asteroid Speed Range: 0.5 - 2.0 (Increases with level)
- Enemy Spawn Interval: 20s (Decreases by 1s per level, min 10s)
- Invulnerability Period: 120 frames (~2 secs)

## 4. Development Rules
1. **No Placeholders:** Fully implement any required logic. If asked to create an asteroid class, handle splitting and physics entirely; do not leave `// TODO` comments.
2. **Performance First:** 
   - Pre-calculate mathematically heavy operations where possible.
   - Use simple arrays with proper garbage collection for entities. Object pooling is optional for MVP but recommended for particles.
   - Canvas glows (e.g., `shadowBlur`) can be an expensive operation. If frame rates drop, provide toggles or optimizations.
3. **Physics Model:** Use Newtonian physics (Velocity + Acceleration). There is no friction in space. Implement screen wrapping (objects leaving the screen appear on the opposite side).
4. **Commenting:** Comment complex logic, especially rendering context state saves/restores (`ctx.save()`, `ctx.restore()`), math formulas, and collision resolution.
5. **Robust Input:** Ensure keyboard and mobile touch inputs are checked constantly without relying on repeated DOM events in the main loop (e.g., keep track of keys currently pressed).

## 5. Development Phases
We are building the game in 4 stages. Ensure your changes align with the current active phase:
- **Phase 1: Core Mechanics:** Canvas loop, Player ship, Shooting, Basic Asteroids, Screen wrapping, Circle Collision.
- **Phase 2: Game Feel:** Particle effects, screen shake, visual polish (neon styles), Asteroid splitting.
- **Phase 3: Advanced Features:** Enemy AI (`Scout`, `Hunter`), Power-ups (Shield, Rapid Fire, Multi-shot), Level progression, Waves, Mobile controls.
- **Phase 4: Polish & Testing:** UI refinement, High Score via LocalStorage, cross-browser optimization.

Please consult these instructions regularly to ensure all code accurately complies with the product requirements.
