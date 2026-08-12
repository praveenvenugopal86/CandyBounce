import { initInput, isDown, consumeKey } from './input.js';
import {
  applyGravity,
  resolvePlatformCollisions,
  aabbOverlap,
  movePatrol,
  resolvePatrolGround,
} from './physics.js';
import {
  resetGameState,
  spawnParticle,
  updateParticles,
  COLORS,
} from './entities.js';
import { drawWorld } from './render.js';

const CANVAS_W = 800;
const CANVAS_H = 450;

const MOVE_ACCEL = 1200;
const MAX_SPEED = 140;
const SUGAR_MAX_SPEED = 220;
const FRICTION = 1400;
const JUMP_FORCE = -560;
const COYOTE_TIME = 0.18;
const JUMP_BUFFER = 0.15;
const SUGAR_RUSH_DURATION = 5;
const INVULN_DURATION = 2;

const STATES = {
  START: 'start',
  PLAYING: 'playing',
  WIN: 'win',
  LOSE: 'lose',
};

class Game {
  constructor() {
    this.canvas = document.getElementById('game-canvas');
    this.ctx = this.canvas.getContext('2d');
    this.state = STATES.START;
    this.gameState = null;
    this.time = 0;
    this.lastTime = 0;

    this.overlayStart = document.getElementById('overlay-start');
    this.overlayWin = document.getElementById('overlay-win');
    this.overlayLose = document.getElementById('overlay-lose');
    this.hud = document.getElementById('hud');
    this.hudLives = document.getElementById('hud-lives');
    this.hudScore = document.getElementById('hud-score');
    this.hudPowerup = document.getElementById('hud-powerup');
    this.winScore = document.getElementById('win-score');
    this.loseScore = document.getElementById('lose-score');

    initInput();
    this.setupEvents();
    this.resize();
    window.addEventListener('resize', () => this.resize());

    requestAnimationFrame((t) => this.loop(t));
  }

  setupEvents() {
    this.canvas.addEventListener('click', () => {
      if (this.state === STATES.START) this.startGame();
    });

    document.getElementById('btn-restart-win').addEventListener('click', () => {
      this.startGame();
    });
    document.getElementById('btn-restart-lose').addEventListener('click', () => {
      this.startGame();
    });
  }

  resize() {
    this.canvas.width = CANVAS_W;
    this.canvas.height = CANVAS_H;
  }

  startGame() {
    this.gameState = resetGameState();
    this.state = STATES.PLAYING;
    this.time = 0;
    this.showOverlays();
    this.updateHUD();
  }

  showOverlays() {
    this.overlayStart.classList.toggle('hidden', this.state !== STATES.START);
    this.overlayWin.classList.toggle('hidden', this.state !== STATES.WIN);
    this.overlayLose.classList.toggle('hidden', this.state !== STATES.LOSE);
    this.hud.classList.toggle('hidden', this.state !== STATES.PLAYING);
  }

  updateHUD() {
    if (!this.gameState) return;
    const gs = this.gameState;

    this.hudLives.innerHTML = '';
    for (let i = 0; i < gs.maxLives; i++) {
      const heart = document.createElement('span');
      heart.className = 'heart' + (i >= gs.lives ? ' lost' : '');
      heart.textContent = '♥';
      this.hudLives.appendChild(heart);
    }

    this.hudScore.textContent = `Score: ${gs.score}`;

    if (gs.player.sugarRush && gs.player.sugarRushTimer > 0) {
      this.hudPowerup.classList.remove('hidden');
      this.hudPowerup.textContent = `⚡ Sugar Rush ${gs.player.sugarRushTimer.toFixed(1)}s`;
    } else {
      this.hudPowerup.classList.add('hidden');
    }
  }

  loop(timestamp) {
    const dt = Math.min((timestamp - this.lastTime) / 1000, 0.05);
    this.lastTime = timestamp;

    if (this.state === STATES.START) {
      if (isDown('jump') || consumeKey('Space')) {
        this.startGame();
      }
    } else if (this.state === STATES.PLAYING) {
      this.time += dt;
      this.update(dt);
      this.updateHUD();
    }

    this.render();
    requestAnimationFrame((t) => this.loop(t));
  }

  update(dt) {
    const gs = this.gameState;
    const player = gs.player;
    player.dt = dt;

    this.updatePlayer(player, gs, dt);
    this.updateEnemies(gs, dt);
    this.updateCollectibles(gs, dt);
    this.updateCamera(gs);
    updateParticles(gs.particles, dt);

    if (aabbOverlap(player, gs.goal)) {
      this.win();
    }
  }

