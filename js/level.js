import { createPlatform } from './entities.js';

/**
 * Hand-authored candy level ~2400px wide.
 * Tuned for slower, more controlled movement — shorter gaps, gentler climbs.
 */
export function createLevel() {
  const platforms = [
    // Starting ground — longer runway to learn controls
    createPlatform(0, 380, 480, 70, 'cream'),
    // First gap — short and same height
    createPlatform(540, 380, 240, 70, 'mint'),
    // Mid floating platforms — gentle steps up, easy landings
    createPlatform(820, 340, 150, 28, 'bubblegum'),
    createPlatform(1000, 300, 140, 28, 'lemon'),
    createPlatform(1170, 340, 160, 28, 'mint'),
    // Vertical section — climb with forgiving spacing
    createPlatform(1360, 380, 180, 70, 'cream'),
    createPlatform(1480, 300, 100, 28, 'bubblegum'),
    createPlatform(1600, 230, 100, 28, 'lemon'),
    createPlatform(1720, 300, 120, 28, 'mint'),
    // Upper path with enemy — wide safe platforms
    createPlatform(1860, 340, 320, 30, 'cream'),
    // Power-up ledge — short hop down
    createPlatform(2200, 380, 140, 70, 'mint'),
    // Landing after boosted jump
    createPlatform(2400, 340, 180, 30, 'lemon'),
    // Final stretch to goal
    createPlatform(2620, 380, 220, 70, 'cream'),
  ];

  const coins = [
    { x: 140, y: 370 },
    { x: 240, y: 370 },
    { x: 360, y: 370 },
    { x: 620, y: 370 },
    { x: 700, y: 370 },
    { x: 880, y: 330 },
    { x: 1060, y: 290 },
    { x: 1240, y: 330 },
    { x: 1440, y: 370 },
    { x: 1520, y: 290 },
    { x: 1640, y: 220 },
    { x: 1760, y: 290 },
    { x: 1980, y: 330 },
    { x: 2080, y: 330 },
    { x: 2260, y: 370 },
    { x: 2480, y: 330 },
    { x: 2720, y: 370 },
  ];

  const enemies = [
    {
      x: 1920,
      y: 308,
      patrolLeft: 1880,
      patrolRight: 2140,
      speed: 45,
    },
  ];

  const powerUps = [
    { x: 2260, y: 370 },
  ];

  return {
    width: 2840,
    height: 450,
    spawn: { x: 60, y: 344 },
    goal: { x: 2760, y: 300 },
    platforms,
    coins,
    enemies,
    powerUps,
  };
}
