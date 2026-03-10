/**
 * input.js
 * Normalizes keyboard and touch input
 */

const Input = {
    keys: {
        up: false,
        left: false,
        right: false,
        shoot: false,
        pause: false,
        end: false
    },
    
    // Store keys pressed this single frame (to handle single triggers like pausing)
    pressedThisFrame: {
        shoot: false,
        pause: false,
        end: false
    },

    init() {
        window.addEventListener('keydown', (e) => this.handleKey(e, true));
        window.addEventListener('keyup', (e) => this.handleKey(e, false));
    },

    update() {
        // Reset single-frame triggers at the end of each frame
        this.pressedThisFrame.shoot = false;
        this.pressedThisFrame.pause = false;
        this.pressedThisFrame.end = false;
    },

    handleKey(e, isDown) {
        const key = e.key.toLowerCase();
        
        // Up Arrow / W
        if (key === 'arrowup' || key === 'w') {
            this.keys.up = isDown;
        }
        // Left Arrow / A
        if (key === 'arrowleft' || key === 'a') {
            this.keys.left = isDown;
        }
        // Right Arrow / D
        if (key === 'arrowright' || key === 'd') {
            this.keys.right = isDown;
        }
        // Spacebar - Shoot
        if (e.code === 'Space') {
            // Prevent scrolling on space
            if (isDown) e.preventDefault();
            
            // Only trigger single shot if transitioning from false to true
            if (isDown && !this.keys.shoot) {
                this.pressedThisFrame.shoot = true;
            }
            this.keys.shoot = isDown;
        }
        // P - Pause
        if (key === 'p') {
            if (isDown && !this.keys.pause) {
                this.pressedThisFrame.pause = true;
            }
            this.keys.pause = isDown;
        }
        // ESC - End
        if (key === 'escape') {
            if (isDown && !this.keys.end) {
                this.pressedThisFrame.end = true;
            }
            this.keys.end = isDown;
        }
    }
};
