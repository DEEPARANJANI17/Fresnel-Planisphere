const canvas = document.getElementById("gameCanvas");
const ctx = canvas.getContext("2d");

const hudLevel = document.getElementById("hud-level");
const hudStars = document.getElementById("hud-stars");
const hudTime = document.getElementById("hud-time");
const hudLives = document.getElementById("hud-lives");
const hudScore = document.getElementById("hud-score");
const btnRestart = document.getElementById("btn-restart");

const overlay = document.getElementById("overlay");
const overlayTitle = document.getElementById("overlay-title");
const overlaySubtitle = document.getElementById("overlay-subtitle");
const overlayInstructions = document.getElementById("overlay-instructions");
const btnAction = document.getElementById("btn-action");

const W = canvas.width;
const H = canvas.height;

// 6 Levels in Simple English
const LEVELS = [
  {
    name: "Level 1: Coastal Lens",
    subtitle: "No sea-fog! Spin the wheel (Q/E or Click) and align 2 star nodes.",
    duration: 0,
    nodes: [
      { x: 240, y: 260, polarity: "+" },
      { x: 560, y: 260, polarity: "-" }
    ],
    fogBands: []
  },
  {
    name: "Level 2: Sea-Fog Drift",
    subtitle: "Pair + and - nodes while dodging the sea-fog band!",
    duration: 35,
    nodes: [
      { x: 200, y: 150, polarity: "+" },
      { x: 600, y: 150, polarity: "-" },
      { x: 400, y: 390, polarity: "+" }
    ],
    fogBands: [
      { x: 0, y: 220, w: 800, h: 36, vy: 85 }
    ]
  },
  {
    name: "Level 3: Twin Beacons",
    subtitle: "4 star nodes and 2 sweeping sea-fog bands!",
    duration: 38,
    nodes: [
      { x: 180, y: 140, polarity: "+" },
      { x: 620, y: 140, polarity: "-" },
      { x: 180, y: 390, polarity: "-" },
      { x: 620, y: 390, polarity: "+" }
    ],
    fogBands: [
      { x: 0, y: 180, w: 800, h: 34, vy: 95 },
      { x: 0, y: 340, w: 800, h: 34, vy: -95 }
    ]
  },
  {
    name: "Level 4: Prism Reef",
    subtitle: "5 star nodes! Spin the mask and dodge fast fog bands.",
    duration: 40,
    nodes: [
      { x: 400, y: 100, polarity: "+" },
      { x: 160, y: 250, polarity: "-" },
      { x: 640, y: 250, polarity: "+" },
      { x: 240, y: 410, polarity: "-" },
      { x: 560, y: 410, polarity: "+" }
    ],
    fogBands: [
      { x: 0, y: 140, w: 800, h: 32, vy: 115 },
      { x: 0, y: 360, w: 800, h: 32, vy: -115 }
    ]
  },
  {
    name: "Level 5: Stormy Lighthouse",
    subtitle: "5 nodes and 3 sea-fog bands! Stay sharp.",
    duration: 42,
    nodes: [
      { x: 140, y: 120, polarity: "+" },
      { x: 660, y: 120, polarity: "-" },
      { x: 400, y: 260, polarity: "+" },
      { x: 140, y: 410, polarity: "-" },
      { x: 660, y: 410, polarity: "+" }
    ],
    fogBands: [
      { x: 0, y: 120, w: 800, h: 30, vy: 125 },
      { x: 0, y: 260, w: 800, h: 30, vy: -125 },
      { x: 0, y: 400, w: 800, h: 30, vy: 110 }
    ]
  },
  {
    name: "Level 6: Grand Planisphere",
    subtitle: "Final stage! Align all 6 star nodes to open the sky portal.",
    duration: 45,
    nodes: [
      { x: 140, y: 110, polarity: "+" },
      { x: 400, y: 110, polarity: "-" },
      { x: 660, y: 110, polarity: "+" },
      { x: 140, y: 410, polarity: "-" },
      { x: 400, y: 410, polarity: "+" },
      { x: 660, y: 410, polarity: "-" }
    ],
    fogBands: [
      { x: 0, y: 140, w: 800, h: 32, vy: 135 },
      { x: 0, y: 260, w: 800, h: 32, vy: -140 },
      { x: 0, y: 380, w: 800, h: 32, vy: 130 }
    ]
  }
];

let state = "start";
let currentLevelIndex = 0;
let score = 0;
let bestScore = Number(localStorage.getItem("fresnelBestScore") || 0);
let lives = 3;
let timeLeft = 0;
let invulnTimer = 0;
let wheelAngle = 0;

let player = { x: 400, y: 260, r: 15, speed: 240 };
let nodes = [];
let fogBands = [];
const keys = {};

