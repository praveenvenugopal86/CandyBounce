import { createLevel } from './level.js';

export const COLORS = {
  bubblegum: '#ff8ec8',
  bubblegumDark: '#e86aab',
  mint: '#7ee8c7',
  mintDark: '#5bc9a8',
  lemon: '#fff176',
  lemonDark: '#f5d547',
  sky: '#a8d8ff',
  skyDark: '#7bb8e8',
  cream: '#fff8f0',
  creamDark: '#f0e4d4',
  purple: '#c9a0dc',
  purpleDark: '#a67fbe',
};

export function createPlayer(x, y) {
  return {
    type: 'player',
    x,
    y,
    w: 28,
    h: 36,
    vx: 0,
    vy: 0,
    grounded: false,
    facing: 1,
    dt: 0,
    animTime: 0,
    animState: 'idle',
    sugarRush: false,
    sugarRushTimer: 0,
    invulnTimer: 0,
    invulnFlash: 0,
    jumpBuffer: 0,
    coyoteTimer: 0,
    landSquash: 0,
  };
}

export function createEnemy(x, y, patrolLeft, patrolRight, speed = 80) {
  return {
    type: 'enemy',
    x,
    y,
    w: 36,
    h: 32,
    vx: speed,
    vy: 0,
    facing: 1,
    grounded: false,
    patrolLeft,
    patrolRight,
    animTime: 0,
    squish: 0,
  };
}

export function createCoin(x, y) {
  return {
    type: 'coin',
    x: x - 10,
    y: y - 10,
    w: 20,
    h: 20,
    collected: false,
    animTime: Math.random() * Math.PI * 2,
    popTimer: 0,
    baseY: y - 10,
  };
}

export function createPowerUp(x, y) {
  return {
    type: 'powerup',
    x: x - 14,
    y: y - 14,
    w: 28,
    h: 28,
    collected: false,
    animTime: 0,
    baseY: y - 14,
  };
}

export function createGoal(x, y) {
  return {
    type: 'goal',
    x,
    y,
    w: 40,
    h: 80,
    animTime: 0,
    reached: false,
  };
}

export function createPlatform(x, y, w, h, color = 'mint') {
  return { x, y, w, h, color };
}

export function resetGameState() {
  const level = createLevel();
  return {
    player: createPlayer(level.spawn.x, level.spawn.y),
    platforms: level.platforms,
    coins: level.coins.map((c) => createCoin(c.x, c.y)),
    enemies: level.enemies.map((e) =>
      createEnemy(e.x, e.y, e.patrolLeft, e.patrolRight, e.speed)
    ),
    powerUps: level.powerUps.map((p) => createPowerUp(p.x, p.y)),
    goal: createGoal(level.goal.x, level.goal.y),
    camera: { x: 0, y: 0 },
    score: 0,
    lives: 3,
    maxLives: 3,
    levelWidth: level.width,
    levelHeight: level.height,
    particles: [],
  };
}

export function spawnParticle(particles, x, y, color, count = 6) {
  for (let i = 0; i < count; i++) {
    const angle = (Math.PI * 2 * i) / count + Math.random() * 0.5;
    const speed = 60 + Math.random() * 120;
    particles.push({
      x,
      y,
      vx: Math.cos(angle) * speed,
      vy: Math.sin(angle) * speed - 40,
      life: 0.4 + Math.random() * 0.3,
      maxLife: 0.7,
      color,
      size: 3 + Math.random() * 4,
    });
  }
}

export function updateParticles(particles, dt) {
  for (let i = particles.length - 1; i >= 0; i--) {
    const p = particles[i];
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    p.vy += 400 * dt;
    p.life -= dt;
    if (p.life <= 0) particles.splice(i, 1);
  }
}
