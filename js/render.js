import { COLORS } from './entities.js';

const PLATFORM_COLORS = {
  mint: { fill: COLORS.mint, dark: COLORS.mintDark },
  bubblegum: { fill: COLORS.bubblegum, dark: COLORS.bubblegumDark },
  lemon: { fill: COLORS.lemon, dark: COLORS.lemonDark },
  cream: { fill: COLORS.cream, dark: COLORS.creamDark },
};

export function drawBackground(ctx, camera, levelWidth, time) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;

  const grad = ctx.createLinearGradient(0, 0, 0, h);
  grad.addColorStop(0, '#c4e8ff');
  grad.addColorStop(0.5, COLORS.sky);
  grad.addColorStop(1, '#d4f0ff');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, w, h);

  // Parallax candy clouds
  drawClouds(ctx, camera, time, 0.2, 0.6);
  drawClouds(ctx, camera, time, 0.5, 0.35);

  // Distant candy hills
  ctx.save();
  ctx.translate(-camera.x * 0.15, 0);
  for (let i = 0; i < 6; i++) {
    const hx = i * 500 - 100;
    const hillH = 80 + (i % 3) * 30;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(255,142,200,0.25)' : 'rgba(126,232,199,0.25)';
    ctx.beginPath();
    ctx.ellipse(hx + 200, h - 40, 220, hillH, 0, Math.PI, 0);
    ctx.fill();
  }
  ctx.restore();
}

function drawClouds(ctx, camera, time, parallax, alpha) {
  const w = ctx.canvas.width;
  const h = ctx.canvas.height;
  ctx.save();
  ctx.globalAlpha = alpha;

  for (let i = 0; i < 8; i++) {
    const cx = ((i * 320 - camera.x * parallax + time * 8 * parallax) % (w + 400)) - 200;
    const cy = 40 + (i % 4) * 35 + Math.sin(time + i) * 8;
    drawCloudBlob(ctx, cx, cy, 50 + (i % 3) * 15, i % 2 === 0 ? COLORS.cream : '#fff');
  }
  ctx.restore();
}

function drawCloudBlob(ctx, x, y, size, color) {
  ctx.fillStyle = color;
  ctx.beginPath();
  ctx.arc(x, y, size * 0.5, 0, Math.PI * 2);
  ctx.arc(x + size * 0.4, y - size * 0.15, size * 0.35, 0, Math.PI * 2);
  ctx.arc(x + size * 0.7, y, size * 0.4, 0, Math.PI * 2);
  ctx.arc(x + size * 0.35, y + size * 0.1, size * 0.3, 0, Math.PI * 2);
  ctx.fill();
}

export function drawPlatforms(ctx, platforms, camera) {
  for (const p of platforms) {
    const colors = PLATFORM_COLORS[p.color] || PLATFORM_COLORS.mint;
    const x = p.x - camera.x;
    const y = p.y - camera.y;
    const r = Math.min(12, p.h / 2);

    // Shadow
    ctx.fillStyle = 'rgba(90,61,92,0.12)';
    ctx.beginPath();
    ctx.roundRect(x + 3, y + 4, p.w, p.h, r);
    ctx.fill();

    // Main block
    const grad = ctx.createLinearGradient(x, y, x, y + p.h);
    grad.addColorStop(0, colors.fill);
    grad.addColorStop(1, colors.dark);
    ctx.fillStyle = grad;
    ctx.beginPath();
    ctx.roundRect(x, y, p.w, p.h, r);
    ctx.fill();

    // Candy stripe highlight
    ctx.fillStyle = 'rgba(255,255,255,0.35)';
    ctx.beginPath();
    ctx.roundRect(x + 4, y + 4, p.w - 8, Math.min(8, p.h * 0.2), 4);
    ctx.fill();
  }
}

