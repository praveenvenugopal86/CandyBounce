import { createPlatform } from './entities.js';

/**
 * Hand-authored candy level ~2400px wide, ~20-30s clear time.
 * Features: ground run, gaps, vertical climb, enemy mid-level,
 * Sugar Rush before long jump, goal portal at end.
 */
export function createLevel() {
  const platforms = [
    // Starting ground
    createPlatform(0, 380, 400, 70, 'cream'),
    // First gap platform
    createPlatform(480, 380, 200, 70, 'mint'),
    // Mid floating platforms
    createPlatform(720, 320, 120, 24, 'bubblegum'),
    createPlatform(880, 260, 100, 24, 'lemon'),
    createPlatform(1020, 320, 140, 24, 'mint'),
    // Vertical section - climb up
    createPlatform(1180, 380, 160, 70, 'cream'),
    createPlatform(1280, 280, 80, 24, 'bubblegum'),
    createPlatform(1360, 200, 80, 24, 'lemon'),
    createPlatform(1440, 280, 100, 24, 'mint'),
    // Upper path with enemy patrol platform
    createPlatform(1560, 340, 280, 30, 'cream'),
    // Long jump section - lower platform with power-up area
    createPlatform(1880, 380, 120, 70, 'mint'),
    // Landing after long jump
    createPlatform(2100, 340, 160, 30, 'lemon'),
    // Final stretch to goal
    createPlatform(2300, 380, 200, 70, 'cream'),
  ];

  const coins = [
    { x: 120, y: 370 },
    { x: 200, y: 370 },
    { x: 320, y: 370 },
    { x: 560, y: 370 },
    { x: 780, y: 310 },
    { x: 930, y: 250 },
    { x: 1080, y: 310 },
    { x: 1240, y: 370 },
    { x: 1320, y: 270 },
    { x: 1400, y: 190 },
    { x: 1480, y: 270 },
    { x: 1700, y: 330 },
    { x: 1780, y: 330 },
    { x: 1940, y: 370 },
    { x: 2180, y: 330 },
    { x: 2380, y: 370 },
  ];

  const enemies = [
    {
      x: 1620,
      y: 308,
      patrolLeft: 1570,
      patrolRight: 1820,
      speed: 70,
    },
  ];

  const powerUps = [
    { x: 1920, y: 370 },
  ];

  return {
    width: 2500,
    height: 450,
    spawn: { x: 60, y: 344 },
    goal: { x: 2440, y: 300 },
    platforms,
    coins,
    enemies,
    powerUps,
  };
}
