/**
 * entities.js
 * Contains game object classes
 */

class Entity {
    constructor(x, y, vx, vy, radius, color) {
        this.x = x;
        this.y = y;
        this.vx = vx;
        this.vy = vy;
        this.radius = radius;
        this.color = color;
        this.rotation = 0; // In radians
        this.markedForDeletion = false;
    }

    update() {
        this.x += this.vx;
        this.y += this.vy;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.strokeStyle = this.color;
        
        // Neon glow effect (can impact performance if overused)
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        ctx.stroke();
        ctx.restore();
    }
}

class Player extends Entity {
    constructor(x, y, type = 'rowboat') {
        super(x, y, 0, 0, 15, type === 'rowboat' ? '#8b4513' : '#ffffff'); // Brown for rowboat, White for unicorn
        this.type = type;
        this.acceleration = 0.15;
        this.rotationSpeed = 0.1;
        this.friction = 0; // Space has no friction
        this.isThrusting = false;
        
        this.shootTimer = 0;
        this.shootCooldown = 15; // 250ms at 60fps (60 * 0.25)
        
        this.invulnerable = 120; // Starts with 2 secs invulnerability

        // PowerUp states
        this.activePowerUp = null; // 0: Shield, 1: Rapid Fire, 2: Multi-shot
        this.powerUpTimer = 0;

        // Animation states (used for rowboat oars or unicorn legs)
        this.animAngle = 0;
        this.animDirection = 1; // 1 for sweeping back, -1 for returning
    }

