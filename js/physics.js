export const GRAVITY = 1800;
export const MAX_FALL = 900;

export function aabbOverlap(a, b) {
  return (
    a.x < b.x + b.w &&
    a.x + a.w > b.x &&
    a.y < b.y + b.h &&
    a.y + a.h > b.y
  );
}

export function resolvePlatformCollisions(entity, platforms) {
  entity.grounded = false;
  entity.vy = Math.min(entity.vy, MAX_FALL);

  const nextX = entity.x + entity.vx * entity.dt;
  const nextY = entity.y + entity.vy * entity.dt;

  let newX = nextX;
  let newY = nextY;

  // Horizontal pass
  const hBox = { x: newX, y: entity.y, w: entity.w, h: entity.h };
  for (const p of platforms) {
    if (aabbOverlap(hBox, p)) {
      if (entity.vx > 0) newX = p.x - entity.w;
      else if (entity.vx < 0) newX = p.x + p.w;
    }
  }

  // Vertical pass
  const vBox = { x: newX, y: newY, w: entity.w, h: entity.h };
  for (const p of platforms) {
    if (aabbOverlap(vBox, p)) {
      if (entity.vy > 0) {
        newY = p.y - entity.h;
        entity.vy = 0;
        entity.grounded = true;
      } else if (entity.vy < 0) {
        newY = p.y + p.h;
        entity.vy = 0;
      }
    }
  }

  entity.x = newX;
  entity.y = newY;
}

export function applyGravity(entity, dt) {
  if (!entity.grounded) {
    entity.vy += GRAVITY * dt;
  }
}

export function movePatrol(entity, dt, leftBound, rightBound) {
  entity.x += entity.vx * dt;
  if (entity.x <= leftBound) {
    entity.x = leftBound;
    entity.vx = Math.abs(entity.vx);
    entity.facing = 1;
  } else if (entity.x + entity.w >= rightBound) {
    entity.x = rightBound - entity.w;
    entity.vx = -Math.abs(entity.vx);
    entity.facing = -1;
  }
}

export function resolvePatrolGround(entity, platforms, dt) {
  entity.grounded = false;
  entity.vy += GRAVITY * dt;
  entity.vy = Math.min(entity.vy, MAX_FALL);

  let newY = entity.y + entity.vy * dt;
  const box = { x: entity.x, y: newY, w: entity.w, h: entity.h };

  for (const p of platforms) {
    if (aabbOverlap(box, p) && entity.vy >= 0) {
      newY = p.y - entity.h;
      entity.vy = 0;
      entity.grounded = true;
    }
  }
  entity.y = newY;
}
