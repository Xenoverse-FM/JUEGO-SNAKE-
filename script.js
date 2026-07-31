const canvas = document.getElementById('snakeGame');
const ctx = canvas.getContext('2d');
const currentScoreElement = document.getElementById('currentScore');
const highScoreElement = document.getElementById('highScore');
const startOverlay = document.getElementById('startOverlay');
const gameOverOverlay = document.getElementById('gameOverOverlay');
const startButton = document.getElementById('startButton');
const restartButton = document.getElementById('restartButton');

// Game constants
const GRID_SIZE = 20;
const TILE_COUNT = canvas.width / GRID_SIZE;

// Game state
let snake = [];
let food = { x: 5, y: 5 };
let dx = 0;
let dy = 0;
let score = 0;
let highScore = localStorage.getItem('snakeHighScore') || 0;
let gameSpeed = 150;
let isGameRunning = false;
let lastRenderTime = 0;

// Initialize high score display
highScoreElement.textContent = highScore;

function initGame() {
    snake = [
        { x: 10, y: 10 },
        { x: 10, y: 11 },
        { x: 10, y: 12 }
    ];
    dx = 0;
    dy = -1;
    score = 0;
    gameSpeed = 150;
    currentScoreElement.textContent = score;
    spawnFood();
}

function spawnFood() {
    food = {
        x: Math.floor(Math.random() * TILE_COUNT),
        y: Math.floor(Math.random() * TILE_COUNT)
    };
    // Ensure food doesn't spawn on snake body
    snake.forEach(part => {
        if (part.x === food.x && part.y === food.y) spawnFood();
    });
}

function update() {
    const head = { x: snake[0].x + dx, y: snake[0].y + dy };

    // Collision check: Walls
    if (head.x < 0 || head.x >= TILE_COUNT || head.y < 0 || head.y >= TILE_COUNT) {
        return gameOver();
    }

    // Collision check: Self
    for (let i = 0; i < snake.length; i++) {
        if (snake[i].x === head.x && snake[i].y === head.y) {
            return gameOver();
        }
    }

    snake.unshift(head);

    // Collision check: Food
    if (head.x === food.x && head.y === food.y) {
        score += 10;
        currentScoreElement.textContent = score;
        if (score > highScore) {
            highScore = score;
            highScoreElement.textContent = highScore;
            localStorage.setItem('snakeHighScore', highScore);
        }
        
        // Dynamic speed scaling
        if (gameSpeed > 50) {
            gameSpeed -= 2;
        }
        
        spawnFood();
    } else {
        snake.pop();
    }
}

function draw() {
    // Clear canvas
    ctx.fillStyle = 'black';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw Food
    ctx.fillStyle = '#ff3131'; // neon-red
    ctx.shadowBlur = 15;
    ctx.shadowColor = '#ff3131';
    ctx.fillRect(food.x * GRID_SIZE + 2, food.y * GRID_SIZE + 2, GRID_SIZE - 4, GRID_SIZE - 4);

    // Draw Snake
    snake.forEach((part, index) => {
        ctx.fillStyle = index === 0 ? '#39ff14' : '#2ecc71'; // neon-green head, slightly dimmer body
        ctx.shadowBlur = index === 0 ? 20 : 10;
        ctx.shadowColor = '#39ff14';
        ctx.fillRect(part.x * GRID_SIZE + 1, part.y * GRID_SIZE + 1, GRID_SIZE - 2, GRID_SIZE - 2);
    });
    
    // Reset shadow for performance
    ctx.shadowBlur = 0;
}

function gameLoop(currentTime) {
    if (!isGameRunning) return;

    window.requestAnimationFrame(gameLoop);

    const secondsSinceLastRender = currentTime - lastRenderTime;
    if (secondsSinceLastRender < gameSpeed) return;

    lastRenderTime = currentTime;

    update();
    draw();
}

function gameOver() {
    isGameRunning = false;
    gameOverOverlay.classList.remove('hidden');
}

function startGame() {
    initGame();
    isGameRunning = true;
    startOverlay.classList.add('hidden');
    gameOverOverlay.classList.add('hidden');
    window.requestAnimationFrame(gameLoop);
}

// Controls
window.addEventListener('keydown', e => {
    switch (e.key) {
        case 'ArrowUp':
            if (dy !== 1) { dx = 0; dy = -1; }
            break;
        case 'ArrowDown':
            if (dy !== -1) { dx = 0; dy = 1; }
            break;
        case 'ArrowLeft':
            if (dx !== 1) { dx = -1; dy = 0; }
            break;
        case 'ArrowRight':
            if (dx !== -1) { dx = 1; dy = 0; }
            break;
    }
});

startButton.addEventListener('click', startGame);
restartButton.addEventListener('click', startGame);

// Initial draw to show something on load
draw();