    update() {
        // Handle rotation input
        if (Input.keys.left) {
            this.rotation -= this.rotationSpeed;
        }
        if (Input.keys.right) {
            this.rotation += this.rotationSpeed;
        }

        // Handle thrust input
        this.isThrusting = Input.keys.up;
        if (this.isThrusting) {
            this.vx += Math.cos(this.rotation) * this.acceleration;
            this.vy += Math.sin(this.rotation) * this.acceleration;
            
            // Animate moving parts (oars or legs)
            this.animAngle += 0.2 * this.animDirection;
            if (this.animAngle > 1.2) this.animDirection = -1;
            if (this.animAngle < -0.5) this.animDirection = 1;
        } else {
            // Return moving parts to resting position
            this.animAngle *= 0.8;
        }

        // Always update velocity
        super.update();

        // Screen wrapping (bounds passed from game loop theoretically, or handled generally)
        // Here we rely on Game.wrap to happen in game.js

        // Cooldowns
        if (this.shootTimer > 0) this.shootTimer--;
        if (this.invulnerable > 0) this.invulnerable--;
        
        if (this.powerUpTimer > 0) {
            this.powerUpTimer--;
            if (this.powerUpTimer <= 0) {
                this.activePowerUp = null; // Expire power up
            }
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        if (this.type === 'unicorn') {
            this.drawUnicorn(ctx);
        } else {
            this.drawRowboat(ctx);
        }

        ctx.restore();
    }

    drawUnicorn(ctx) {
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;

        // Flicker if invulnerable
        if (this.invulnerable > 0 || this.activePowerUp === 0) {
            ctx.globalAlpha = (Math.floor(Date.now() / 100) % 2 === 0) ? 0.3 : 1;
            if (this.activePowerUp === 0 && ctx.globalAlpha === 1) {
                ctx.strokeStyle = '#fff';
            }
        }

        ctx.beginPath();
        // Body (Ellipse)
        ctx.ellipse(-this.radius * 0.2, 0, this.radius * 1.2, this.radius * 0.6, 0, 0, Math.PI * 2);
        // Head
        ctx.moveTo(this.radius * 1.0, -this.radius * 0.4);
        ctx.ellipse(this.radius * 1.2, 0, this.radius * 0.5, this.radius * 0.3, 0, 0, Math.PI * 2);

        // Legs
        // Front Left
        ctx.moveTo(this.radius * 0.5, -this.radius * 0.5);
        ctx.lineTo(this.radius * 0.5 + this.animAngle * 5, -this.radius * 1.2);
        // Front Right
        ctx.moveTo(this.radius * 0.5, this.radius * 0.5);
        ctx.lineTo(this.radius * 0.5 - this.animAngle * 5, this.radius * 1.2);
        // Back Left
        ctx.moveTo(-this.radius * 0.8, -this.radius * 0.5);
        ctx.lineTo(-this.radius * 0.8 - this.animAngle * 5, -this.radius * 1.2);
        // Back Right
        ctx.moveTo(-this.radius * 0.8, this.radius * 0.5);
        ctx.lineTo(-this.radius * 0.8 + this.animAngle * 5, this.radius * 1.2);
        
        // Stroke body and legs (white)
        ctx.stroke();

        // Horn (Gold)
        ctx.beginPath();
        ctx.strokeStyle = '#ffd700'; // Gold
        ctx.shadowColor = '#ffd700';
        ctx.moveTo(this.radius * 1.7, 0);
        ctx.lineTo(this.radius * 2.5, 0);
        ctx.stroke();

        // Mane/Tail (Cyan accents)
        ctx.beginPath();
        ctx.strokeStyle = '#00ffff'; 

        ctx.shadowColor = '#00ffff';
        // Tail
        ctx.moveTo(-this.radius * 1.4, 0);
        ctx.lineTo(-this.radius * 2.2, -this.radius * 0.4);
        ctx.moveTo(-this.radius * 1.4, 0);
        ctx.lineTo(-this.radius * 2.4, 0);
        ctx.moveTo(-this.radius * 1.4, 0);
        ctx.lineTo(-this.radius * 2.2, this.radius * 0.4);
        
        ctx.stroke();
    }

    drawRowboat(ctx) {
        // --- Draw Oars ---
        ctx.strokeStyle = '#ffcc00'; // Wooden oar color
        ctx.lineWidth = 2;
        ctx.shadowBlur = 5;
        ctx.shadowColor = '#ffcc00';
        
        // Left Oar
        ctx.save();
        ctx.translate(0, -this.radius * 0.4); // Mount point left
        ctx.rotate(this.animAngle + Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-this.radius * 1.5, -this.radius * 0.5); // Oar shaft
        ctx.stroke();
        // Oar blade
        ctx.beginPath();
        ctx.arc(-this.radius * 1.6, -this.radius * 0.6, 3, 0, Math.PI*2);
        ctx.fillStyle = '#ffcc00';
        ctx.fill();
        ctx.restore();

        // Right Oar
        ctx.save();
        ctx.translate(0, this.radius * 0.4); // Mount point right
        ctx.rotate(-this.animAngle - Math.PI / 4);
        ctx.beginPath();
        ctx.moveTo(0, 0);
        ctx.lineTo(-this.radius * 1.5, +this.radius * 0.5); // Oar shaft
        ctx.stroke();
        // Oar blade
        ctx.beginPath();
        ctx.arc(-this.radius * 1.6, this.radius * 0.6, 3, 0, Math.PI*2);
        ctx.fillStyle = '#ffcc00';
        ctx.fill();
        ctx.restore();

        // --- Draw Boat Hull ---
        ctx.beginPath();
        // Pointy Bow
        ctx.moveTo(this.radius, 0); 
        // Curve to top side
        ctx.quadraticCurveTo(0, -this.radius * 0.8, -this.radius * 0.8, -this.radius * 0.5);
        // Flat Stern
        ctx.lineTo(-this.radius * 0.8, this.radius * 0.5);
        // Curve to bottom side
        ctx.quadraticCurveTo(0, this.radius * 0.8, this.radius, 0);
        ctx.closePath();

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        
        // Neon Glow
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        
        // Flicker if invulnerable (Respawn or Shield PowerUp)
        if (this.invulnerable > 0 || this.activePowerUp === 0) {
            ctx.globalAlpha = (Math.floor(Date.now() / 100) % 2 === 0) ? 0.3 : 1;
            // Shield is cyan, change color slightly if it's the powerup shield
            if (this.activePowerUp === 0 && ctx.globalAlpha === 1) {
                ctx.strokeStyle = '#fff';
            }
        }
        
        ctx.stroke();

        // --- Draw Character ---
        ctx.save();
        // Draw character facing the bow (positive x)
        // Body (shoulders)
        ctx.beginPath();
        ctx.ellipse(-2, 0, 4, 7, 0, 0, Math.PI * 2); // slightly behind center
        ctx.fillStyle = '#4a90e2'; // Blue shirt
        ctx.fill();
        
        // Head
        ctx.beginPath();
        ctx.arc(2, 0, 4, 0, Math.PI * 2); // ahead of body
        ctx.fillStyle = '#ffcc99'; // Skin color
        ctx.fill();
        ctx.restore();
    }
    
    shoot() {
        if (this.shootTimer > 0) return null;
        
        // Rapid fire (Type 1) halves cooldown
        this.shootTimer = this.activePowerUp === 1 ? this.shootCooldown / 2 : this.shootCooldown;
        
        const bulletSpeed = 7;
        const spawnX = this.x + Math.cos(this.rotation) * this.radius;
        const spawnY = this.y + Math.sin(this.rotation) * this.radius;
        
        const bullets = [];
        
        // Multi-shot (Type 2) fires 3 spread projectiles
        if (this.activePowerUp === 2) {
            const spread = 0.2; // roughly 11 degrees
            for (let i = -1; i <= 1; i++) {
                const angle = this.rotation + (i * spread);
                const bx = Math.cos(angle) * bulletSpeed + this.vx;
                const by = Math.sin(angle) * bulletSpeed + this.vy;
                bullets.push(new Bullet(spawnX, spawnY, bx, by));
            }
        } else {
            // Standard single shot
            const bx = Math.cos(this.rotation) * bulletSpeed + this.vx;
            const by = Math.sin(this.rotation) * bulletSpeed + this.vy;
            bullets.push(new Bullet(spawnX, spawnY, bx, by));
        }
        
        return bullets;
    }
}

class Bullet extends Entity {
    constructor(x, y, vx, vy) {
        super(x, y, vx, vy, 2, '#bf00ff'); // Electric purple
        this.lifespan = 60; // Frames (~1 sec)
    }

