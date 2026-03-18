/**
 * ui.js
 * Handles DOM manipulation, HUD rendering, and screen states
 */
const UI = {
    elements: {},

    init() {
        this.elements = {
            screens: {
                start: document.getElementById('start-screen'),
                pause: document.getElementById('pause-screen'),
                gameOver: document.getElementById('game-over-screen')
            },
            hud: document.getElementById('hud'),
            scoreVal: document.getElementById('score-val'),
            livesVal: document.getElementById('lives-val'),
            levelVal: document.getElementById('level-val'),
            highScoreDisplayStart: document.getElementById('start-high-score'),
            highScoreDisplayEnd: document.getElementById('end-high-score'),
            endScore: document.getElementById('end-score'),
            canvas: document.getElementById('game-canvas'),
            charSelects: document.querySelectorAll('input[name="charSelect"]')
        };

        // Initialize character selection from localStorage, ensuring we only do this once the inputs exist
        setTimeout(() => {
            const savedChar = localStorage.getItem('spaceShooterChar') || 'rowboat';
            // Re-query in case they weren't in the DOM during UI.init()
            const radios = Array.from(document.querySelectorAll('input[name="charSelect"], input[name="endCharSelect"]'));
            console.log('setTimeout (radios)', radios);
            console.log('setTimeout (savedChar)', savedChar);

            radios.forEach(radio => {
                if (radio.value === savedChar) {
                    radio.checked = true;
                }

                // Save to localStorage whenever user changes selection
                radio.addEventListener('change', (e) => {
                    const selectedChar = e.target.value;
                    localStorage.setItem('spaceShooterChar', selectedChar);
                    // Keep all character radios in sync (e.g., Start vs Game Over screen)
                    radios.forEach(r => {
                        r.checked = (r.value === selectedChar);
                    });
                });
            });
        });
    },

    hideAllScreens() {
        Object.values(this.elements.screens).forEach(screen => screen.classList.add('hidden'));
    },

    showScreen(screenName) {
        this.hideAllScreens();
        if (this.elements.screens[screenName]) {
            this.elements.screens[screenName].classList.remove('hidden');
        }
    },

    showHUD(show) {
        if (show) {
            this.elements.hud.classList.remove('hidden');
        } else {
            this.elements.hud.classList.add('hidden');
        }
    },

    updateHUD(score, lives, level, activePowerUpTimer, activePowerUpType) {
        this.elements.scoreVal.innerText = score;
        this.elements.livesVal.innerText = lives;
        this.elements.levelVal.innerText = level;

        if (activePowerUpTimer > 0) {
            const colors = ['#00ffff', '#bf00ff', '#ff6600']; // Shield, Rapid, Multi
            this.elements.canvas.style.boxShadow = `inset 0 0 50px ${colors[activePowerUpType]}`;
        } else {
            this.elements.canvas.style.boxShadow = 'none';
        }
    },

    updateHighScores(highScore) {
        this.elements.highScoreDisplayStart.innerText = highScore;
        this.elements.highScoreDisplayEnd.innerText = highScore;
    },

    updateEndScore(score) {
        this.elements.endScore.innerText = score;
    },

    getSelectedCharacter() {
        const startSelected = document.querySelector('input[name="charSelect"]:checked');
        const endSelected = document.querySelector('input[name="endCharSelect"]:checked');
        // Return whichever one is checked (they should be in sync, but check both as fallback)
        if (startSelected) return startSelected.value;
        if (endSelected) return endSelected.value;
        return 'rowboat';
    }
};
