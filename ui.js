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
            canvas: document.getElementById('game-canvas')
        };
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
    }
};
