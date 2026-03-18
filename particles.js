/**
 * particles.js
 * Particle system for explosions and thrust
 */

class Particle extends Entity {
    constructor(x, y, vx, vy, radius, color, lifespan) {
        super(x, y, vx, vy, radius, color);
        this.lifespan = lifespan;
        this.initialLifespan = lifespan;
        this.friction = 0.95; // Particles slow down slightly in space for effect
    }

    update() {
        this.vx *= this.friction;
        this.vy *= this.friction;
        super.update();
        
        this.lifespan--;
        if (this.lifespan <= 0) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Fade out based on remaining lifespan
        const alpha = Math.max(0, this.lifespan / this.initialLifespan);
        ctx.globalAlpha = alpha;
        
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        
        // Only glow if it's relatively new (performance saving)
        if (alpha > 0.5) {
            ctx.shadowBlur = 5;
            ctx.shadowColor = this.color;
        }
        
        ctx.fill();
        ctx.restore();
    }
}

class ParticleSystem {
    constructor() {
        this.particles = [];
    }

    update(canvasWidth, canvasHeight) {
        this.particles.forEach(p => {
            p.update();
            Utils.wrapCoordinates(p, canvasWidth, canvasHeight);
        });
        
        this.particles = this.particles.filter(p => !p.markedForDeletion);
    }

    draw(ctx) {
        this.particles.forEach(p => p.draw(ctx));
    }

    // Create an explosion effect at a location
    createExplosion(x, y, color, amount = 15) {
        for (let i = 0; i < amount; i++) {
            const angle = Utils.randomRange(0, Math.PI * 2);
            // Random speed burst
            const speed = Utils.randomRange(1, 5);
            const vx = Math.cos(angle) * speed;
            const vy = Math.sin(angle) * speed;
            
            const radius = Utils.randomRange(1, 3);
            const lifespan = Utils.randomInt(20, 40); // 0.3 to 0.6 seconds
            
            // Mix the requested color with some white and orange for a fiery look
            const mixColors = [color, '#ffffff', '#ff6600'];
            const pColor = mixColors[Utils.randomInt(0, mixColors.length - 1)];

            this.particles.push(new Particle(x, y, vx, vy, radius, pColor, lifespan));
        }
    }

    // Sparkle trail for bullets
    createSparkle(x, y, color) {
        const angle = Utils.randomRange(0, Math.PI * 2);
        const speed = Utils.randomRange(0.1, 0.5);
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;
        const radius = Utils.randomRange(0.5, 1.5);
        const lifespan = Utils.randomInt(10, 25);
        
        // Mix color with white
        const pColor = Math.random() > 0.5 ? color : '#ffffff';
        this.particles.push(new Particle(x, y, vx, vy, radius, pColor, lifespan));
    }

    // Engine thrust effect
    createThrust(x, y, rotation, playerVx, playerVy) {
        // Spawn slightly behind the ship
        const spawnX = x - Math.cos(rotation) * 15;
        const spawnY = y - Math.sin(rotation) * 15;

        // Thrust goes opposite to rotation with some spread
        const angle = rotation + Math.PI + Utils.randomRange(-0.3, 0.3);
        const speed = Utils.randomRange(2, 4);
        
        // Add player velocity to make it look physically correct
        const vx = Math.cos(angle) * speed + playerVx;
        const vy = Math.sin(angle) * speed + playerVy;
        
        const lifespan = Utils.randomInt(10, 20);
        
        // Orange / UI colors for thrust
        this.particles.push(new Particle(spawnX, spawnY, vx, vy, 2, '#ff6600', lifespan));
        
        // Occasional inner white hot particle
        if (Math.random() > 0.7) {
            this.particles.push(new Particle(spawnX, spawnY, vx * 0.8, vy * 0.8, 1.5, '#ffffff', lifespan * 0.5));
        }
    }
}
