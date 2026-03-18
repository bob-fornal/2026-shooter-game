/**
 * game.js
 * Main game loop and orchestration
 */

class Game {
    constructor() {
        this.canvas = document.getElementById('game-canvas');
        this.ctx = this.canvas.getContext('2d');
        
        UI.init();

        // State variables
        this.state = 'start'; // start, playing, paused, gameOver
        this.score = 0;
        this.highScore = localStorage.getItem('spaceShooterHighScore') || 0;
        this.level = 1;
        this.lives = 3;
        
        this.entities = {
            player: null,
            asteroids: [],
            bullets: [],
            enemyBullets: [],
            enemies: [],
            powerUps: []
        };
        
        // Spawn timers
        this.enemySpawnTimer = 0;
        this.powerUpSpawnTimer = 0;
        
        this.particleSystem = new ParticleSystem();
        
        // Screen shake variables
        this.shakeTime = 0;
        this.shakeMagnitude = 0;

        this.resize();
        window.addEventListener('resize', () => this.resize());
        Input.init();

        UI.updateHighScores(this.highScore);

        // Start Loop
        this.lastTime = performance.now();
        requestAnimationFrame((time) => this.loop(time));
    }

    resize() {
        this.canvas.width = window.innerWidth;
        this.canvas.height = window.innerHeight;
    }

    startNewGame() {
        this.state = 'playing';
        this.score = 0;
        this.level = 1;
        this.lives = 3;
        
        // Ensure UI radios are synced immediately when game starts
        const charType = UI.getSelectedCharacter();
        document.querySelectorAll('input[name="charSelect"]').forEach(radio => {
            radio.checked = (radio.value === charType);
            localStorage.setItem('spaceShooterChar', charType);
        });

        this.resetEntities();
        this.spawnAsteroids(4); // Start with 4 asteroids per PRD rules
        
        this.updateHUD();
        UI.hideAllScreens();
        UI.showHUD(true);
    }

    resetEntities() {
        const charType = UI.getSelectedCharacter();
        this.entities.player = new Player(this.canvas.width / 2, this.canvas.height / 2, charType);
        this.entities.asteroids = [];
        this.entities.bullets = [];
        this.entities.enemyBullets = [];
        this.entities.enemies = [];
        this.entities.powerUps = [];
        this.particleSystem.particles = []; // Clear particles on new game
        
        this.enemySpawnTimer = 1200; // 20s at 60fps initially
        this.powerUpSpawnTimer = Utils.randomInt(1800, 2700); // 30-45s
    }

    spawnAsteroids(count) {
        for(let i = 0; i < count; i++) {
            // Spawn away from center (player)
            let x, y;
            let invalid = true;
            while(invalid) {
                x = Utils.randomRange(0, this.canvas.width);
                y = Utils.randomRange(0, this.canvas.height);
                if (Utils.distance(x, y, this.canvas.width/2, this.canvas.height/2) > 200) {
                    invalid = false;
                }
            }
            this.entities.asteroids.push(new Asteroid(x, y, 3, this.level)); // 3 = Large
        }
    }

    loop(currentTime) {
        requestAnimationFrame((time) => this.loop(time));
        
        // Simple delta time for consistent loop logic if wanted (skip for now to run pure 60fps)
        const dt = currentTime - this.lastTime;
        this.lastTime = currentTime;

        this.update();
        this.draw();
        
        // Finalize inputs for frame
        Input.update();
    }

