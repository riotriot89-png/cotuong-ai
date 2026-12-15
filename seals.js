// The model sees the original video. Only the preview and landmark coordinates
// are mirrored, so a Right label still identifies the user's right hand.
function handRoles(hands, labels, width, swap = false) {
  const side = (i) => {
    const label = labels?.[i]?.[0];
    if (!label || label.score < 0.7) return 0;
    if (label.categoryName === "Left") return -1;
    if (label.categoryName === "Right") return 1;
    return 0;
  };
  let left, right;
  if (hands.length) {
    const a = side(0),
      b = hands.length === 2 ? side(1) : 0;
    // Fall back to the mirrored preview only for missing or conflicting labels.
    const firstLeft =
      a !== b ? a < b : hands[0][9].x < (hands[1]?.[9].x ?? width / 2);
    [left, right] = firstLeft ? hands : [hands[1], hands[0]];
  }
  return swap ? [right, left] : [left, right];
}

// Coordinates are in video pixels so aspect ratio and mirroring don't affect joint angles.
function sealPose(hands) {
  const dist = (a, b) => Math.hypot(a.x - b.x, a.y - b.y);
  const size = (h) => dist(h[0], h[9]);
  function raised(h, i) {
    const base = h[i - 3],
      joint = h[i - 2],
      tip = h[i];
    const reach = dist(base, tip) / (dist(base, joint) + dist(joint, tip) || 1);
    return reach > 0.87 && dist(tip, h[0]) > dist(joint, h[0]) + size(h) * 0.12;
  }
  const fingers = hands.map((h) => [8, 12, 16, 20].map((i) => raised(h, i)));
  if (hands.length === 2) {
    const [a, b] = hands;
    const scale = (size(a) + size(b)) / 2;
    const gap = Math.min(dist(a[8], b[8]), dist(a[12], b[12]));
    return fingers.every((f) => f[0] && f[1]) &&
      gap < scale * 1.65 &&
      dist(a[0], b[0]) > 0.55 * scale
      ? 2
      : -1;
  }
  if (!hands.length) return -1;
  const [index, middle, ring, little] = fingers[0];
  if (index && middle && ring && little) return 1;
  if (index && !ring && !little) return middle ? 0 : 3;
  if (!index && !middle && !ring && !little) return 4;
  return -1;
}
function sealTimer() {
  let current = -1,
    elapsed = 0,
    previous = 0,
    lastMatch = 0,
    locked = -1,
    release = null;
  return (pose, t) => {
    const delta = t - previous;
    previous = t;
    if (locked >= 0) {
      if (pose === locked) release = null;
      else release ??= t;
      if (release === null || t - release < 230)
        return { locked: true, progress: 0 };
      locked = -1;
      release = null;
    }
    if (pose < 0) {
      if (t - lastMatch > 160) {
        current = -1;
        elapsed = 0;
      }
      return { progress: 0 };
    }
    if (current !== pose || delta > 1200) {
      current = pose;
      elapsed = 0;
    } else if (
      lastMatch === t - delta ||
      Math.abs(t - lastMatch - delta) < 0.001
    )
      elapsed += Math.min(180, delta);
    lastMatch = t;
    const progress = Math.min(1, elapsed / (pose === 3 ? 165 : 480));
    if (progress === 1) {
      locked = pose;
      current = -1;
      elapsed = 0;
      return { cast: pose, progress };
    }
    return { progress };
  };
}
if (typeof module !== "undefined")
  module.exports = { sealPose, sealTimer, handRoles };
