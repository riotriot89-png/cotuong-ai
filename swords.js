import * as T from "./three.module.min.js";
const GUIDED = 3,
  UNITY = 4,
  PORTAL = 2;
const { sin, cos, PI, pow, min, max } = Math,
  TAU = PI * 2;
// Faceted double-edged blades, each with a jade ridge, swept gilt quillons and a wrapped grip.
function swordGeometry() {
  const pos = [],
    rgb = [];
  function face(a, b, c, color) {
    pos.push(...a, ...b, ...c);
    const col = new T.Color(color);
    for (let i = 0; i < 3; i++) rgb.push(col.r, col.g, col.b);
  }
  function shard(y, w, d, bottom, top, left, right) {
    const A = [0, top, 0],
      B = [0, bottom, 0],
      C = [w, y, 0],
      D = [-w, y, 0],
      F = [0, y, d],
      G = [0, y, -d];
    for (const m of [F, G]) {
      face(A, C, m, left);
      face(A, m, D, right);
      face(B, m, C, left);
      face(B, D, m, right);
    }
  }
  shard(-0.19, 0.041, 0.019, -0.27, 0.63, 0xc5ffff, 0x1074a8);
  shard(-0.34, 0.021, 0.017, -0.51, -0.22, 0xe99541, 0x42251d);
  shard(-0.515, 0.031, 0.024, -0.58, -0.48, 0xf8b871, 0xfff1ac);
  for (let s of [-1, 1]) {
    const a = [s * 0.136, -0.16, 0],
      b = [0, -0.29, 0],
      e = [0, -0.188, 0];
    for (let d of [-1, 1]) {
      const k = [s * 0.082, -0.222, 0.024 * d];
      face(e, k, b, 0xffe397);
      face(e, a, k, 0xda8524);
      face(k, a, b, 0xfff1b3);
    }
  }
  const g = new T.BufferGeometry();
  g.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  g.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  return g;
}
export function swordCloud(group) {
  const N = 1200,
    mat = new T.MeshBasicMaterial({ vertexColors: true, side: T.DoubleSide });
  const cloud = new T.InstancedMesh(swordGeometry(), mat, N);
  cloud.frustumCulled = false;
  cloud.instanceMatrix.setUsage(T.DynamicDrawUsage);
  group.add(cloud);
  const trails = new T.BufferGeometry(),
    lines = new T.BufferAttribute(new Float32Array(N * 6), 3);
  trails.setAttribute("position", lines);
  const glow = new T.LineSegments(
    trails,
    new T.LineBasicMaterial({
      color: 0x64efff,
      transparent: true,
      blending: T.AdditiveBlending,
      opacity: 0.52,
      depthWrite: false,
    }),
  );
  glow.frustumCulled = false;
  group.add(glow);
  const rot = new T.Object3D(),
    axis = new T.Vector3(0, 1, 0),
    aim = new T.Vector3(),
    tmp = new T.Vector3(),
    pos = new T.Vector3();
  const particles = Array.from({ length: N }, (_, i) => ({
    point: new T.Vector3(),
    side: i % 2 ? 1 : -1,
    r: Math.random(),
    s: Math.random(),
    t: Math.random(),
    u: Math.random(),
    direction: new T.Vector3(0, 1, 0),
  }));
  let mode = 0,
    age = 0,
    first = true;
  function cast(id) {
    mode = id;
    age = 0;
    glow.material.color.set(
      [0x6ce4ff, 0xffbb4b, 0xffe881, 0x5dffec, 0x99abff][id],
    );
  }
  function fly(time, dt, target, turn) {
    age += dt;
    const pulse = Math.exp(-age * 2.3),
      gather = 1 - pulse,
      lag = 1 - Math.exp(-dt * (mode === GUIDED ? 19 : 5));
    for (let i = 0; i < N; i++) {
      const p = particles[i],
        { r, s, t, u, side, point, direction } = p;
      const a = TAU * r,
        band = i % 12;
      let size = 0.46 + s * 0.5;
      if (mode === 0) {
        // Twin rivers: move away from the rider, then spiral up towards the horizon.
        const f = (u + time * (0.047 + 0.018 * r)) % 1,
          z = 2.6 - 54 * f;
        const phase = TAU * f * 1.17 + band * 0.04,
          theta = a + time * 0.51 + 6 * f,
          radius = (0.3 + 2.4 * f) * s;
        const x = side * (2 + 12 * sin(f * PI) + radius * cos(theta));
        const y =
          0.26 + sin(phase - 0.85) * (1.2 + f * 6) + 1.4 + radius * sin(theta);
        pos.set(x, y, z);
        aim.set(
          side * (0.74 * cos(f * PI) - radius * 0.115 * sin(theta)),
          0.16 + (0.31 + f * 0.74) * cos(phase - 0.85),
          -1,
        );
        size *= (0.84 + sin(PI * f) * 0.65) * min(1, f * 15, (1 - f) * 16);
        // Outer escort blades are deliberately readable in the foreground.
        if (i < 36) {
          const theta = (i >> 1) * 0.34 + time * 0.52;
          pos.set(
            side * (2.45 + 0.98 * cos(theta)),
            1.12 + 1.46 * sin(theta),
            -1.8 + sin(theta) * 2.35,
          );
          aim.set(side * 0.26 * sin(theta), 0.94, 0.48 * cos(theta) - 0.4);
          size = 0.76 + 0.48 * cos(theta);
        }
      } else if (mode === 1) {
        const angle = i * 2.4 + time * (0.43 + band * 0.021),
          R = 4.45 + band * 1.02;
        pos.set(
          R * cos(angle),
          1.25 + R * sin(angle) * 0.69,
          -7 - band * 1.9 + cos(3 * angle + time) * 0.74,
        );
        aim.set(cos(angle), sin(angle), -0.48);
        size = 0.57 + 0.05 * band;
      } else if (mode === GUIDED) {
        // Two helical streams contract into the projected fingertip.
        const f = (u + time * 0.43) % 1,
          q = 1 - f,
          angle = a + f * 6 - time * 2;
        const ox = side * (3.2 + 2.2 * sin(f * PI)),
          oy = 1.4 + sin(f * PI) * 1.8;
        const spread = (q * 1.95 + 0.08) * r;
        pos.set(
          q * ox + target.x * f + spread * sin(angle),
          q * oy + target.y * f + spread * cos(angle),
          target.z * f,
        );
        aim.set(
          target.x -
            ox +
            side * q * 2.2 * PI * cos(f * PI) +
            6 * spread * cos(angle) -
            1.95 * r * sin(angle),
          target.y -
            oy +
            q * 1.8 * PI * cos(f * PI) -
            6 * spread * sin(angle) -
            1.95 * r * cos(angle),
          target.z,
        );
        size *= min(1, f * 11, q * 22) * (0.56 + q * 0.76);
        if (p.lastPhase !== undefined && f < p.lastPhase) point.copy(pos);
        p.lastPhase = f;
      } else if (mode === UNITY) {
        const f = (time * 0.21 + u) % 1,
          angle = a + time * 2 + f * 7,
          R = 0.32 + (1 - f) * 4.5;
        pos.set(cos(angle) * R, 1 + sin(angle) * R, -2 - f * 31);
        aim.set(-sin(angle) * R, cos(angle) * R, -5);
        size *= 1 - f * 0.65;
      } else {
        const f = (u + time * 0.18) % 1,
          angle = a + time * 0.15;
        pos.set(
          19 * cos(angle),
          17 - 22 * f + sin(angle) * 4,
          -22 + sin(angle) * 15 + (s - 0.5) * 3,
        );
        aim.set(-0.09, -1, -0.12);
        size *= 1.55 * Math.abs(sin(f * PI)) ** 0.33;
      }
      if (mode !== GUIDED) pos.x += turn * min(9, Math.abs(pos.z) * 0.28);
      const burst = mode === GUIDED ? 0 : pulse * (1 + t);
      pos.x += side * burst * 6;
      pos.y += burst * (s - 0.4) * 10;
      pos.z += burst * 3;
      if (first || (point.distanceToSquared(pos) > 400 && age > 0.85))
        point.copy(pos);
      else point.lerp(pos, lag);
      direction
        .lerp(aim.normalize(), first ? 1 : min(1, lag * 2.2))
        .normalize();
      rot.position.copy(point);
      rot.quaternion.setFromUnitVectors(axis, direction);
      rot.rotateY(a + time * 0.6);
      size *= max(0.04, gather);
      rot.scale.set(size * 1.65, size, size);
      rot.updateMatrix();
      cloud.setMatrixAt(i, rot.matrix);
      tmp.copy(point).addScaledVector(direction, -0.4 * size);
      lines.setXYZ(2 * i, tmp.x, tmp.y, tmp.z);
      tmp.addScaledVector(direction, -(0.96 + t * 1.2) * size);
      lines.setXYZ(2 * i + 1, tmp.x, tmp.y, tmp.z);
    }
    lines.needsUpdate = true;
    cloud.instanceMatrix.needsUpdate = true;
    first = false;
  }
  // Celestial gates in the distance, built as line meshes.
  const gates = [];
  for (let layer = 0; layer < 2; layer++) {
    const path = [];
    function segment(a, b, r, q = r) {
      path.push(r * cos(a), r * sin(a), 0, q * cos(b), q * sin(b), 0);
    }
    for (let i = 0; i < 240; i++) {
      const a = (i * TAU) / 240;
      for (const d of [1, 0.98, 0.85, 0.84, 0.64]) segment(a, a + TAU / 240, d);
      segment(a, a, 0.99, i % 5 ? 0.96 : 0.9);
      if (i % 20 === 0) {
        segment(a, a + TAU / 3, 0.84);
        segment(a - 0.13, a, 0.84, 0.96);
        segment(a + 0.13, a, 0.84, 0.96);
        segment(a - 0.058, a, 0.9, 0.86);
        segment(a + 0.058, a, 0.9, 0.86);
      }
    }
    const geo = new T.BufferGeometry();
    geo.setAttribute("position", new T.Float32BufferAttribute(path, 3));
    const gate = new T.LineSegments(
      geo,
      new T.LineBasicMaterial({
        color: layer ? 0xffdf95 : 0xb4ffff,
        transparent: true,
        opacity: 0.65,
        blending: T.AdditiveBlending,
        depthWrite: false,
      }),
    );
    gates.push(gate);
    group.add(gate);
  }
  const giant = new T.Mesh(swordGeometry(), mat);
  giant.position.set(0, 6, -20);
  giant.rotation.z = -0.22;
  group.add(giant);
  const dots = new T.BufferGeometry(),
    coords = [];
  for (let j = 0; j < 700; j++)
    coords.push(
      (Math.random() - 0.5) * 40,
      (Math.random() - 0.5) * 21,
      -Math.random() * 45,
    );
  dots.setAttribute("position", new T.Float32BufferAttribute(coords, 3));
  const flecks = new T.Points(
    dots,
    new T.PointsMaterial({
      color: 0xffed9c,
      size: 0.046,
      blending: T.AdditiveBlending,
    }),
  );
  group.add(flecks);
  return {
    cast,
    step(t, dt, target, b, cam) {
      for (let i = 0; i < 2; i++) {
        const gate = gates[i];
        gate.visible = mode !== 0 || age < 1.35;
        gate.rotation.z = t * (i ? -0.16 : 0.23);
        gate.rotation.x = 0;
        gate.position.set(
          mode === GUIDED ? target.x : 0,
          mode === GUIDED
            ? target.y
            : mode === PORTAL
              ? 13
              : mode === UNITY
                ? 6
                : 1.2,
          mode === GUIDED ? target.z : mode === 1 ? -14 : -22,
        );
        gate.scale.setScalar(
          (i ? 0.68 : 1) *
            (mode === PORTAL
              ? 19
              : mode === GUIDED
                ? target.distanceTo(cam.position) * 0.078
                : 10) *
            (1 - Math.exp(-age * 4)),
        );
        gate.material.opacity = mode === 0 ? max(0, 1 - age / 1.35) : 0.75;
      }
      giant.visible = mode === UNITY;
      giant.scale.setScalar(13 * (1 - Math.exp(-age * 3)));
      giant.rotation.y = 0.45 * sin(t);
      flecks.position.z = (t * 2) % 36;
      fly(t, dt, target, b);
    },
  };
}
