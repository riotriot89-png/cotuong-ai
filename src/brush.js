// Reuse the linework for the map, fitting room and catalogue.
const paths = new Map();
export const ink = "#472326",
  gold = "#ffcf61",
  cream = "#fff2cf";
export function brush(c) {
  c.lineCap = c.lineJoin = "round";
  function paint(shape, color, edge = ink, width = 0.78) {
    if (color) {
      c.fillStyle = color;
      c.fill(shape);
    }
    if (edge) {
      c.lineWidth = width;
      c.strokeStyle = edge;
      c.stroke(shape);
    }
  }
  function path(d, ...args) {
    // Moving joints produce new coordinates each frame. Keep those paths transient.
    if (/\.\d{4}/.test(d) || (paths.size >= 512 && !paths.has(d)))
      return paint(new Path2D(d), ...args);
    if (!paths.has(d)) paths.set(d, new Path2D(d));
    paint(paths.get(d), ...args);
  }
  function oval(x, y, w, h, ...args) {
    const s = new Path2D();
    s.ellipse(x, y, w, h, 0, 0, Math.PI * 2);
    paint(s, ...args);
  }
  const line = (d, color, width = 0.6) => path(d, null, color, width);
  function shade(x1, y1, x2, y2, ...colors) {
    const g = c.createLinearGradient(x1, y1, x2, y2);
    colors.forEach((v, i) => g.addColorStop(i / (colors.length - 1), v));
    return g;
  }
  function flower(x, y, r, tint = cream) {
    c.save();
    c.translate(x, y);
    c.scale(r, r);
    for (let i = 0; i < 5; i++) {
      c.rotate((Math.PI * 2) / 5);
      path(
        "M0 0Q-.75 -.65 -.22 -1Q.4 -1.2 .35 -.7Q.32 -.24 0 0",
        tint,
        "#863619",
        0.07,
      );
    }
    oval(0, 0, 0.31, 0.31, "#ffaf17", "#af431b", 0.09);
    c.restore();
  }
  return { path, line, oval, shade, flower };
}
