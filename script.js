// Canvas and context setup
const canvas = document.getElementById('pongCanvas');
const ctx = canvas.getContext('2d');

// Scoreboard elements
const playerScoreDisplay = document.getElementById('playerScore');
const computerScoreDisplay = document.getElementById('computerScore');

// Game objects
const paddle = {
    width: 10,
    height: 80,
    x: 10,
    y: canvas.height / 2 - 40,
    speed: 6,
    dy: 0
};

const computerPaddle = {
    width: 10,
    height: 80,
    x: canvas.width - 20,
    y: canvas.height / 2 - 40,
    speed: 5
};

const ball = {
    x: canvas.width / 2,
    y: canvas.height / 2,
    radius: 6,
    speedX: 5,
    speedY: 5,
    maxSpeed: 8
};

let playerScore = 0;
let computerScore = 0;

// Input handling
const keys = {};
document.addEventListener('keydown', (e) => {
    keys[e.key] = true;
});

document.addEventListener('keyup', (e) => {
    keys[e.key] = false;
});

// Mouse tracking for paddle control
let mouseY = canvas.height / 2;
document.addEventListener('mousemove', (e) => {
    const rect = canvas.getBoundingClientRect();
    mouseY = e.clientY - rect.top;
});

// Update player paddle position
function updatePlayerPaddle() {
    // Mouse control
    if (mouseY < canvas.height - paddle.height / 2) {
        paddle.y = Math.max(0, Math.min(mouseY - paddle.height / 2, canvas.height - paddle.height));
    }

    // Keyboard control (arrow keys)
    if (keys['ArrowUp']) {
        paddle.y = Math.max(0, paddle.y - paddle.speed);
    }
    if (keys['ArrowDown']) {
        paddle.y = Math.min(canvas.height - paddle.height, paddle.y + paddle.speed);
    }
}

// Update computer paddle with AI
function updateComputerPaddle() {
    const computerCenter = computerPaddle.y + computerPaddle.height / 2;
    
    // Simple AI: follow the ball
    if (computerCenter < ball.y - 40) {
        computerPaddle.y = Math.min(canvas.height - computerPaddle.height, computerPaddle.y + computerPaddle.speed);
    } else if (computerCenter > ball.y + 40) {
        computerPaddle.y = Math.max(0, computerPaddle.y - computerPaddle.speed);
    }
}

// Update ball position and handle collisions
function updateBall() {
    ball.x += ball.speedX;
    ball.y += ball.speedY;

    // Wall collision (top and bottom)
    if (ball.y - ball.radius < 0 || ball.y + ball.radius > canvas.height) {
        ball.speedY = -ball.speedY;
        ball.y = ball.y - ball.radius < 0 ? ball.radius : canvas.height - ball.radius;
    }

    // Player paddle collision
    if (
        ball.x - ball.radius < paddle.x + paddle.width &&
        ball.y > paddle.y &&
        ball.y < paddle.y + paddle.height &&
        ball.speedX < 0
    ) {
        ball.speedX = -ball.speedX;
        ball.x = paddle.x + paddle.width + ball.radius;
        
        // Add spin based on where ball hits paddle
        const deltaY = ball.y - (paddle.y + paddle.height / 2);
        ball.speedY = deltaY * 0.1;
        
        // Increase ball speed gradually
        ball.speedX *= 1.05;
        if (Math.abs(ball.speedX) > ball.maxSpeed) {
            ball.speedX = (ball.speedX > 0 ? 1 : -1) * ball.maxSpeed;
        }
    }

    // Computer paddle collision
    if (
        ball.x + ball.radius > computerPaddle.x &&
        ball.y > computerPaddle.y &&
        ball.y < computerPaddle.y + computerPaddle.height &&
        ball.speedX > 0
    ) {
        ball.speedX = -ball.speedX;
        ball.x = computerPaddle.x - ball.radius;
        
        // Add spin based on where ball hits paddle
        const deltaY = ball.y - (computerPaddle.y + computerPaddle.height / 2);
        ball.speedY = deltaY * 0.1;
        
        // Increase ball speed gradually
        ball.speedX *= 1.05;
        if (Math.abs(ball.speedX) > ball.maxSpeed) {
            ball.speedX = (ball.speedX > 0 ? 1 : -1) * ball.maxSpeed;
        }
    }

    // Score: ball out of bounds
    if (ball.x - ball.radius < 0) {
        computerScore++;
        computerScoreDisplay.textContent = computerScore;
        resetBall();
    } else if (ball.x + ball.radius > canvas.width) {
        playerScore++;
        playerScoreDisplay.textContent = playerScore;
        resetBall();
    }
}

// Reset ball to center
function resetBall() {
    ball.x = canvas.width / 2;
    ball.y = canvas.height / 2;
    ball.speedX = (Math.random() > 0.5 ? 1 : -1) * 5;
    ball.speedY = (Math.random() > 0.5 ? 1 : -1) * 5;
}

// Draw functions
function drawPaddle(paddle) {
    ctx.fillStyle = '#667eea';
    ctx.fillRect(paddle.x, paddle.y, paddle.width, paddle.height);
    ctx.strokeStyle = '#764ba2';
    ctx.lineWidth = 2;
    ctx.strokeRect(paddle.x, paddle.y, paddle.width, paddle.height);
}

function drawBall() {
    ctx.fillStyle = '#fff';
    ctx.beginPath();
    ctx.arc(ball.x, ball.y, ball.radius, 0, Math.PI * 2);
    ctx.fill();
    
    ctx.strokeStyle = '#667eea';
    ctx.lineWidth = 2;
    ctx.stroke();
}

function drawCenter() {
    ctx.strokeStyle = 'rgba(102, 126, 234, 0.3)';
    ctx.setLineDash([10, 10]);
    ctx.beginPath();
    ctx.moveTo(canvas.width / 2, 0);
    ctx.lineTo(canvas.width / 2, canvas.height);
    ctx.stroke();
    ctx.setLineDash([]);
}

// Main game loop
function gameLoop() {
    // Clear canvas
    ctx.fillStyle = '#000';
    ctx.fillRect(0, 0, canvas.width, canvas.height);

    // Draw center line
    drawCenter();

    // Update game state
    updatePlayerPaddle();
    updateComputerPaddle();
    updateBall();

    // Draw game objects
    drawPaddle(paddle);
    drawPaddle(computerPaddle);
    drawBall();

    requestAnimationFrame(gameLoop);
}

// Start the game
gameLoop();
