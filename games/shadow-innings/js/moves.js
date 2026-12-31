// One example hand path per stroke, for a right-hander. Used by the move guide, the keyboard and the tests.
// Points are [seconds, x, y] in torso lengths from the middle of the shoulders.
const LIFT = [[0, 0.02, -0.85], [0.35, 0.3, -0.12], [0.5, 0.32, -0.08]];
const go = (...p) => [...LIFT, ...p];
export const MOVES = [
  { id: 'straight', how: 'Swing down and up, straight at the screen. Stop at chest height.', pts: go([0.62, 0.16, -0.6], [0.7, 0.0, -0.92], [0.78, -0.05, -0.62], [0.9, -0.1, -0.12], [1.0, -0.1, -0.05]) },
  { id: 'cover', how: 'Swing down, then push your hands out to the off side.', pts: go([0.62, 0.3, -0.6], [0.7, 0.32, -0.9], [0.78, 0.42, -0.6], [0.9, 0.5, -0.15], [1.0, 0.5, -0.08]) },
  { id: 'loft', how: 'Swing down and follow through hard, above your shoulders.', pts: go([0.6, 0.16, -0.6], [0.67, 0.0, -0.95], [0.75, -0.08, -0.4], [0.84, -0.14, 0.4], [0.95, -0.15, 0.6]) },
  { id: 'pull', how: 'Swing flat across your chest to the leg side.', pts: go([0.6, 0.45, -0.2], [0.68, 0.1, -0.3], [0.76, -0.45, -0.25], [0.86, -0.75, -0.05], [0.96, -0.78, 0.0]) },
  { id: 'hook', how: 'Same as the pull, but at head height.', pts: [[0, 0.02, -0.85], [0.35, 0.34, 0.15], [0.5, 0.36, 0.2], [0.6, 0.45, 0.2], [0.68, 0.1, 0.25], [0.76, -0.45, 0.3], [0.86, -0.72, 0.4], [0.96, -0.74, 0.42]] },
  { id: 'cut', how: 'Slash your hands out to the off side at waist height.', pts: go([0.58, 0.36, -0.14], [0.66, 0.7, -0.35], [0.74, 1.08, -0.5], [0.84, 1.2, -0.48], [0.94, 1.2, -0.45]) },
  { id: 'flick', how: 'Low swing, rolling your hands to the leg side.', pts: go([0.62, 0.12, -0.6], [0.69, -0.12, -0.9], [0.77, -0.5, -0.72], [0.88, -0.8, -0.45], [1.0, -0.82, -0.42]) },
  { id: 'sweep', crouch: 0.45, how: 'Drop low, then swing flat to the leg side.', pts: go([0.6, 0.4, -0.45], [0.68, 0.1, -0.7], [0.76, -0.45, -0.65], [0.86, -0.75, -0.4], [0.96, -0.78, -0.38]) },
  { id: 'reverse', crouch: 0.45, how: 'Take your hands to the leg side first, then swing flat across to the off side. Bend your knees if you can.', pts: [[0, 0, -0.85], [0.35, -0.3, -0.4], [0.5, -0.32, -0.4], [0.58, -0.1, -0.55], [0.66, 0.35, -0.6], [0.74, 0.8, -0.55], [0.84, 0.95, -0.4], [0.94, 0.96, -0.38]] },
  { id: 'scoop', crouch: 0.45, how: 'Drop low, then lift your hands straight up over your head.', pts: [[0, 0.02, -0.85], [0.5, 0.02, -0.86], [0.58, 0.02, -0.5], [0.68, 0.0, 0.2], [0.78, -0.02, 0.6], [0.9, -0.02, 0.65]] },
  { id: 'defend', how: 'A small, slow push in front of you.', pts: [[0, 0.1, -0.7], [0.3, 0.1, -0.7], [0.4, 0.06, -0.86], [0.5, 0.0, -1.05], [0.58, -0.02, -1.1], [0.9, -0.02, -1.1]] },
];

// Position along a path at time t, smoothed between points.
export function along(m, t) {
  const p = m.pts; if (t <= p[0][0]) return p[0].slice(1);
  for (let i = 1; i < p.length; i++) if (t <= p[i][0]) {
    const a = p[i - 1], b = p[i], z = p[i - 2] || a, c = p[i + 1] || b, u = (t - a[0]) / (b[0] - a[0]);
    return [1, 2].map(k => 0.5 * (2 * a[k] + (b[k] - z[k]) * u + (2 * z[k] - 5 * a[k] + 4 * b[k] - c[k]) * u * u + (3 * a[k] - z[k] - 3 * b[k] + c[k]) * u * u * u));
  }
  return p[p.length - 1].slice(1);
}