    update() {
        // Handle State Transitions via Input
        if (this.state === 'start' && Input.keys.shoot) {
            this.startNewGame();
        } else if (this.state === 'gameOver' && Input.keys.shoot) {
            this.startNewGame();
        } else if (this.state === 'playing' && Input.pressedThisFrame.pause) {
            this.state = 'paused';
            UI.showScreen('pause');
        } else if (this.state === 'paused' && Input.pressedThisFrame.pause) {
            this.state = 'playing';
            UI.hideAllScreens();
        }

        if ((this.state === 'playing' || this.state === 'paused') && Input.pressedThisFrame.end) {
            this.gameOver();
            return;
        }

        if (this.state !== 'playing') return;

        // == UPDATE ENTITIES ==
        if (this.entities.player) {
            this.entities.player.update();
            Utils.wrapCoordinates(this.entities.player, this.canvas.width, this.canvas.height);
            
            // Shooting
            if (Input.keys.shoot) {
                const newBullets = this.entities.player.shoot();
                if (newBullets) {
                    this.entities.bullets.push(...newBullets);
                }
            }
        }

        this.entities.bullets.forEach(b => {
            b.update();
            Utils.wrapCoordinates(b, this.canvas.width, this.canvas.height);
            
            // Add a sparkly trail effect for player bullets
            if (Math.random() > 0.3) {
                this.particleSystem.createSparkle(b.x, b.y, b.color);
            }
        });

        this.entities.enemyBullets.forEach(b => {
            b.update();
            Utils.wrapCoordinates(b, this.canvas.width, this.canvas.height);
        });

        this.entities.asteroids.forEach(a => {
            a.update();
            Utils.wrapCoordinates(a, this.canvas.width, this.canvas.height);
        });

        this.entities.enemies.forEach(e => {
            const eBullet = e.update(this.entities.player);
            if (eBullet) this.entities.enemyBullets.push(eBullet);
            Utils.wrapCoordinates(e, this.canvas.width, this.canvas.height);
        });

        this.entities.powerUps.forEach(p => {
            p.update();
            Utils.wrapCoordinates(p, this.canvas.width, this.canvas.height);
        });

        // Filter Dead Entities
        this.entities.bullets = this.entities.bullets.filter(b => !b.markedForDeletion);
        this.entities.enemyBullets = this.entities.enemyBullets.filter(b => !b.markedForDeletion);
        this.entities.asteroids = this.entities.asteroids.filter(a => !a.markedForDeletion);
        this.entities.enemies = this.entities.enemies.filter(e => !e.markedForDeletion);
        this.entities.powerUps = this.entities.powerUps.filter(p => !p.markedForDeletion);

        // Timers & Spawning
        this.handleSpawns();

        // Update Particles
        this.particleSystem.update(this.canvas.width, this.canvas.height);

        // Generate thrust particles if player is thrusting
        if (this.entities.player && this.entities.player.isThrusting) {
            this.particleSystem.createThrust(
                this.entities.player.x, 
                this.entities.player.y, 
                this.entities.player.rotation,
                this.entities.player.vx,
                this.entities.player.vy
            );
        }

        // Screen Shake decay
        if (this.shakeTime > 0) {
            this.shakeTime--;
        } else {
            this.shakeMagnitude = 0;
        }

        // == COLLISIONS ==
        this.handleCollisions();
        
        // == PROGRESSION ==
        if (this.state === 'playing' && this.entities.asteroids.length === 0) {
            this.level++;
            // Max asteroids scaling logic: 4 + (level - 1) up to 12
            const spawns = Math.min(4 + (this.level - 1), 12);
            // Wave clear bonus
            this.score += 500;
            this.spawnAsteroids(spawns);
            this.updateHUD();
        }
    }

    handleSpawns() {
        // Enemies
        if (this.enemySpawnTimer > 0) {
            this.enemySpawnTimer--;
        } else {
            // Spawn Enemy
            let x, y;
            if (Math.random() > 0.5) {
                x = Math.random() > 0.5 ? 0 : this.canvas.width;
                y = Utils.randomRange(0, this.canvas.height);
            } else {
                x = Utils.randomRange(0, this.canvas.width);
                y = Math.random() > 0.5 ? 0 : this.canvas.height;
            }

            // 30% chance for Hunter, 70% for Scout
            if (Math.random() > 0.7 && this.level > 1) {
                this.entities.enemies.push(new Hunter(x, y));
            } else {
                this.entities.enemies.push(new Scout(x, y));
            }

            // Reset Timer based on level (min 10s)
            const seconds = Math.max(10, 20 - (this.level - 1));
            this.enemySpawnTimer = seconds * 60;
        }

        // PowerUps
        if (this.powerUpSpawnTimer > 0) {
            this.powerUpSpawnTimer--;
        } else {
            const x = Utils.randomRange(50, this.canvas.width - 50);
            const y = Utils.randomRange(50, this.canvas.height - 50);
            this.entities.powerUps.push(new PowerUp(x, y));
            
            this.powerUpSpawnTimer = Utils.randomInt(1800, 2700); // 30-45s
        }
    }