window.addEventListener("keydown", (e) => {
  const key = e.key.toLowerCase();
  keys[key] = true;
  if (["arrowup", "arrowdown", "arrowleft", "arrowright", " "].includes(key)) {
    e.preventDefault();
  }
  if ((key === "enter" || key === " ") && state !== "playing") {
    btnAction.click();
  }
  if (key === "r" && state === "playing") {
    btnRestart.click();
  }
  if (key === "p" && (state === "playing" || state === "paused")) {
    if (state === "playing") {
      state = "paused";
      showOverlay("Game Paused", "Take a breath!", "Press P or click Resume to continue.", "Resume");
    } else {
      state = "playing";
      overlay.classList.add("hidden");
    }
  }
  if (state === "playing") {
    if (key === "q") wheelAngle -= 0.45;
    if (key === "e") wheelAngle += 0.45;
  }
});

window.addEventListener("keyup", (e) => {
  keys[e.key.toLowerCase()] = false;
});

canvas.addEventListener("click", () => {
  if (state === "playing") {
    wheelAngle += 0.6;
  }
});

btnRestart.addEventListener("click", () => {
  if (state === "game_over" || state === "game_win") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
  }
  startLevel(currentLevelIndex);
});

btnAction.addEventListener("click", () => {
  if (state === "paused") {
    state = "playing";
    overlay.classList.add("hidden");
  } else if (state === "start") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
    startLevel(0);
  } else if (state === "level_win") {
    currentLevelIndex++;
    startLevel(currentLevelIndex);
  } else if (state === "game_over" || state === "game_win") {
    currentLevelIndex = 0;
    score = 0;
    lives = 3;
    startLevel(0);
  }
});

function startLevel(idx) {
  const cfg = LEVELS[idx];
  state = "playing";
  timeLeft = cfg.duration;
  invulnTimer = 1.0;
  wheelAngle = 0;

  player = { x: 400, y: 260, r: 15, speed: 240 };
  nodes = cfg.nodes.map((n) => ({
    x: n.x,
    y: n.y,
    r: 20,
    polarity: n.polarity,
    aligned: false
  }));
  fogBands = cfg.fogBands.map((f) => ({ ...f }));

  overlay.classList.add("hidden");
  updateHUD();
}

function saveBestScore() {
  if (score > bestScore) {
    bestScore = score;
    localStorage.setItem("fresnelBestScore", String(bestScore));
  }
}

function showOverlay(title, subtitle, instructions, buttonText) {
  overlayTitle.textContent = title;
  overlaySubtitle.textContent = subtitle;
  overlayInstructions.innerHTML = instructions;
  btnAction.textContent = buttonText;
  overlay.classList.remove("hidden");
}

function clamp(val, min, max) {
  return Math.max(min, Math.min(max, val));
}

function circleRectCollide(cx, cy, cr, rect) {
  const closestX = clamp(cx, rect.x, rect.x + rect.w);
  const closestY = clamp(cy, rect.y, rect.y + rect.h);
  const dx = cx - closestX;
  const dy = cy - closestY;
  return dx * dx + dy * dy < cr * cr;
}

function update(dt) {
  if (state !== "playing") return;

  const cfg = LEVELS[currentLevelIndex];

  if (cfg.duration > 0) {
    timeLeft -= dt;
    if (timeLeft <= 0) {
      timeLeft = 0;
      state = "game_over";
      saveBestScore();
      showOverlay(
        "Sea-Fog Overwhelmed the Lens!",
        `Score: ${score} (Best: ${bestScore})`,
        "Time ran out before the sky portal opened. Try again!",
        "Try Again"
      );
      updateHUD();
      return;
    }
  }

  if (invulnTimer > 0) invulnTimer -= dt;

  let mx = 0;
  let my = 0;
  if (keys["w"] || keys["arrowup"]) my -= 1;
  if (keys["s"] || keys["arrowdown"]) my += 1;
  if (keys["a"] || keys["arrowleft"]) mx -= 1;
  if (keys["d"] || keys["arrowright"]) mx += 1;

  if (mx !== 0 || my !== 0) {
    const len = Math.hypot(mx, my);
    player.x += (mx / len) * player.speed * dt;
    player.y += (my / len) * player.speed * dt;
    player.x = clamp(player.x, player.r + 14, W - player.r - 14);
    player.y = clamp(player.y, player.r + 14, H - player.r - 14);
  }

  // Align star nodes on contact
  for (const n of nodes) {
    if (!n.aligned && Math.hypot(player.x - n.x, player.y - n.y) < player.r + n.r) {
      n.aligned = true;
      wheelAngle += 0.35;
      score += 60;
    }
  }

  // Sea-fog refraction bands
  for (const f of fogBands) {
    f.y += f.vy * dt;
    if (f.y < 16 || f.y + f.h > H - 16) {
      f.vy *= -1;
      f.y = clamp(f.y, 16, H - 16 - f.h);
    }

    if (invulnTimer <= 0 && circleRectCollide(player.x, player.y, player.r, f)) {
      lives -= 1;
      invulnTimer = 1.4;
      if (lives <= 0) {
        state = "game_over";
        saveBestScore();
        showOverlay(
          "Lost in the Sea-Fog!",
          `Final Score: ${score} (Best: ${bestScore})`,
          "You ran out of lives. Click below to restart from Level 1.",
          "Try Again"
        );
        updateHUD();
        return;
      }
    }
  }

  // Check win
  if (nodes.every((n) => n.aligned)) {
    score += 120 * (currentLevelIndex + 1);
    if (currentLevelIndex + 1 >= LEVELS.length) {
      state = "game_win";
      saveBestScore();
      showOverlay(
        "Sky Portal Opened!",
        `Final Score: ${score} (Best: ${bestScore})`,
        "You mastered the Fresnel Planisphere across all 6 coastal levels!",
        "Play Again"
      );
    } else {
      state = "level_win";
      const nextCfg = LEVELS[currentLevelIndex + 1];
      showOverlay(
        "Constellation Revealed!",
        `Next: ${nextCfg.name}`,
        nextCfg.subtitle,
        "Next Level"
      );
    }
  }

  updateHUD();
}

