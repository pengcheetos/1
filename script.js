const canvas = document.getElementById("game");
const ctx = canvas.getContext("2d");

const scoreEl = document.getElementById("score");
const levelEl = document.getElementById("level");
const statusEl = document.getElementById("status");
const gameOverEl = document.getElementById("gameOver");
const finalScoreEl = document.getElementById("finalScore");
const restartBtn = document.getElementById("restart");

const WIDTH = canvas.width;
const HEIGHT = canvas.height;
const gravity = 0.4;
const jumpVelocity = -10;
const moveSpeed = 3.2;

const themes = [
  "Backrooms",
  "SCP",
  "FNaF",
  "Y2K",
  "Liminal",
];

const platformTypes = [
  { name: "scp", color: "#6f8bc9", bounce: 1, unstable: false },
  { name: "fnaf", color: "#a04c5a", bounce: 1, unstable: true },
  { name: "liminal", color: "#9fb36a", bounce: 1.15, unstable: false },
  { name: "y2k", color: "#67e0e0", bounce: 1.4, unstable: false },
];

const state = {
  player: {
    x: WIDTH / 2,
    y: HEIGHT - 120,
    vx: 0,
    vy: 0,
    width: 34,
    height: 42,
  },
  platforms: [],
  score: 0,
  highScore: 0,
  isRunning: true,
  scrollOffset: 0,
  flickerTimer: 0,
};

const keys = {
  left: false,
  right: false,
};

const spawnPlatforms = () => {
  state.platforms = [];
  let y = HEIGHT - 60;
  for (let i = 0; i < 10; i += 1) {
    state.platforms.push(createPlatform(y));
    y -= 60 + Math.random() * 50;
  }
};

const createPlatform = (y) => {
  const type = platformTypes[Math.floor(Math.random() * platformTypes.length)];
  const width = 70 + Math.random() * 30;
  return {
    x: Math.random() * (WIDTH - width),
    y,
    width,
    height: 12,
    type,
    active: true,
  };
};

const resetGame = () => {
  state.player.x = WIDTH / 2;
  state.player.y = HEIGHT - 120;
  state.player.vx = 0;
  state.player.vy = jumpVelocity;
  state.score = 0;
  state.scrollOffset = 0;
  state.isRunning = true;
  state.flickerTimer = 0;
  statusEl.textContent = "存活";
  gameOverEl.classList.add("hidden");
  spawnPlatforms();
};

const updatePlatforms = () => {
  const player = state.player;
  if (player.y < HEIGHT * 0.4 && player.vy < 0) {
    const delta = HEIGHT * 0.4 - player.y;
    player.y = HEIGHT * 0.4;
    state.scrollOffset += delta;
    state.score = Math.floor(state.scrollOffset);
  }

  state.platforms.forEach((platform) => {
    platform.y += player.vy < 0 ? -0.5 : 0;
    if (platform.type.name === "fnaf") {
      platform.active = state.flickerTimer % 60 < 40;
    }
  });

  while (state.platforms.length < 12) {
    const highest = Math.min(...state.platforms.map((p) => p.y));
    state.platforms.push(createPlatform(highest - (50 + Math.random() * 70)));
  }

  state.platforms = state.platforms.filter((platform) => platform.y < HEIGHT + 40);
};

const handleCollisions = () => {
  const player = state.player;
  if (player.vy > 0) {
    state.platforms.forEach((platform) => {
      if (!platform.active) return;
      const withinX =
        player.x + player.width > platform.x &&
        player.x < platform.x + platform.width;
      const withinY =
        player.y + player.height > platform.y &&
        player.y + player.height < platform.y + platform.height + 8;
      if (withinX && withinY) {
        player.vy = jumpVelocity * platform.type.bounce;
        if (platform.type.unstable) {
          platform.active = false;
        }
      }
    });
  }
};