    update() {
        super.update();
        this.lifespan--;
        if (this.lifespan <= 0) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Draw the main bullet body
        ctx.beginPath();
        ctx.arc(0, 0, this.radius, 0, Math.PI * 2);
        ctx.fillStyle = '#ffffff'; // White core for sparkly effect
        ctx.shadowBlur = 12;
        ctx.shadowColor = this.color;
        ctx.fill();
        
        // Draw sparkles (a subtle four-point star effect on the bullet itself)
        ctx.beginPath();
        for (let i = 0; i < 4; i++) {
            ctx.rotate(Math.PI / 2);
            ctx.moveTo(0, 0);
            ctx.lineTo(this.radius * 3, 0);
        }
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 1;
        ctx.stroke();

        ctx.restore();
    }
}

class Asteroid extends Entity {
    constructor(x, y, size, level = 1) {
        // size: 3 = large, 2 = medium, 1 = small
        let radius = 40;
        if (size === 2) radius = 20;
        if (size === 1) radius = 10;
        
        // speed increases as size decreases, and scales up roughly 10% per level
        const speedMultiplier = 1 + (level - 1) * 0.1;
        const speed = Utils.randomRange(0.5, 2.0) * (4 - size) * speedMultiplier; 
        const angle = Utils.randomRange(0, Math.PI * 2);
        const vx = Math.cos(angle) * speed;
        const vy = Math.sin(angle) * speed;

        super(x, y, vx, vy, radius, '#ff6600'); // Warning orange
        this.size = size;
        this.points = size === 3 ? 20 : (size === 2 ? 50 : 100);
        
        // Procedural rock shape (random offsets)
        this.vertices = [];
        const numVertices = Utils.randomInt(7, 12);
        for(let i=0; i<numVertices; i++) {
            const angle = (i / numVertices) * Math.PI * 2;
            const wobble = Utils.randomRange(0.7, 1.1);
            this.vertices.push({
                x: Math.cos(angle) * this.radius * wobble,
                y: Math.sin(angle) * this.radius * wobble
            });
        }
        
        this.rotSpeed = Utils.randomRange(-0.02, 0.02);
    }

    update() {
        super.update();
        this.rotation += this.rotSpeed;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);
        
        ctx.beginPath();
        ctx.moveTo(this.vertices[0].x, this.vertices[0].y);
        for(let i=1; i<this.vertices.length; i++) {
            ctx.lineTo(this.vertices[i].x, this.vertices[i].y);
        }
        ctx.closePath();
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 5;
        ctx.shadowColor = this.color;
        
        ctx.stroke();
        ctx.restore();
    }
}

class Enemy extends Entity {
    constructor(x, y, radius, color, points) {
        super(x, y, 0, 0, radius, color);
        this.points = points;
        this.shootTimer = 0;
    }

    shoot(targetX, targetY) {
        if (this.shootTimer > 0) return null;
        
        this.shootTimer = this.shootCooldown;
        const bulletSpeed = 5;
        
        const angle = Math.atan2(targetY - this.y, targetX - this.x);
        const bx = Math.cos(angle) * bulletSpeed + this.vx;
        const by = Math.sin(angle) * bulletSpeed + this.vy;
        
        // Spawn slightly ahead to avoid self-collision
        const spawnX = this.x + Math.cos(angle) * this.radius;
        const spawnY = this.y + Math.sin(angle) * this.radius;

        // Enemies shoot orange bullets
        const bullet = new Bullet(spawnX, spawnY, bx, by);
        bullet.color = '#ff6600'; 
        return bullet;
    }
}

class Scout extends Enemy {
    constructor(x, y) {
        super(x, y, 12, '#ff003c', 200); // Small, hostile crimson red
        this.shootCooldown = 120; // 2 seconds
        
        // Erratic movement setup
        this.speed = 2;
        this.changeDirectionTimer = 0;
        this.setRandomDirection();
    }

    setRandomDirection() {
        const angle = Utils.randomRange(0, Math.PI * 2);
        this.vx = Math.cos(angle) * this.speed;
        this.vy = Math.sin(angle) * this.speed;
    }