function updateHUD() {
  const alignedCount = nodes.filter((n) => n.aligned).length;
  hudLevel.textContent = `${currentLevelIndex + 1} / ${LEVELS.length}`;
  hudStars.textContent = `${alignedCount} / ${nodes.length}`;
  hudStars.style.color = alignedCount === nodes.length ? "#4ade80" : "#fef08a";
  hudTime.textContent = LEVELS[currentLevelIndex].duration > 0 ? `${Math.ceil(timeLeft)}s` : "No Limit";
  hudTime.classList.toggle("low-time", state === "playing" && LEVELS[currentLevelIndex].duration > 0 && timeLeft <= 8);
  hudLives.textContent = `${lives}`;
  hudScore.textContent = `${score}`;
}

function drawPlanisphere() {
  // Planisphere rings
  ctx.strokeStyle = "#132947";
  ctx.lineWidth = 2;
  for (const r of [90, 160, 230]) {
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Spinning star-wheel spokes
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(wheelAngle);
  ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 240, Math.sin(a) * 240);
    ctx.stroke();
  }
  ctx.restore();
}

function draw() {
  // Night sky background
  ctx.fillStyle = "#060d18";
  ctx.fillRect(0, 0, W, H);

  // Planisphere rings
  ctx.strokeStyle = "#132947";
  ctx.lineWidth = 2;
  for (const r of [90, 160, 230]) {
    ctx.beginPath();
    ctx.arc(W / 2, H / 2, r, 0, Math.PI * 2);
    ctx.stroke();
  }

  // Spinning star-wheel spokes
  ctx.save();
  ctx.translate(W / 2, H / 2);
  ctx.rotate(wheelAngle);
  ctx.strokeStyle = "rgba(56, 189, 248, 0.2)";
  ctx.lineWidth = 2;
  for (let i = 0; i < 6; i++) {
    const a = (i * Math.PI) / 3;
    ctx.beginPath();
    ctx.moveTo(0, 0);
    ctx.lineTo(Math.cos(a) * 240, Math.sin(a) * 240);
    ctx.stroke();
  }
  ctx.restore();

  // Sea-fog bands
  for (const f of fogBands) {
    ctx.fillStyle = "rgba(148, 163, 184, 0.35)";
    ctx.fillRect(f.x, f.y, f.w, f.h);
    ctx.strokeStyle = "#cbd5e1";
    ctx.lineWidth = 1.5;
    ctx.strokeRect(f.x, f.y, f.w, f.h);
  }

  // Star nodes
  for (const n of nodes) {
    ctx.beginPath();
    ctx.arc(n.x, n.y, n.r, 0, Math.PI * 2);
    ctx.fillStyle = n.aligned ? "#38bdf8" : "#1e293b";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = n.aligned ? "#bae6fd" : "#64748b";
    ctx.stroke();

    ctx.fillStyle = "#ffffff";
    ctx.font = "bold 16px system-ui, sans-serif";
    ctx.textAlign = "center";
    ctx.textBaseline = "middle";
    ctx.fillText(n.polarity, n.x, n.y);
  }
  ctx.textAlign = "left";
  ctx.textBaseline = "alphabetic";

  // Player
  if (invulnTimer <= 0 || Math.floor(invulnTimer * 10) % 2 === 0) {
    ctx.beginPath();
    ctx.arc(player.x, player.y, player.r, 0, Math.PI * 2);
    ctx.fillStyle = "#fde047";
    ctx.fill();
    ctx.lineWidth = 3;
    ctx.strokeStyle = "#fef9c3";
    ctx.stroke();
  }

  // Level banner
  ctx.fillStyle = "rgba(6, 13, 24, 0.75)";
  ctx.fillRect(14, 14, 270, 28);
  ctx.fillStyle = "#7dd3fc";
  ctx.font = "bold 13px system-ui, sans-serif";
  ctx.fillText(LEVELS[currentLevelIndex].name, 22, 33);
}

let lastTime = performance.now();
function loop(now) {
  const dt = Math.min(0.05, (now - lastTime) / 1000);
  lastTime = now;
  update(dt);
  draw();
  requestAnimationFrame(loop);
}

requestAnimationFrame(loop);
