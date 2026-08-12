const keys = {};

const KEY_MAP = {
  ArrowLeft: 'left',
  ArrowRight: 'right',
  ArrowUp: 'jump',
  KeyA: 'left',
  KeyD: 'right',
  KeyW: 'jump',
  Space: 'jump',
};

export function initInput() {
  window.addEventListener('keydown', (e) => {
    const action = KEY_MAP[e.code];
    if (action) {
      keys[action] = true;
      if (['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space'].includes(e.code)) {
        e.preventDefault();
      }
    }
    keys[e.code] = true;
  });

  window.addEventListener('keyup', (e) => {
    const action = KEY_MAP[e.code];
    if (action) keys[action] = false;
    keys[e.code] = false;
  });
}

export function isDown(action) {
  return !!keys[action];
}

export function wasPressed(code) {
  return !!keys[code];
}

export function clearFrameInput() {
  // Reserved for one-shot input if needed
}

export function consumeKey(code) {
  if (keys[code]) {
    keys[code] = false;
    return true;
  }
  return false;
}