const updatePlayer = () => {
  const player = state.player;
  player.vx = 0;
  if (keys.left) player.vx = -moveSpeed;
  if (keys.right) player.vx = moveSpeed;

  player.x += player.vx;
  player.y += player.vy;
  player.vy += gravity;

  if (player.x < -player.width) player.x = WIDTH;
  if (player.x > WIDTH) player.x = -player.width;

  handleCollisions();

  if (player.y > HEIGHT + 80) {
    endGame();
  }
};

const endGame = () => {
  state.isRunning = false;
  state.highScore = Math.max(state.highScore, state.score);
  finalScoreEl.textContent = state.highScore;
  statusEl.textContent = "沉没";
  gameOverEl.classList.remove("hidden");
};

const drawBackground = () => {
  ctx.fillStyle = "#0c1524";
  ctx.fillRect(0, 0, WIDTH, HEIGHT);
  ctx.fillStyle = "rgba(120, 160, 190, 0.1)";
  for (let i = 0; i < 50; i += 1) {
    ctx.beginPath();
    ctx.arc(
      (i * 73) % WIDTH,
      (i * 151 + state.scrollOffset * 0.2) % HEIGHT,
      2 + (i % 3),
      0,
      Math.PI * 2
    );
    ctx.fill();
  }
};

const drawPlatforms = () => {
  state.platforms.forEach((platform) => {
    if (!platform.active) return;
    ctx.fillStyle = platform.type.color;
    ctx.shadowColor = platform.type.color;
    ctx.shadowBlur = 12;
    ctx.fillRect(platform.x, platform.y, platform.width, platform.height);
    ctx.shadowBlur = 0;
  });
};

const drawCthulhu = () => {
  const player = state.player;
  const centerX = player.x + player.width / 2;
  const centerY = player.y + player.height / 2;

  ctx.save();
  ctx.translate(centerX, centerY);

  ctx.fillStyle = "#5ad6a8";
  ctx.beginPath();
  ctx.ellipse(0, 0, 18, 20, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#2b3f35";
  ctx.fillRect(-14, 6, 28, 6);

  ctx.fillStyle = "#263c32";
  ctx.beginPath();
  ctx.moveTo(-8, 6);
  ctx.bezierCurveTo(-18, 20, -6, 26, -6, 32);
  ctx.bezierCurveTo(-6, 20, -2, 18, 0, 12);
  ctx.fill();

  ctx.beginPath();
  ctx.moveTo(8, 6);
  ctx.bezierCurveTo(18, 20, 6, 26, 6, 32);
  ctx.bezierCurveTo(6, 20, 2, 18, 0, 12);
  ctx.fill();

  ctx.fillStyle = "#1c2b24";
  ctx.beginPath();
  ctx.arc(-6, -4, 3, 0, Math.PI * 2);
  ctx.arc(6, -4, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.strokeStyle = "#2e4f41";
  ctx.lineWidth = 3;
  ctx.beginPath();
  ctx.moveTo(-10, -16);
  ctx.lineTo(-20, -26);
  ctx.moveTo(10, -16);
  ctx.lineTo(20, -26);
  ctx.stroke();

  ctx.restore();
};

const updateTheme = () => {
  const index = Math.floor(state.score / 300) % themes.length;
  levelEl.textContent = themes[index];
};

const loop = () => {
  if (!state.isRunning) return;
  state.flickerTimer += 1;
  updatePlayer();
  updatePlatforms();
  updateTheme();

  drawBackground();
  drawPlatforms();
  drawCthulhu();

  scoreEl.textContent = state.score;

  requestAnimationFrame(loop);
};

window.addEventListener("keydown", (event) => {
  if (event.key === "ArrowLeft") keys.left = true;
  if (event.key === "ArrowRight") keys.right = true;
});

window.addEventListener("keyup", (event) => {
  if (event.key === "ArrowLeft") keys.left = false;
  if (event.key === "ArrowRight") keys.right = false;
});

restartBtn.addEventListener("click", () => {
  resetGame();
  loop();
});

resetGame();
loop();