    update(player) {
        super.update();
        
        this.changeDirectionTimer--;
        if (this.changeDirectionTimer <= 0) {
            this.setRandomDirection();
            this.changeDirectionTimer = Utils.randomInt(60, 180); // 1-3 seconds
        }

        if (this.shootTimer > 0) this.shootTimer--;
        
        // Randomly shoot at player if they exist
        if (player && player.invulnerable <= 0 && Math.random() < 0.02) {
            return this.shoot(player.x, player.y);
        }
        return null;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation); // Typically 0 for scout, but we can rotate it over time

        ctx.beginPath();
        // Saucer disc
        ctx.ellipse(0, 0, this.radius * 1.8, this.radius * 0.6, 0, 0, Math.PI * 2);
        // Cockpit dome (top half circle)
        ctx.moveTo(this.radius * 0.8, 0);
        ctx.arc(0, 0, this.radius * 0.8, 0, Math.PI, true);
        
        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.stroke();

        // Draw an inner glowing core for the saucer
        ctx.beginPath();
        ctx.arc(0, 0, this.radius * 0.3, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 8;
        ctx.shadowColor = this.color;
        
        ctx.stroke();
        ctx.restore();
    }
}

class Hunter extends Enemy {
    constructor(x, y) {
        super(x, y, 18, '#ff003c', 400); // Medium, hostile crimson red
        this.shootCooldown = 90; // 1.5 seconds
        this.speed = 1.5;
    }

    update(player) {
        if (player) {
            // Track player
            const angle = Math.atan2(player.y - this.y, player.x - this.x);
            this.vx = Math.cos(angle) * this.speed;
            this.vy = Math.sin(angle) * this.speed;
            this.rotation = angle;
        }

        super.update();
        
        if (this.shootTimer > 0) this.shootTimer--;

        // Shoot directly at player when cooldown is ready
        if (player && player.invulnerable <= 0 && this.shootTimer <= 0) {
            return this.shoot(player.x, player.y);
        }
        return null;
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        ctx.rotate(this.rotation);

        // Saucer disc
        ctx.beginPath();
        ctx.ellipse(0, 0, this.radius * 1.8, this.radius * 0.6, 0, 0, Math.PI * 2);
        // Cockpit dome
        ctx.moveTo(this.radius * 0.8, 0);
        ctx.arc(0, 0, this.radius * 0.8, 0, Math.PI, true);

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 12;
        ctx.shadowColor = this.color;
        ctx.stroke();

        // Hunter has a double core
        ctx.beginPath();
        ctx.arc(-this.radius * 0.5, 0, this.radius * 0.2, 0, Math.PI * 2);
        ctx.arc(this.radius * 0.5, 0, this.radius * 0.2, 0, Math.PI * 2);
        ctx.fillStyle = this.color;
        ctx.fill();
        ctx.restore();
    }
}

class PowerUp extends Entity {
    constructor(x, y) {
        super(x, y, 0, 0, 15, '#00ffff'); // Default cyan
        
        // 0: Shield, 1: Rapid Fire, 2: Multi-shot
        this.type = Utils.randomInt(0, 2);
        
        if (this.type === 0) {
            this.color = '#00ffff'; // Cyan shield
            this.label = 'S';
        } else if (this.type === 1) {
            this.color = '#bf00ff'; // Purple rapid fire
            this.label = 'R';
        } else {
            this.color = '#ff6600'; // Orange multishot
            this.label = 'M';
        }

        this.lifespan = 900; // 15 seconds before disappearing
        
        // Float slowly
        const angle = Utils.randomRange(0, Math.PI * 2);
        this.vx = Math.cos(angle) * 0.5;
        this.vy = Math.sin(angle) * 0.5;
    }

    update() {
        super.update();
        this.lifespan--;
        if (this.lifespan <= 0) {
            this.markedForDeletion = true;
        }
    }

    draw(ctx) {
        ctx.save();
        ctx.translate(this.x, this.y);
        
        // Blink if about to expire
        if (this.lifespan < 180 && Math.floor(Date.now() / 100) % 2 === 0) {
            ctx.globalAlpha = 0.3;
        }

        // Hexagon shape
        ctx.beginPath();
        for (let i = 0; i < 6; i++) {
            const angle = (i * Math.PI) / 3;
            const px = Math.cos(angle) * this.radius;
            const py = Math.sin(angle) * this.radius;
            if (i === 0) ctx.moveTo(px, py);
            else ctx.lineTo(px, py);
        }
        ctx.closePath();

        ctx.strokeStyle = this.color;
        ctx.lineWidth = 2;
        ctx.shadowBlur = 10;
        ctx.shadowColor = this.color;
        ctx.stroke();

        // Draw Letter
        ctx.fillStyle = this.color;
        ctx.font = '14px Orbitron';
        ctx.textAlign = 'center';
        ctx.textBaseline = 'middle';
        ctx.fillText(this.label, 0, 0);

        ctx.restore();
    }
}
