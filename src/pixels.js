// Paint into an integer grid at native resolution. Scaling happens only once,
// when the completed frame is stamped on the world or the wardrobe canvas.
export const ink = "#25151a",
  cream = "#fff2ce",
  gold = "#ffbf3b",
  skin = "#ffc387",
  blush = "#f28b59",
  red = "#e63e34";
export function pen(c) {
  const box = (x, y, w, h, color) => {
    c.fillStyle = color;
    c.fillRect(Math.round(x), Math.round(y), w, h);
  };
  function oval(x, y, rx, ry, color) {
    for (let i = -ry; i <= ry; i++) {
      const r = Math.floor((rx + 0.45) * Math.sqrt(1 - (i / (ry + 0.38)) ** 2));
      box(x - r, y + i, r * 2 + 1, 1, color);
    }
  }
  function line(color, r, ...coords) {
    for (let i = 2; i < coords.length; i += 2) {
      const x = coords[i - 2],
        y = coords[i - 1],
        dx = coords[i] - x,
        dy = coords[i + 1] - y;
      const steps = Math.max(
        1,
        Math.ceil(Math.max(Math.abs(dx), Math.abs(dy))),
      );
      for (let j = 0; j <= steps; j++) {
        const a = x + (dx * j) / steps,
          b = y + (dy * j) / steps;
        if (r) oval(a, b, r, r, color);
        else box(a, b, 1, 1, color);
      }
    }
  }
  function poly(color, ...xy) {
    const ys = xy.filter((_, i) => i % 2);
    const max = Math.max(...ys);
    for (let y = Math.min(...ys); y < max; y++) {
      const cuts = [];
      for (let i = 0, j = xy.length - 2; i < xy.length; j = i, i += 2) {
        const a = xy[i + 1],
          b = xy[j + 1];
        if ((a > y) !== (b > y))
          cuts.push(Math.round(xy[i] + ((xy[j] - xy[i]) * (y - a)) / (b - a)));
      }
      cuts.sort((a, b) => a - b);
      for (let i = 1; i < cuts.length; i += 2)
        box(cuts[i - 1], y, cuts[i] - cuts[i - 1], 1, color);
    }
  }
  function stamp(x, y, palette, rows) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++)
        if (palette[row[i]]) box(x + i, y + j, 1, 1, palette[row[i]]);
    });
  }
  function flower(x, y) {
    stamp(
      x - 3,
      y - 3,
      { w: "#fffae9", s: "#ffda92", g: "#ffb322", o: "#b94c1d" },
      [
        "..ww...",
        "..ww.w.",
        "wwswwww",
        "swwggss",
        ".sgog..",
        ".ww.ww.",
        ".ws.ss.",
      ],
    );
  }
  return { box, oval, line, poly, stamp, flower };
}