export function drawCoin(ctx, coin, camera, time) {
  if (coin.collected && coin.popTimer <= 0) return;

  const cx = coin.x + coin.w / 2 - camera.x;
  let cy = coin.y + coin.h / 2 - camera.y;

  if (coin.popTimer > 0) {
    const t = 1 - coin.popTimer / 0.3;
    cy -= t * 30;
    ctx.globalAlpha = 1 - t;
  } else {
    cy += Math.sin(time * 4 + coin.animTime) * 3;
  }

  const spin = Math.abs(Math.sin(time * 5 + coin.animTime));
  const rw = 8 + spin * 4;

  ctx.save();
  ctx.translate(cx, cy);

  // Sparkle
  ctx.fillStyle = COLORS.lemon;
  ctx.beginPath();
  ctx.ellipse(0, 0, rw, 10, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = COLORS.lemonDark;
  ctx.beginPath();
  ctx.ellipse(0, 0, rw * 0.6, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  // Shine
  ctx.fillStyle = 'rgba(255,255,255,0.6)';
  ctx.beginPath();
  ctx.arc(-2, -3, 3, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawPowerUp(ctx, pu, camera, time) {
  if (pu.collected) return;

  const cx = pu.x + pu.w / 2 - camera.x;
  const cy = pu.baseY + pu.h / 2 - camera.y + Math.sin(time * 3) * 4;
  const pulse = 1 + Math.sin(time * 6) * 0.08;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(pulse, pulse);

  // Star burst candy
  ctx.fillStyle = COLORS.lemon;
  drawStar(ctx, 0, 0, 5, 14, 7);

  ctx.fillStyle = COLORS.bubblegum;
  drawStar(ctx, 0, 0, 5, 9, 4.5);

  ctx.fillStyle = '#fff';
  ctx.font = 'bold 9px sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('⚡', 0, 1);

  ctx.restore();
}

function drawStar(ctx, cx, cy, spikes, outerR, innerR) {
  let rot = Math.PI / 2 * 3;
  const step = Math.PI / spikes;
  ctx.beginPath();
  ctx.moveTo(cx, cy - outerR);
  for (let i = 0; i < spikes; i++) {
    ctx.lineTo(cx + Math.cos(rot) * outerR, cy + Math.sin(rot) * outerR);
    rot += step;
    ctx.lineTo(cx + Math.cos(rot) * innerR, cy + Math.sin(rot) * innerR);
    rot += step;
  }
  ctx.closePath();
  ctx.fill();
}

export function drawEnemy(ctx, enemy, camera, time) {
  const x = enemy.x - camera.x;
  const y = enemy.y - camera.y;
  const squish = 1 + Math.sin(time * 4 + enemy.animTime) * 0.06 + enemy.squish * 0.15;
  const w = enemy.w * squish;
  const h = enemy.h / squish;
  const cx = x + enemy.w / 2;
  const cy = y + enemy.h;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(enemy.facing, 1);

  // Gumdrop blob body
  const grad = ctx.createRadialGradient(0, -h * 0.4, 5, 0, -h * 0.3, h * 0.7);
  grad.addColorStop(0, COLORS.purple);
  grad.addColorStop(1, COLORS.purpleDark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.moveTo(-w / 2, 0);
  ctx.bezierCurveTo(-w / 2, -h * 0.9, w / 2, -h * 0.9, w / 2, 0);
  ctx.closePath();
  ctx.fill();

  // Shine
  ctx.fillStyle = 'rgba(255,255,255,0.4)';
  ctx.beginPath();
  ctx.ellipse(-w * 0.15, -h * 0.55, w * 0.12, h * 0.1, -0.3, 0, Math.PI * 2);
  ctx.fill();

  // Eyes
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.ellipse(-6, -h * 0.45, 5, 6, 0, 0, Math.PI * 2);
  ctx.ellipse(6, -h * 0.45, 5, 6, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3d2b4a';
  ctx.beginPath();
  ctx.arc(-5, -h * 0.43, 2.5, 0, Math.PI * 2);
  ctx.arc(7, -h * 0.43, 2.5, 0, Math.PI * 2);
  ctx.fill();

  // Grumpy mouth
  ctx.strokeStyle = '#3d2b4a';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.arc(0, -h * 0.3, 5, 0.2, Math.PI - 0.2);
  ctx.stroke();

  ctx.restore();
}

export function drawGoal(ctx, goal, camera, time) {
  const x = goal.x - camera.x;
  const y = goal.y - camera.y;
  const glow = 0.5 + Math.sin(time * 3) * 0.3;

  // Portal glow
  const cx = x + goal.w / 2;
  const cy = y + goal.h / 2;
  const grad = ctx.createRadialGradient(cx, cy, 5, cx, cy, 45);
  grad.addColorStop(0, `rgba(255,142,200,${glow})`);
  grad.addColorStop(0.5, `rgba(168,216,255,${glow * 0.6})`);
  grad.addColorStop(1, 'rgba(168,216,255,0)');
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.arc(cx, cy, 45, 0, Math.PI * 2);
  ctx.fill();

  // Candy flag pole
  ctx.fillStyle = COLORS.creamDark;
  ctx.fillRect(x + 8, y, 6, goal.h);

  // Swirling portal
  ctx.save();
  ctx.translate(cx + 10, cy);
  ctx.rotate(time * 1.5);
  for (let i = 0; i < 3; i++) {
    ctx.rotate((Math.PI * 2) / 3);
    ctx.fillStyle = i === 0 ? COLORS.bubblegum : i === 1 ? COLORS.mint : COLORS.lemon;
    ctx.beginPath();
    ctx.ellipse(0, 0, 18, 28, 0, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.restore();

  // Flag
  const wave = Math.sin(time * 4) * 3;
  ctx.fillStyle = COLORS.bubblegum;
  ctx.beginPath();
  ctx.moveTo(x + 14, y + 10);
  ctx.lineTo(x + 14 + 30 + wave, y + 20);
  ctx.lineTo(x + 14, y + 30);
  ctx.closePath();
  ctx.fill();
}

export function drawPlayer(ctx, player, camera, time) {
  if (player.invulnTimer > 0 && Math.floor(player.invulnFlash * 10) % 2 === 0) {
    ctx.globalAlpha = 0.4;
  }

  const x = player.x - camera.x;
  const y = player.y - camera.y;

  let sx = 1;
  let sy = 1;

  if (player.landSquash > 0) {
    const t = player.landSquash / 0.15;
    sx = 1 + t * 0.25;
    sy = 1 - t * 0.2;
  } else if (player.animState === 'jump') {
    sx = 0.85;
    sy = 1.15;
  } else if (player.animState === 'run') {
    const bob = Math.sin(time * 12) * 0.05;
    sy = 1 + bob;
    sx = 1 - bob * 0.5;
  } else if (player.animState === 'idle') {
    sy = 1 + Math.sin(time * 3) * 0.03;
  }

  const cx = x + player.w / 2;
  const cy = y + player.h;
  const w = player.w * sx;
  const h = player.h * sy;

  ctx.save();
  ctx.translate(cx, cy);
  ctx.scale(player.facing, 1);

  const bodyColor = player.sugarRush ? COLORS.lemon : COLORS.bubblegum;
  const bodyDark = player.sugarRush ? COLORS.lemonDark : COLORS.bubblegumDark;

  // Body
  const grad = ctx.createLinearGradient(0, -h, 0, 0);
  grad.addColorStop(0, bodyColor);
  grad.addColorStop(1, bodyDark);
  ctx.fillStyle = grad;
  ctx.beginPath();
  ctx.roundRect(-w / 2, -h, w, h, 8);
  ctx.fill();

  // Sugar rush aura
  if (player.sugarRush) {
    ctx.strokeStyle = `rgba(255,241,118,${0.4 + Math.sin(time * 8) * 0.3})`;
    ctx.lineWidth = 3;
    ctx.beginPath();
    ctx.roundRect(-w / 2 - 3, -h - 3, w + 6, h + 6, 10);
    ctx.stroke();
  }

  // Face
  ctx.fillStyle = '#fff';
  ctx.beginPath();
  ctx.arc(-5, -h * 0.65, 4, 0, Math.PI * 2);
  ctx.arc(5, -h * 0.65, 4, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = '#3d2b4a';
  ctx.beginPath();
  ctx.arc(-4, -h * 0.64, 2, 0, Math.PI * 2);
  ctx.arc(6, -h * 0.64, 2, 0, Math.PI * 2);
  ctx.fill();

  // Smile
  ctx.strokeStyle = '#3d2b4a';
  ctx.lineWidth = 1.5;
  ctx.beginPath();
  ctx.arc(0, -h * 0.55, 5, 0.1, Math.PI - 0.1);
  ctx.stroke();

  // Cheek blush
  ctx.fillStyle = 'rgba(255,100,150,0.3)';
  ctx.beginPath();
  ctx.ellipse(-9, -h * 0.55, 3, 2, 0, 0, Math.PI * 2);
  ctx.ellipse(9, -h * 0.55, 3, 2, 0, 0, Math.PI * 2);
  ctx.fill();

  ctx.restore();
  ctx.globalAlpha = 1;
}

export function drawParticles(ctx, particles, camera) {
  for (const p of particles) {
    const alpha = p.life / p.maxLife;
    ctx.globalAlpha = alpha;
    ctx.fillStyle = p.color;
    ctx.beginPath();
    ctx.arc(p.x - camera.x, p.y - camera.y, p.size * alpha, 0, Math.PI * 2);
    ctx.fill();
  }
  ctx.globalAlpha = 1;
}

export function drawWorld(ctx, state, time) {
  drawBackground(ctx, state.camera, state.levelWidth, time);
  drawPlatforms(ctx, state.platforms, state.camera);

  for (const coin of state.coins) drawCoin(ctx, coin, state.camera, time);
  for (const pu of state.powerUps) drawPowerUp(ctx, pu, state.camera, time);
  drawGoal(ctx, state.goal, state.camera, time);
  for (const enemy of state.enemies) drawEnemy(ctx, enemy, state.camera, time);
  drawPlayer(ctx, state.player, state.camera, time);
  drawParticles(ctx, state.particles, state.camera);
}