    handleCollisions() {
        if (!this.entities.player) return;

        // Provide aliases
        const bullets = this.entities.bullets;
        const eBullets = this.entities.enemyBullets;
        const asteroids = this.entities.asteroids;
        const enemies = this.entities.enemies;
        const powerUps = this.entities.powerUps;
        const player = this.entities.player;

        // 1. Player vs Asteroids, Enemies, Enemy Bullets
        if (player.invulnerable <= 0) {
            // Asteroids
            for (let i = 0; i < asteroids.length; i++) {
                if (Collision.checkCircleCollision(player, asteroids[i])) {
                    this.playerHit();
                    return; // Stop checking further for player this frame
                }
            }
            
            // Enemies
            for (let i = 0; i < enemies.length; i++) {
                if (Collision.checkCircleCollision(player, enemies[i])) {
                    this.playerHit();
                    return;
                }
            }
            
            // Enemy Bullets
            for (let i = 0; i < eBullets.length; i++) {
                if (Collision.checkCircleCollision(player, eBullets[i])) {
                    eBullets[i].markedForDeletion = true;
                    this.playerHit();
                    return;
                }
            }
        }

        // 1b. Player vs PowerUps
        for (let i = 0; i < powerUps.length; i++) {
            if (Collision.checkCircleCollision(player, powerUps[i])) {
                player.activePowerUp = powerUps[i].type;
                player.powerUpTimer = 600; // 10 seconds default
                if (player.activePowerUp === 0) player.powerUpTimer = 300; // Shield 5s
                powerUps[i].markedForDeletion = true;
                
                // Score bonus for getting a powerup
                this.score += 50;
                this.updateHUD();
            }
        }

        // 2. Player Bullets vs Enemies & Asteroids
        for (let j = bullets.length - 1; j >= 0; j--) {
            const b = bullets[j];
            let hit = false;
            
            // Vs Asteroids
            for (let i = asteroids.length - 1; i >= 0; i--) {
                const a = asteroids[i];
                if (Collision.checkCircleCollision(a, b)) {
                    b.markedForDeletion = true;
                    a.markedForDeletion = true;
                    this.score += a.points;
                    this.particleSystem.createExplosion(a.x, a.y, a.color, a.size * 10);
                    this.triggerShake(a.size * 2, a.size * 5);
                    this.splitAsteroid(a);
                    this.updateHUD();
                    hit = true;
                    break;
                }
            }
            
            if (hit) continue;

            // Vs Enemies
            for (let i = enemies.length - 1; i >= 0; i--) {
                const e = enemies[i];
                if (Collision.checkCircleCollision(e, b)) {
                    b.markedForDeletion = true;
                    e.markedForDeletion = true;
                    this.score += e.points;
                    this.particleSystem.createExplosion(e.x, e.y, e.color, 25);
                    this.triggerShake(6, 15);
                    this.updateHUD();
                    break;
                }
            }
        }
    }

    splitAsteroid(asteroid) {
        if (asteroid.size > 1) {
            const newSize = asteroid.size - 1;
            const newCount = newSize === 2 ? 2 : 3; // Large(3)-> 2 Medium(2) -> 3 Small(1)
            
            for(let i=0; i<newCount; i++) {
                this.entities.asteroids.push(new Asteroid(asteroid.x, asteroid.y, newSize, this.level));
            }
        }
    }

    triggerShake(magnitude, durationFrames) {
        this.shakeMagnitude = magnitude;
        this.shakeTime = durationFrames;
    }

    playerHit() {
        this.lives--;
        this.updateHUD();
        
        // Massive explosion and shake for player death
        this.particleSystem.createExplosion(this.entities.player.x, this.entities.player.y, '#00ffff', 50);
        this.triggerShake(10, 30);
        
        if (this.lives <= 0) {
            this.gameOver();
        } else {
            // Respawn in center
            const charType = UI.getSelectedCharacter();
            this.entities.player = new Player(this.canvas.width / 2, this.canvas.height / 2, charType);
            // Will automatically have invulnerable frames = 120
        }
    }

    gameOver() {
        this.state = 'gameOver';
        
        // Clear all entities so the screen is empty
        this.entities.player = null; 
        this.entities.asteroids = [];
        this.entities.bullets = [];
        this.entities.enemyBullets = [];
        this.entities.enemies = [];
        this.entities.powerUps = [];
        this.particleSystem.particles = []; // Ensure particles are removed
        
        // Immediate clear to prevent visual hanging frame
        this.ctx.fillStyle = '#0a0e27';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
        
        if (this.score > this.highScore) {
            this.highScore = this.score;
            localStorage.setItem('spaceShooterHighScore', this.highScore);
        }
        
        UI.updateEndScore(this.score);
        UI.updateHighScores(this.highScore);
        
        UI.showHUD(false);
        UI.showScreen('gameOver');
    }

    draw() {
        // Clear canvas
        this.ctx.fillStyle = '#0a0e27';
        this.ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);

        // Apply Screen Shake Camera Transform
        this.ctx.save();
        if (this.shakeTime > 0) {
            const dx = Utils.randomRange(-this.shakeMagnitude, this.shakeMagnitude);
            const dy = Utils.randomRange(-this.shakeMagnitude, this.shakeMagnitude);
            this.ctx.translate(dx, dy);
        }

        // Draw entities
        this.entities.asteroids.forEach(a => a.draw(this.ctx));
        this.entities.powerUps.forEach(p => p.draw(this.ctx));
        this.entities.enemies.forEach(e => e.draw(this.ctx));
        this.entities.enemyBullets.forEach(b => b.draw(this.ctx));
        this.entities.bullets.forEach(b => b.draw(this.ctx));
        
        if (this.entities.player) {
            this.entities.player.draw(this.ctx);
        }
        
        // Draw Particles
        this.particleSystem.draw(this.ctx);

        // Restore Camera Transform
        this.ctx.restore();
    }

    updateHUD() {
        const pTimer = this.entities.player ? this.entities.player.powerUpTimer : 0;
        const pType = this.entities.player ? this.entities.player.activePowerUp : null;
        UI.updateHUD(this.score, this.lives, this.level, pTimer, pType);
    }
}

// Bootstrap
window.onload = () => {
    new Game();
};