  updatePlayer(player, gs, dt) {
    const wasGrounded = player.grounded;
    const maxSpeed = player.sugarRush ? SUGAR_MAX_SPEED : MAX_SPEED;

    // Horizontal movement
    if (isDown('left')) {
      player.vx -= MOVE_ACCEL * dt;
      player.facing = -1;
    } else if (isDown('right')) {
      player.vx += MOVE_ACCEL * dt;
      player.facing = 1;
    } else {
      if (player.vx > 0) player.vx = Math.max(0, player.vx - FRICTION * dt);
      else if (player.vx < 0) player.vx = Math.min(0, player.vx + FRICTION * dt);
    }
    player.vx = Math.max(-maxSpeed, Math.min(maxSpeed, player.vx));

    // Coyote time & jump buffer
    if (player.grounded) {
      player.coyoteTimer = COYOTE_TIME;
    } else {
      player.coyoteTimer = Math.max(0, player.coyoteTimer - dt);
    }

    if (isDown('jump')) {
      player.jumpBuffer = JUMP_BUFFER;
    } else {
      player.jumpBuffer = Math.max(0, player.jumpBuffer - dt);
    }

    if (player.jumpBuffer > 0 && player.coyoteTimer > 0) {
      player.vy = JUMP_FORCE;
      player.grounded = false;
      player.coyoteTimer = 0;
      player.jumpBuffer = 0;
    }

    // Variable jump height (release early = shorter jump, still forgiving)
    if (!isDown('jump') && player.vy < -240) {
      player.vy = -240;
    }

    applyGravity(player, dt);
    resolvePlatformCollisions(player, gs.platforms);

    // Landing squash
    if (!wasGrounded && player.grounded) {
      player.landSquash = 0.15;
    }
    if (player.landSquash > 0) player.landSquash -= dt;

    // Animation state
    player.animTime += dt;
    if (!player.grounded) {
      player.animState = 'jump';
    } else if (Math.abs(player.vx) > 20) {
      player.animState = 'run';
    } else {
      player.animState = 'idle';
    }

    // Sugar rush timer
    if (player.sugarRush) {
      player.sugarRushTimer -= dt;
      if (player.sugarRushTimer <= 0) {
        player.sugarRush = false;
        player.sugarRushTimer = 0;
        if (Math.abs(player.vx) > MAX_SPEED) {
          player.vx = Math.sign(player.vx) * MAX_SPEED;
        }
      }
    }

    // Invulnerability
    if (player.invulnTimer > 0) {
      player.invulnTimer -= dt;
      player.invulnFlash += dt;
    }

    // Fall off world
    if (player.y > gs.levelHeight + 100) {
      this.damagePlayer(gs);
      this.respawnPlayer(gs);
    }
  }

  updateEnemies(gs, dt) {
    for (const enemy of gs.enemies) {
      enemy.animTime += dt;
      movePatrol(enemy, dt, enemy.patrolLeft, enemy.patrolRight);
      resolvePatrolGround(enemy, gs.platforms, dt);

      if (
        gs.player.invulnTimer <= 0 &&
        aabbOverlap(gs.player, enemy)
      ) {
        enemy.squish = 1;
        this.damagePlayer(gs);
      }
      if (enemy.squish > 0) enemy.squish = Math.max(0, enemy.squish - dt * 3);
    }
  }

  updateCollectibles(gs, dt) {
    const player = gs.player;

    for (const coin of gs.coins) {
      if (coin.collected) {
        if (coin.popTimer > 0) coin.popTimer -= dt;
        continue;
      }
      coin.animTime += dt;
      if (aabbOverlap(player, coin)) {
        coin.collected = true;
        coin.popTimer = 0.3;
        gs.score += 100;
        spawnParticle(gs.particles, coin.x + coin.w / 2, coin.y + coin.h / 2, COLORS.lemon, 8);
      }
    }

    for (const pu of gs.powerUps) {
      if (pu.collected) continue;
      pu.animTime += dt;
      if (aabbOverlap(player, pu)) {
        pu.collected = true;
        player.sugarRush = true;
        player.sugarRushTimer = SUGAR_RUSH_DURATION;
        gs.score += 50;
        spawnParticle(gs.particles, pu.x + pu.w / 2, pu.y + pu.h / 2, COLORS.bubblegum, 12);
      }
    }

    gs.goal.animTime += dt;
  }

  damagePlayer(gs) {
    gs.lives -= 1;
    gs.player.invulnTimer = INVULN_DURATION;
    gs.player.invulnFlash = 0;

    if (gs.lives <= 0) {
      this.lose();
    } else {
      this.respawnPlayer(gs);
    }
  }

  respawnPlayer(gs) {
    const spawn = { x: 60, y: 344 };
    gs.player.x = spawn.x;
    gs.player.y = spawn.y;
    gs.player.vx = 0;
    gs.player.vy = 0;
    gs.player.grounded = false;
    gs.player.sugarRush = false;
    gs.player.sugarRushTimer = 0;
  }

  updateCamera(gs) {
    const player = gs.player;
    const targetX = player.x + player.w / 2 - CANVAS_W / 2;
    const targetY = player.y + player.h / 2 - CANVAS_H / 2;

    gs.camera.x += (targetX - gs.camera.x) * 0.08;
    gs.camera.y += (targetY - gs.camera.y) * 0.08;

    gs.camera.x = Math.max(0, Math.min(gs.camera.x, gs.levelWidth - CANVAS_W));
    gs.camera.y = Math.max(0, Math.min(gs.camera.y, gs.levelHeight - CANVAS_H));
  }

  win() {
    this.state = STATES.WIN;
    this.winScore.textContent = `Final Score: ${this.gameState.score}`;
    this.showOverlays();
  }

  lose() {
    this.state = STATES.LOSE;
    this.loseScore.textContent = `Score: ${this.gameState.score}`;
    this.showOverlays();
  }

  render() {
    this.ctx.clearRect(0, 0, CANVAS_W, CANVAS_H);

    if (this.state === STATES.START) {
      this.renderStartPreview();
    } else if (this.gameState) {
      drawWorld(this.ctx, this.gameState, this.time);
    }
  }

  renderStartPreview() {
    const preview = resetGameState();
    preview.camera.x = 0;
    drawWorld(this.ctx, preview, this.time);
  }
}

new Game();
