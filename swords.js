import * as T from "./three.module.min.js";
const { sin, cos, PI, min, max, pow, abs, sqrt } = Math,
  TAU = PI * 2;
const N = 1200;
const ink = 0x082330,
  jade = 0x41fbf5,
  ice = 0xf0ffff,
  gilt = 0xffcf72,
  bronze = 0x8c4c21,
  pale = 0xfff1bf;
// Facets share a raised spine. The central sword has a separate, high-detail mesh.
function blade(royal = false) {
  const points = [],
    colors = [],
    color = new T.Color();
  function tri(a, b, c, hue) {
    points.push(...a, ...b, ...c);
    color.set(hue);
    for (let i = 0; i < 3; i++) colors.push(color.r, color.g, color.b);
  }
  function quad(a, b, c, d, hue) {
    tri(a, b, c, hue);
    tri(a, c, d, hue);
  }
  function cut(x, y, w, h, z, a, b, c) {
    const tip = [x, y + h, z],
      foot = [x, y - h, z],
      centre = [x, y, z + w * 0.48],
      r = [x + w, y, z],
      l = [x - w, y, z];
    tri(tip, l, centre, a);
    tri(tip, centre, r, b);
    tri(foot, l, centre, c);
    tri(foot, r, centre, a);
  }
  function shard(A, B, C, D, palette) {
    const centroid = A.map(
      (v, i) => (v + B[i] + C[i] + D[i]) * 0.25 + (i === 2 ? 0.005 : 0),
    );
    [A, B, C, D].forEach((v, i) =>
      tri(v, [B, C, D, A][i], centroid, palette[i]),
    );
  }
  const half = royal ? 0.03 : 0.041;
  for (const side of [-1, 1]) {
    const line = [
      [0.57, 0],
      [0.435, half * 0.69],
      [-0.093, half],
      [-0.19, half * 0.72],
    ];
    for (let j = 1; j < line.length; j++) {
      const [ya, wa] = line[j - 1],
        [yb, wb] = line[j],
        l = side;
      const P = (y, w, factor, depth) => [w * l * factor, y, depth * w];
      for (const face of [1, -1]) {
        const A = (f, z) => P(ya, wa, f, z * face),
          B = (f, z) => P(yb, wb, f, z * face);
        quad(
          A(1, 0),
          A(0.77, 0.16),
          B(0.77, 0.16),
          B(1, 0),
          l > 0 ? ice : 0xa2efff,
        );
        quad(
          A(0.77, 0.16),
          A(0.12, 0.41),
          B(0.12, 0.41),
          B(0.77, 0.16),
          l > 0 ? (royal ? 0x107e95 : 0x19c6d8) : 0x96fffa,
        );
        quad(A(0.12, 0.41), A(0, 0.44), B(0, 0.44), B(0.12, 0.41), ice);
      }
    }
    const g = royal ? 0.15 : 0.115;
    const v = (x, y, z = 0.016) => [x * side, y, z];
    shard(
      v(0.001, -0.156),
      v(g * 0.63, -0.158),
      v(g, -0.096),
      v(g * 0.53, -0.193),
      [pale, gilt, bronze, gilt],
    );
    shard(
      v(0.003, -0.165),
      v(g * 0.56, -0.188),
      v(g * 0.29, -0.223),
      v(0, -0.194),
      [bronze, gilt, pale, bronze],
    );
    if (royal) {
      for (let feather = 0; feather < 3; feather++) {
        const x = 0.104 - feather * 0.024,
          y = -0.077 + feather * 0.023;
        shard(
          v(0.012, -0.154, 0.019),
          v(x * 0.59, -0.124, 0.021),
          v(x, y, 0.021),
          v(x * 0.75, -0.15, 0.02),
          [pale, ice, bronze, gilt],
        );
        tri(
          v(x * 0.75, -0.15, 0.022),
          v(x, -0.138, 0.02),
          v(x, y, 0.021),
          0x47f7f4,
        );
      }
      shard(
        v(0, -0.179, 0.025),
        v(0.052, -0.16, 0.025),
        v(0.096, -0.223, 0.027),
        v(0.044, -0.193, 0.026),
        [ice, ink, gilt, bronze],
      );
      for (let j = 0; j < 5; j++) {
        const y = -0.11 + j * 0.023;
        tri(
          v(0.009, y, 0.017),
          v(0.021, y + 0.022, 0.011),
          v(0.011, y + 0.004, 0.017),
          pale,
        );
      }
      shard(
        v(0, -0.13, 0.018),
        v(0.024, -0.08, 0.01),
        v(0.016, 0.17, 0.008),
        v(0.006, -0.076, 0.018),
        [bronze, pale, gilt, gilt],
      );
      for (let j = 0; j < 4; j++)
        cut(
          0.015 * side,
          -0.375 + j * 0.048,
          0.003,
          0.013,
          0.014,
          gilt,
          pale,
          bronze,
        );
    }
  }
  const w = royal ? 0.014 : 0.019;
  quad(
    [-w, -0.167, 0],
    [w, -0.167, 0],
    [w, -0.408, 0],
    [-w, -0.408, 0],
    royal ? ink : bronze,
  );
  quad(
    [-w, -0.203, 0.002],
    [0, -0.203, 0.013],
    [0, -0.399, 0.013],
    [-w, -0.399, 0.002],
    royal ? 0x165163 : gilt,
  );
  if (royal) {
    for (let i = 0; i < 14; i++) {
      const y = -0.222 - i * 0.012;
      quad(
        [-w, y, 0.014],
        [w, y - 0.012, 0.014],
        [w, y - 0.016, 0.014],
        [-w, y - 0.004, 0.014],
        i % 3 ? 0x419293 : gilt,
      );
    }
    for (const y of [-0.203, -0.213, -0.385, -0.395]) {
      quad(
        [-0.019, y, 0.016],
        [0.019, y, 0.016],
        [0.019, y - 0.007, 0.016],
        [-0.019, y - 0.007, 0.016],
        gilt,
      );
    }
    cut(0, -0.169, 0.045, 0.09, 0.031, pale, gilt, bronze);
    cut(0, -0.169, 0.032, 0.06, 0.051, bronze, ink, gilt);
    cut(0, -0.169, 0.019, 0.038, 0.066, ice, jade, 0x11bbc2);
    cut(0, 0.11, 0.009, 0.035, 0.016, bronze, pale, gilt);
  }
  cut(0, -0.419, 0.031, 0.047, 0.016, pale, gilt, bronze);
  if (royal) cut(0, -0.419, 0.017, 0.029, 0.031, ice, jade, 0x17ced7);
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(points, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  return geo;
}
const additive = {
  transparent: true,
  depthWrite: false,
  blending: T.AdditiveBlending,
};
function radialTexture() {
  const canvas = document.createElement("canvas");
  canvas.width = canvas.height = 256;
  const ctx = canvas.getContext("2d"),
    grad = ctx.createRadialGradient(128, 128, 0, 128, 128, 128);
  for (let i = 0; i <= 48; i++) {
    const q = i / 48;
    grad.addColorStop(q, "rgba(255,255,255," + pow(1 - q, 3.6) + ")");
  }
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, 256, 256);
  return new T.CanvasTexture(canvas);
}
// Each gate consists of concentric engraved arcs, spokes and broken trigrams.
function gate(layer) {
  const verts = [],
    hues = [],
    tint = new T.Color();
  function line(a, r, b, R, bright = 0.6) {
    verts.push(r * cos(a), r * sin(a), 0, R * cos(b), R * sin(b), 0);
    tint.set(layer === 1 ? 0x7cfbfb : 0xffcb72).multiplyScalar(bright);
    for (let k = 0; k < 2; k++) hues.push(tint.r, tint.g, tint.b);
  }
  const circle = (r, l) => {
    for (let i = 0; i < 288; i++)
      line((TAU * i) / 288, r, (TAU * (i + 1)) / 288, r, l);
  };
  if (layer === 0) {
    circle(1, 1);
    circle(0.982, 0.36);
    circle(0.798, 0.83);
    circle(0.783, 0.28);
    for (let i = 0; i < 96; i++) {
      const a = (TAU * i) / 96;
      line(a, 1, a, i % 4 ? 1.014 : 1.035, i % 4 ? 0.38 : 1.2);
    }
    for (let i = 0; i < 8; i++) {
      const a = (TAU * i) / 8;
      for (let j = 0; j < 3; j++) {
        const r = 0.857 + j * 0.038;
        for (const side of [-1, 1])
          for (let v = 0; v < 4; v++)
            line(
              a + side * 0.11,
              r + 0.004 * v,
              a + side * ((i >> j) & 1 ? 0.018 : 0),
              r + 0.004 * v,
              1.45,
            );
      }
      const b = a + PI / 8;
      for (const side of [-1, 1]) {
        line(b, 0.807, b + side * 0.045, 0.897, 0.8);
        line(b + side * 0.045, 0.897, b, 0.975, 0.8);
        line(b, 0.857, b + side * 0.014, 0.897, 1.2);
        line(b + side * 0.014, 0.897, b, 0.937, 1.2);
      }
    }
  } else if (layer === 1) {
    circle(0.666, 0.42);
    circle(0.685, 0.65);
    circle(0.431, 0.36);
    for (let i = 0; i < 12; i++) {
      const a = (TAU * i) / 12;
      line(a, 0.665, a + TAU / 4, 0.665, 0.2);
      line(a, 0.5, a, 0.76, 0.54);
      for (let side of [-1, 1]) {
        line(a, 0.75, a + side * 0.035, 0.692, 1);
        line(a + side * 0.035, 0.692, a, 0.63, 1);
      }
    }
  } else {
    circle(1.147, 0.24);
    circle(1.32, 0.15);
    for (let i = 0; i < 24; i++) {
      const a = (TAU * i) / 24;
      for (let sign of [-1, 1]) {
        line(a, 1.055, a + sign * 0.08, 1.146, 0.45);
        line(a + sign * 0.08, 1.146, a, i % 3 === 0 ? 1.43 : 1.245, 0.34);
      }
      if (i % 3 === 0) line(a, 1.06, a, 1.49, 0.38);
    }
  }
  return new T.LineSegments(
    new T.BufferGeometry()
      .setAttribute("position", new T.Float32BufferAttribute(verts, 3))
      .setAttribute("color", new T.Float32BufferAttribute(hues, 3)),
    new T.LineBasicMaterial({ vertexColors: true, ...additive }),
  );
}
// Screen-facing luminous wakes share the instance transforms of the blades.
function wakes(cloud) {
  const g = new T.PlaneGeometry(1, 1);
  const m = new T.ShaderMaterial({
    ...additive,
    uniforms: { tint: { value: new T.Color(0x27fbf7) }, gain: { value: 1 } },
    vertexShader: `
 varying vec2 tex; varying float wakeValue;
 void main(){
  vec4 centre=modelViewMatrix*instanceMatrix*vec4(0.,0.,0.,1.);
  vec3 heading=mat3(modelViewMatrix)*instanceMatrix[1].xyz;
  vec2 right=normalize(vec2(heading.y,-heading.x)+vec2(.0001));
  vec2 local=uv-vec2(.5,.715);
  centre.xyz+=heading*(local.y*3.);
  centre.xy+=right*length(heading)*local.x*.57;
  gl_Position=projectionMatrix*centre;
  tex=uv; wakeValue=instanceColor.g;
 }`,
    fragmentShader: `
 varying vec2 tex; varying float wakeValue;
 uniform vec3 tint;uniform float gain;
 void main(){
  float x=abs(tex.x-.5)*2.,y=tex.y;
  float tail=pow(y,1.9)*(1.-smoothstep(.71,.93,y));
  float rim=exp(-x*x*8.-pow(abs(y-.73)*6.,2.))*(1.-smoothstep(.88,1.,y));
  float trail=tail*(exp(-x*9.)*.85+exp(-x*46.)*.98);
  gl_FragColor=vec4(tint*(rim*.25+trail)*wakeValue*gain,1.);
  #include <colorspace_fragment>
 }`,
  });
  const glow = new T.InstancedMesh(g, m, N);
  glow.instanceMatrix = cloud.instanceMatrix;
  glow.instanceColor = cloud.instanceColor;
  glow.frustumCulled = false;
  return glow;
}
// Short, tapered afterimages for the brighter blades during a change of formation.
// Sample at a fixed interval so trail length doesn't depend on the refresh rate.
function flightTrails(scene, particles) {
  const selected = particles.filter((q) => q.r > 0.78);
  const segments = 7,
    stride = segments * 2;
  const positions = new T.BufferAttribute(
    new Float32Array(selected.length * stride * 3),
    3,
  );
  positions.setUsage(T.DynamicDrawUsage);
  const colors = new T.BufferAttribute(
    new Float32Array(selected.length * stride * 4),
    4,
  );
  colors.setUsage(T.DynamicDrawUsage);
  const geometry = new T.BufferGeometry();
  geometry.setAttribute("position", positions);
  geometry.setAttribute("color", colors);
  const lines = new T.LineSegments(
    geometry,
    new T.LineBasicMaterial({ ...additive, vertexColors: true }),
  );
  lines.frustumCulled = false;
  scene.add(lines);
  const history = selected.map(() =>
    Array.from({ length: segments }, () => new T.Vector3()),
  );
  let elapsed = 0;
  return {
    reset() {
      elapsed = 0;
      selected.forEach((q, i) => {
        for (const v of history[i]) v.copy(q.point);
      });
    },
    step(dt, active) {
      lines.visible = active;
      if (!active) return;
      elapsed += dt;
      const sample = elapsed >= 1 / 36;
      if (sample) elapsed %= 1 / 36;
      let k = 0;
      for (let i = 0; i < selected.length; i++) {
        const q = selected[i],
          tail = history[i];
        let previous = q.point;
        for (let j = 0; j < segments; j++) {
          const next = tail[j];
          positions.setXYZ(k, previous.x, previous.y, previous.z);
          positions.setXYZ(k + 1, next.x, next.y, next.z);
          colors.setXYZW(k, 0.16, 0.89, 1, q.shine * (1 - j / segments) ** 2);
          colors.setXYZW(
            k + 1,
            0.16,
            0.89,
            1,
            q.shine * (1 - (j + 1) / segments) ** 2,
          );
          previous = next;
          k += 2;
        }
        if (sample) {
          for (let j = segments - 1; j > 0; j--) tail[j].copy(tail[j - 1]);
          tail[0].copy(q.point);
        }
      }
      positions.needsUpdate = colors.needsUpdate = true;
    },
  };
}
const ease = (a, b, x) => {
  if (a === b) return x >= b ? 1 : 0;
  const u = min(1, max(0, (x - a) / (b - a)));
  return u * u * (3 - 2 * u);
};

// A rounded triangle wave crosses the middle at a steady pace, then turns
// smoothly near either edge. Its derivative gives the blade's projected heading.
const edge = 0.978;
const fieldScale = 1 / Math.asin(edge);
function glideSlope(phase, wave) {
  return (fieldScale * edge * cos(phase)) / sqrt(1 - wave * wave);
}

function flightPath(path, slot) {
  const { a, r, f } = path;
  const pace = 0.049 + 0.04 * r + 0.032 * f;
  // Small flights share a route. Followers drift to either side, so they
  // peel apart and rejoin naturally around turns.
  const offset = slot ? (slot % 2 ? 1 : -1) * (slot < 3 ? 0.05 : 0.085) : 0;
  const delay = slot * 0.76;
  const vx = pace * cos(a),
    vy = pace * sin(a);
  return {
    x: path.u * TAU,
    y: path.s * TAU,
    vx,
    vy,
    offsetX: -offset * sin(a) - delay * vx,
    offsetY: offset * cos(a) - delay * vy,
    delay,
    a,
    windRate: 0.21 + f * 0.12,
    driftRate: 0.14 + r * 0.1,
  };
}

function wander(q, field, aspect, cameraZ, tilt, pitch, pos, dir) {
  const path = q.path;
  const { vx, vy, windRate, driftRate } = path;
  const t = field.time - path.delay;
  const wind = t * windRate + path.a;
  const drift = t * driftRate + 2 * path.a;
  const px =
    path.x + vx * field.x + field.sx * (0.16 * sin(wind) + path.offsetX);
  const py =
    path.y + vy * field.y + field.sy * (0.22 * cos(drift) + path.offsetY);
  const wx = edge * sin(px),
    wy = edge * sin(py);
  const dx = fieldScale * Math.asin(wx) + 0.04 * tilt * q.r;
  const dy = fieldScale * Math.asin(wy) + 0.035 * pitch * q.r;
  const depth = q.a + field.time * (0.13 + 0.08 * q.f);
  const z = (q.r - 0.5) * 10 + 1.55 * sin(depth);
  const plane = (cameraZ - z) / 3;
  pos.set(plane * aspect * dx, plane * dy, z);
  dir.set(
    glideSlope(px, wx) * (vx + 0.16 * windRate * cos(wind)),
    glideSlope(py, wy) * (vy - 0.22 * driftRate * sin(drift)),
    0.016 * cos(depth),
  );
}

export function swordCloud(scene) {
  const material = new T.MeshBasicMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  const cloud = new T.InstancedMesh(blade(), material, N);
  cloud.frustumCulled = false;
  cloud.instanceMatrix.setUsage(T.DynamicDrawUsage);
  const hero = new T.Mesh(blade(true), material);
  const halo = [0, 1, 2].map(gate);
  const texture = radialTexture();
  function glow(root, color, x, y, z, w, h, alpha) {
    const light = new T.Sprite(
      new T.SpriteMaterial({
        map: texture,
        color,
        opacity: alpha,
        ...additive,
      }),
    );
    light.position.set(x, y, z);
    light.scale.set(w, h, 1);
    root.add(light);
    return light;
  }
  const mist = glow(scene, 0x026871, 0, 0, -6, 17, 15, 0.66);
  const aura = glow(hero, 0x00fffa, 0, 0.134, -0.025, 0.34, 1.83, 0.83);
  glow(hero, 0x18e7ff, 0, -0.18, -0.03, 0.65, 0.57, 0.47);
  const flare = glow(hero, ice, 0, -0.17, 0.085, 0.56, 0.012, 0.9);
  glow(hero, ice, 0, -0.17, 0.085, 0.014, 0.2, 0.9);
  glow(hero, 0x39ffff, 0, -0.17, 0.085, 0.11, 0.11, 0.95);
  glow(hero, ice, 0, 0.567, 0.01, 0.2, 0.007, 1);
  glow(hero, 0x81ffff, 0, 0.567, 0.01, 0.06, 0.06, 1);
  const flash = glow(scene, 0xaafffb, 0, 0, 1, 14, 10, 0);
  const cursor = glow(scene, 0xb6fff9, 0, 0, 0, 1, 1, 0.9);
  const secondCursor = glow(scene, 0xb6fff9, 0, 0, 0, 1, 1, 0.9);
  const dustGeo = new T.BufferGeometry(),
    p = [],
    rgb = [];
  let seed = 87263;
  const rand = () =>
    (seed = (Math.imul(1664525, seed) + 1013904223) >>> 0) / 4294967296;
  for (let i = 0; i < 2200; i++) {
    p.push((rand() - 0.5) * 42, (rand() - 0.5) * 20, -8 + rand() * 13);
    const color = new T.Color(i % 3 ? 0xffc769 : 0x4dbdce).multiplyScalar(
      pow(rand(), 2),
    );
    rgb.push(color.r, color.g, color.b);
  }
  dustGeo.setAttribute("position", new T.Float32BufferAttribute(p, 3));
  dustGeo.setAttribute("color", new T.Float32BufferAttribute(rgb, 3));
  const dust = new T.Points(
    dustGeo,
    new T.PointsMaterial({
      vertexColors: true,
      size: 0.042,
      ...additive,
      opacity: 0.74,
    }),
  );
  const particles = Array.from({ length: N }, (_, i) => {
    const r = rand(),
      s = rand(),
      u = rand(),
      f = rand(),
      a = rand() * TAU;
    const color = new T.Color(0xb9ffff);
    cloud.setColorAt(i, color.multiplyScalar(0.12 + 0.88 * r * r));
    return {
      r,
      s,
      u,
      f,
      a,
      point: new T.Vector3(),
      start: new T.Vector3(),
      departure: new T.Vector3(),
      velocity: new T.Vector3(),
      goal: new T.Vector3(),
      startDir: new T.Vector3(),
      targetDir: new T.Vector3(),
      slot: 0,
      azimuth: 0,
      startSize: 0,
      delay: 0,
      duration: 0,
      bend: 0,
      flow: 0,
      shine: 0,
      dir: new T.Vector3(0, 1, 0),
      scale: 0,
      phase: 0,
    };
  });
  // Forty loose groups of five among a thousand independent paths.
  particles.forEach((q, i) => {
    const slot = i % 30 < 5 ? i % 30 : 0;
    q.path = flightPath(particles[i - slot], slot);
  });
  const field = { x: 0, y: 0, time: 0, sx: 1, sy: 1 };
  let roll = 0;
  // Small glints and drifting fragments of gold around the moving seal.
  const motes = new T.BufferGeometry(),
    drift = [],
    shades = [];
  for (let j = 0; j < 540; j++) {
    const a = rand() * TAU,
      r = 1.4 + rand() * rand() * 8;
    drift.push(r * cos(a), r * sin(a), rand() * 5 - 3);
    const c = new T.Color(j % 5 === 0 ? 0x62ffff : 0xffb951).multiplyScalar(
      0.1 + rand(),
    );
    shades.push(c.r, c.g, c.b);
  }
  motes.setAttribute("position", new T.Float32BufferAttribute(drift, 3));
  motes.setAttribute("color", new T.Float32BufferAttribute(shades, 3));
  const sparks = new T.Points(
    motes,
    new T.PointsMaterial({
      map: texture,
      vertexColors: true,
      size: 0.21,
      ...additive,
    }),
  );
  const stars = new T.Group();
  for (let j = 0; j < 8; j++) {
    const a = (j * PI) / 4,
      r = 2.84;
    glow(stars, 0xffcc71, r * cos(a), r * sin(a), 0, 0.32, 0.32, 0.8);
    glow(stars, 0xffdfa3, r * cos(a), r * sin(a), 0, 0.54, 0.022, 1);
    glow(stars, 0xffdfa3, r * cos(a), r * sin(a), 0, 0.022, 0.54, 1);
  }
  scene.add(stars, sparks);
  const trails = flightTrails(scene, particles);
  const tangent = new T.Vector3(),
    previous = new T.Vector3(),
    delta = new T.Vector3();
  const turn = new T.Quaternion(),
    identity = new T.Quaternion();
  function steer(direction, target, weight) {
    if (weight === 0) return;
    if (weight === 1) {
      direction.copy(target);
      return;
    }
    turn.setFromUnitVectors(direction, target).slerp(identity, 1 - weight);
    direction.applyQuaternion(turn);
  }
  const trail = wakes(cloud);
  scene.add(...halo, hero, cloud, trail, dust);
  const obj = new T.Object3D(),
    axis = new T.Vector3(0, 1, 0),
    pos = new T.Vector3(),
    dir = new T.Vector3();
  const cyan = 0x0fd8e6;
  trail.material.uniforms.tint.value.set(cyan);
  mist.material.color.set(cyan).multiplyScalar(0.16);
  aura.material.color.set(cyan);
  flash.material.color.set(cyan);
  let mode = -1,
    age = 10,
    first = true,
    finish = 0;
  let heroSize = 0,
    gateAlpha = 0,
    gateRadius = 2.54,
    gateX = 0,
    gateY = 0.23;
  let heroFrom = 0,
    gateFrom = 0,
    glowFrom = 0.12,
    lastTime = 0,
    formationTime = 0;
  // Assign nearby blades to the inner circles first. Preserve their angular
  // order so they sweep around the seal instead of crossing through its core.
  const rings = particles.slice();
  const originY = 0.23;
  let ringStart = 0;
  function arrangeRings() {
    ringStart = formationTime;
    const radiusSq = (q) => q.point.x ** 2 + (q.point.y - originY) ** 2;
    rings.sort((a, b) => radiusSq(a) - radiusSq(b));
    for (const q of rings)
      q.azimuth = Math.atan2(q.point.y - originY, q.point.x);
    for (let i = 0; i < N; i += 120) {
      const band = rings
        .slice(i, i + 120)
        .sort((a, b) => a.azimuth - b.azimuth);
      for (let j = 0; j < 120; j++) band[j].slot = i + j;
    }
  }
  function cast(id) {
    if (id === mode) return;
    mode = id;
    age = 0;
    finish = 0;
    heroFrom = heroSize;
    gateFrom = gateAlpha;
    glowFrom = trail.material.uniforms.gain.value;
    const guided = id === 3 || id === 9;
    const idle = id === -1;
    if (id === 1) arrangeRings();
    // Use the actual in-flight pose, even if the previous cast was interrupted.
    for (let i = 0; i < N; i++) {
      const q = particles[i];
      q.start.copy(q.point);
      q.startDir.copy(q.dir);
      q.departure.copy(q.velocity).clampLength(0, 4);
      q.startSize = q.scale;
      q.flow = 0;
      q.shine = 0;
      // Rings close from the inside out. Other forms travel in staggered waves.
      const band =
        id === 1
          ? Math.floor(q.slot / 120) / 9
          : id === 8
            ? 1 - q.s
            : q.a / TAU;
      const wave = 0.76 * band + 0.24 * q.f;
      const lead = guided && i % 8 === 0;
      q.lead = lead;
      q.delay = lead ? 0.08 * q.f : wave * (idle ? 0.46 : guided ? 0.88 : 1.16);
      q.duration = lead
        ? 0.6 + 0.18 * q.s
        : idle
          ? 1.04 + 0.36 * q.s
          : guided
            ? 1.24 + 0.36 * q.s
            : 1.57 + 0.43 * q.s;
      q.bend = (id === 1 ? -1.04 : idle ? -0.58 : 0.77) * (0.68 + 0.64 * q.r);
      finish = max(finish, q.delay + q.duration);
    }
    trails.reset();
  }
  function step(time, dt, aspect, x, y, tilt, pitch, cameraZ, dual, rate = 1) {
    const idle = mode === -1,
      guided = mode === 3 || mode === 9;
    const elapsed = max(0, time - lastTime);
    lastTime = time;
    const newPath = age === 0;
    // Keep fingertip response and release independent of the cinematic speed.
    age += dt * (idle || guided ? 1 : rate);
    const forming = age < finish;
    // Slow the pattern's own spin while blades turn into their approach.
    const settle = ease(0, finish || 1, age);
    const travel = elapsed * (0.18 + 0.82 * settle);
    formationTime += travel;
    const t = formationTime;
    roll += travel * (idle ? 0.55 : 1.5);
    if (idle) {
      // Scale only new travel when the viewport changes. Reapplying the new
      // aspect ratio to the entire flight would reshuffle the sky on rotation.
      field.sx = min(1, 1 / aspect);
      field.sy = min(1, aspect);
      field.x += travel * field.sx;
      field.y += travel * field.sy;
      field.time += travel;
    }
    const pulse = idle ? 0 : sin(PI * settle) ** 2;
    const lag = first ? 1 : 1 - Math.exp(-dt * (idle ? 3.2 : guided ? 18 : 8));
    const showGate = mode >= 0 && mode < 5;
    gateAlpha = T.MathUtils.lerp(
      gateFrom,
      showGate ? 1 : 0,
      ease(0, 0.7 * finish || 1, age),
    );
    const reach = cameraZ / 3;
    const span = reach * aspect;
    const tight = min(1, aspect * 1.36);
    const centerX = (dual[0].x + dual[1].x) * span * 0.485;
    const centerY = (dual[0].y + dual[1].y) * reach * 0.48;
    const vx = (dual[1].x - dual[0].x) * span * 0.485;
    const vy = (dual[1].y - dual[0].y) * reach * 0.48;
    const separation = Math.hypot(vx, vy);
    const twinWidth = max(
      0.65,
      min(separation * 0.76, reach * 0.36, span * 0.48),
    );
    const ax = separation < 0.001 ? 1 : vx / separation,
      ay = separation < 0.001 ? 0 : vy / separation;
    const half = 5 * aspect;
    const compact = min(1, aspect * 1.45);
    // Keep the fingertip on the z=0 focal plane as the lens pulls back.
    const distanceRatio = cameraZ / 15;
    const focusX = x * half * 0.97 * distanceRatio,
      focusY = y * 4.8 * distanceRatio;
    const ringDepth = 1 + 3.3 / cameraZ;
    const bank = 0.34 + 0.12 * sin(t * 0.27) + tilt * 0.55;
    const ca = cos(bank),
      sa = sin(bank);
    const heroTarget =
      !showGate || mode === 3 || mode === 2
        ? 0
        : mode === 4
          ? 1.2
          : mode === 1
            ? 0.68
            : 1;
    heroSize = T.MathUtils.lerp(
      heroFrom,
      heroTarget,
      ease(0, heroTarget ? finish * 0.74 : finish * 0.42, age),
    );
    hero.visible = heroSize > 0.02;
    hero.position.set(
      0.09 * sin(t * 0.61) + tilt * 0.32,
      originY + 0.085 * sin(t * 1.2),
      1.45,
    );
    hero.rotation.set(
      pitch * 0.2,
      0.36 * sin(t * 0.75) + tilt * 0.58,
      tilt * -0.16,
    );
    hero.scale.setScalar(
      5.28 * heroSize * (0.86 + 0.14 * compact) * (1 + pulse * 0.1),
    );
    flare.material.opacity = 0.65 + 0.32 * sin(3.1 * t);
    mist.position.set(
      mode === 3 ? focusX : 0,
      mode === 3 ? focusY : originY,
      -6,
    );
    flash.material.opacity = pulse * 0.37;
    mist.material.opacity +=
      ((idle ? 0.16 : 0.66) - mist.material.opacity) * lag;
    cursor.visible = mode === 3 || mode === 9;
    secondCursor.visible = mode === 9;
    if (mode === 9) {
      cursor.position.set(centerX - vx, centerY - vy, 0);
      secondCursor.position.set(centerX + vx, centerY + vy, 0);
    } else cursor.position.set(focusX, focusY, 0);
    dust.rotation.z = t * 0.014;
    dust.position.y = cos(t * 0.3) * 0.7;
    const radius =
      (mode === 3 ? 0.72 : mode === 1 ? 4.4 : mode === 2 ? 3.4 : 2.54) *
      (0.68 + 0.32 * compact);
    sparks.rotation.set(0.27 * sin(t * 0.33), 0.24 * cos(t * 0.32), t * 0.14);
    sparks.material.opacity = 0.78 + 0.21 * sin(t * 2);
    stars.visible = showGate && mode !== 3 && gateAlpha > 0.01;
    if (stars.visible)
      for (const star of stars.children)
        star.material.opacity = gateAlpha * 0.86;
    if (showGate) {
      gateRadius += (radius - gateRadius) * (1 - Math.exp(-dt * 3.6));
      gateX += ((mode === 3 ? focusX : tilt * 0.2) - gateX) * lag;
      gateY += ((mode === 3 ? focusY : originY) - gateY) * lag;
    }
    stars.position.set(tilt * 0.2, originY, -1.6);
    stars.scale.setScalar(gateRadius / 2.54);
    stars.rotation.z = t * 0.082;
    halo.forEach((ring, i) => {
      const scale =
        ringDepth * gateRadius * (1 + pulse * 0.09 + 0.012 * sin(2 * t + i));
      ring.scale.setScalar(scale);
      ring.position.set(gateX * ringDepth, gateY * ringDepth, -3.3);
      ring.rotation.set(
        -pitch * 0.42 + 0.08 * sin(t * 0.4),
        tilt * 0.38,
        i === 0 ? t * 0.082 : i === 1 ? -t * 0.13 : t * 0.047,
      );
      ring.visible = gateAlpha > 0.01;
      ring.material.opacity =
        gateAlpha *
        (mode === 1 || mode === 2 ? 0.79 : 0.52) *
        (i === 2 ? 0.57 : 1);
    });
    const glowTarget = idle
      ? 0.12
      : mode === 1 || mode === 7
        ? 0.26
        : mode === 0
          ? 0.48
          : 0.53;
    trail.material.uniforms.gain.value =
      T.MathUtils.lerp(glowFrom, glowTarget, settle) + 0.16 * pulse;
    for (let i = 0; i < N; i++) {
      const q = particles[i],
        { r, s, u, f, a, point } = q,
        side = i % 2 ? 1 : -1;
      const progress = forming
        ? min(1, max(0, (age - q.delay) / q.duration))
        : 1;
      // Open paths must not wrap to their entrance in the middle of a flight.
      if (progress >= 1) q.flow += travel;
      let size = 0.26 + r * r * 0.62,
        phase = 0,
        wrap = false;
      if (idle) {
        wander(q, field, aspect, cameraZ, tilt, pitch, pos, dir);
        size =
          (0.17 + 1.06 * pow(r, 4)) * (0.8 + 0.4 * f) * min(1, sqrt(aspect));
      } else if (mode === 5) {
        // A continuous three-lobed knot with alternating over/under crossings.
        const v = TAU * u + t * 0.63,
          R = (1.58 + 0.48 * (s - 0.5)) * tight;
        const X = sin(v) + 2 * sin(2 * v),
          Y = cos(v) - 2 * cos(2 * v);
        const dx = cos(v) + 4 * cos(2 * v),
          dy = -sin(v) + 4 * sin(2 * v);
        const spin = t * 0.16 + tilt * 0.5,
          cc = cos(spin),
          ss = sin(spin);
        pos.set(
          R * (cc * X - ss * Y),
          R * (ss * X + cc * Y) + originY,
          -2.75 * sin(3 * v) + 1.6 * (f - 0.5) + pitch * Y,
        );
        dir.set(
          R * (cc * dx - ss * dy),
          R * (ss * dx + cc * dy),
          -8.25 * cos(3 * v),
        );
        size *= 0.57 + 0.46 * tight;
      } else if (mode === 6) {
        // Two counter-flowing helixes, each with a thinner secondary wake.
        phase = (u + q.flow * (0.135 + s * 0.022)) % 1;
        wrap = true;
        const v = phase * TAU * 1.42 + t * 0.6,
          twist = phase * TAU * 5 + a + t;
        const R = reach * (0.34 + 0.09 * sin(phase * PI) + 0.06 * (s - 0.5));
        const spread = (0.14 + f * 0.74) * tight;
        pos.set(
          side * (phase - 0.5) * 2.35 * span,
          side * R * sin(v) +
            spread * cos(twist) +
            tilt * (phase - 0.5) * reach,
          side * 4 * cos(v) + spread * sin(twist) + pitch * 3,
        );
        dir.set(
          side * 2.35 * span,
          side * R * 8.92 * cos(v) - spread * 31.4 * sin(twist) + tilt * reach,
          -side * 35.7 * sin(v) + spread * 31.4 * cos(twist),
        );
        size *= min(1, phase * 12, (1 - phase) * 12) * (0.62 + 0.62 * tight);
      } else if (mode === 7) {
        // Twelve inclined orbital paths form a revolving sphere.
        const band = i % 12,
          v =
            (TAU * (Math.floor(i / 12) + s * 0.55)) / 100 +
            t * (0.63 + 0.016 * band);
        const longitude = (PI * band) / 12 + t * 0.17 + tilt,
          lat = 0.54 + 0.24 * sin(t * 0.26) + pitch * 0.54;
        const C = cos(longitude),
          S = sin(longitude),
          cl = cos(lat),
          sl = sin(lat);
        const R = (4.7 + 0.19 * (f - 0.5)) * tight;
        pos.set(
          R * C * cos(v),
          R * (cl * sin(v) - sl * S * cos(v)) + originY,
          R * (sl * sin(v) + cl * S * cos(v)),
        );
        dir.set(
          -C * sin(v),
          cl * cos(v) + sl * S * sin(v),
          sl * cos(v) - cl * S * sin(v),
        );
        size *= 0.48 + 0.38 * tight;
      } else if (mode === 8) {
        // Staggered sheets of rain break into outward arcs at the waterline.
        phase = (u + q.flow * (0.29 + 0.2 * r)) % 1;
        wrap = true;
        const z = (r - 0.5) * 10,
          plane = (cameraZ - z) / 3;
        const fall = min(1, phase / 0.81),
          bounce = max(0, (phase - 0.81) / 0.19);
        const drift = 0.19 + tilt * 0.35;
        const X = (s - 0.5) * 2.28 * aspect + (fall - 0.5) * drift;
        pos.set(
          plane * X + side * bounce * 1.8,
          plane *
            (1.17 -
              1.83 * fall +
              0.07 * sin(X * 4 + t) +
              0.18 * sin(bounce * PI)),
          z + bounce * 2 * cos(a),
        );
        if (bounce > 0)
          dir.set(side * 1.8, plane * 0.18 * PI * cos(bounce * PI), 2 * cos(a));
        else dir.set(drift, -1.83, 0.05);
        size *=
          min(1, phase * 12, 1 - bounce) *
          (0.75 + r * 0.72) *
          (0.6 + 0.4 * tight);
      } else if (mode === 9) {
        // The fingertips are the centres of two orbits joined by a moving braid.
        const v = u * TAU + t * 1.74,
          noise = (s - 0.5) * 0.24;
        if (i % 3 === 0) {
          phase = (u + 0.42 * q.flow) % 1;
          wrap = true;
          const k = phase,
            theta = k * TAU * 2 + t * 2;
          const width = twinWidth * (0.21 + 0.18 * f);
          pos.set(
            centerX + vx * (2 * k - 1) - ay * width * sin(theta),
            centerY + vy * (2 * k - 1) + ax * width * sin(theta),
            width * cos(theta),
          );
          dir.set(
            2 * vx - ay * width * TAU * 2 * cos(theta),
            2 * vy + ax * width * TAU * 2 * cos(theta),
            -width * TAU * 2 * sin(theta),
          );
          size *= min(1, k * 10, (1 - k) * 10) * 0.72;
        } else {
          const R = twinWidth * (0.63 + 0.39 * f + noise);
          pos.set(
            centerX + side * vx + R * cos(v),
            centerY + side * vy + side * R * sin(v),
            R * 0.61 * cos(v + t),
          );
          dir.set(-sin(v), side * cos(v), -0.61 * sin(v + t));
          size *= 0.32 + 0.56 * min(1, twinWidth / 2);
        }
      } else if (mode === 0) {
        // Paired, banked logarithmic streams. Larger blades sweep across the foreground.
        phase = (u + q.flow * (0.088 + 0.02 * f)) % 1;
        wrap = true;
        const k = 1 - phase;
        const A = phase * 3.85 - 1.16 + 0.16 * sin(t * 0.3) + 0.36 * (s - 0.5);
        const radius = 2.4 + 6.4 * k * k;
        const scatter = (f - 0.5) * (0.65 + k * 2.7);
        const R = radius + scatter;
        const X = side * R * cos(A),
          Y = side * (2.65 + 1.5 * k + scatter) * sin(A);
        const dx = side * (-12.8 * k * cos(A) - R * 3.85 * sin(A));
        const dy =
          side * ((2.65 + 1.5 * k + scatter) * 3.85 * cos(A) - 1.5 * sin(A));
        const w = max(0.39, aspect * 0.8);
        const z = -5 + 9.5 * k + (s - 0.5) * 2.8;
        pos.set(
          (X * ca - Y * sa) * w,
          X * sa * 0.74 + Y * ca + originY + pitch * k * 1.8,
          z,
        );
        dir.set((dx * ca - dy * sa) * w, dx * sa * 0.74 + dy * ca, -9);
        size *=
          (0.43 + 1.22 * k) *
          min(1, phase * 11, k * 6) *
          (0.72 + 0.28 * compact);
        if (i < 84) {
          const theta = (TAU * (i % 42)) / 42 + t * (i < 42 ? 0.12 : -0.1);
          const R = (i < 42 ? 3.65 : 4.65) * (0.75 + 0.25 * compact);
          pos.set(R * cos(theta), R * sin(theta) + originY, -4);
          dir.set(cos(theta), sin(theta), -0.14);
          size = i < 42 ? 0.47 : 0.72;
        }
      } else if (mode === 1) {
        const ring = Math.floor(q.slot / 120),
          j = q.slot % 120;
        const angle =
          -PI +
          1.05 +
          (TAU * (j + (ring % 2) * 0.5)) / 120 +
          (t - ringStart) * (ring % 2 ? 1 : -1) * (0.05 + ring * 0.014);
        const R =
          1.35 +
          ring * (0.52 + aspect * 0.13) +
          0.16 * sin(angle * 8 + t * 1.2);
        const z =
          sin(angle * 4 + ring * 0.67 + t) * 0.48 +
          pitch * R * sin(angle) +
          tilt * R * cos(angle);
        pos.set(cos(angle) * R, sin(angle) * R + originY, z);
        dir.set(
          cos(angle + 0.16 * sin(t + ring)),
          sin(angle + 0.16 * sin(t + ring)),
          0.22 * sin(t + ring),
        );
        size = (0.35 + ring * 0.071) * (j % 3 === 0 ? 1.1 : 0.7);
      } else if (mode === 3) {
        phase = (u + q.flow * (0.36 + 0.07 * f)) % 1;
        wrap = true;
        const k = 1 - phase,
          angle = a + phase * 5.6 - t * 0.68;
        const hx =
            side * half * distanceRatio * (1.12 + 0.55 * sin(phase * PI)),
          hy =
            ((s - 0.5) * 10 + side * 3.6 * sin(phase * PI + t * 0.7)) *
            distanceRatio;
        const radius = k * (1.22 + 0.96 * r);
        pos.set(
          hx * k + focusX * phase + radius * cos(angle),
          hy * k + focusY * phase + radius * sin(angle),
          k * (5 * sin(a) + 2),
        );
        dir.set(
          focusX - hx - radius * 5.6 * sin(angle),
          focusY -
            hy +
            radius * 5.6 * cos(angle) +
            side * 3.6 * distanceRatio * PI * k * cos(phase * PI + t * 0.7),
          -pos.z,
        );
        size *= (0.4 + 1.36 * k) * min(1, phase * 11, k * 14);
      } else if (mode === 4) {
        phase = (u + q.flow * (0.18 + 0.07 * s)) % 1;
        wrap = true;
        const k = 1 - phase,
          A = a + phase * 3 + t * 0.15;
        const R = k * k * (half + 4) * (0.45 + s) + 0.18;
        pos.set(cos(A) * R, phase * 11 - 6.8 + f, sin(A) * R * 0.62 - 1);
        dir.set(-cos(A) * R * 2 - sin(A) * R * k * 3, 11 * k, -sin(A) * R);
        size *= min(1, k * 7, phase * 9) * (0.44 + 1.15 * k);
      } else {
        phase = (u + q.flow * (0.18 + 0.05 * r)) % 1;
        wrap = true;
        const A = a + t * 0.17 + phase * 0.6;
        const R = (2.3 + f * 6.4) * (1 + tilt * 0.25);
        pos.set(cos(A) * R, sin(A) * R + originY + pitch, -22 + phase * 32);
        dir.set(-R * sin(A) * 0.6, R * cos(A) * 0.6, 14);
        size *= 2.2 * min(1, phase * 7, (1 - phase) * 9);
      }
      const reset = first || newPath || (wrap && phase < q.phase);
      q.phase = phase;
      previous.copy(point);
      if (reset) {
        q.goal.copy(pos);
        q.targetDir.copy(dir).normalize();
      } else {
        q.goal.lerp(pos, lag);
        q.targetDir.lerp(dir.normalize(), min(1, lag * 1.6)).normalize();
      }
      if (progress < 1) {
        // The fast fingertip group inherits momentum on interruptions. Start
        // with zero added acceleration so it does not lurch at low frame rates.
        const mix = q.lead
          ? T.MathUtils.smootherstep(progress, 0, 1)
          : ease(0, 1, progress);
        const arc = mix * (1 - mix);
        const drift = age / (1 + age * 3);
        delta.subVectors(q.goal, q.start);
        // Bend each path sideways and in depth. Inherit a little momentum,
        // then align the blade with the tangent before easing into its slot.
        const dx = -delta.y * q.bend,
          dy = delta.x * q.bend,
          dz = sin(a) * 4.8;
        point
          .copy(q.start)
          .addScaledVector(q.departure, drift * (1 - mix))
          .addScaledVector(delta, mix);
        point.x += dx * arc;
        point.y += dy * arc;
        point.z += dz * arc;
        tangent
          .set(
            delta.x + dx * (1 - 2 * mix),
            delta.y + dy * (1 - 2 * mix),
            delta.z + dz * (1 - 2 * mix),
          )
          .normalize();
        q.dir.copy(q.startDir);
        steer(q.dir, tangent, ease(0, 0.32, progress));
        steer(q.dir, q.targetDir, ease(0.58, 1, progress));
        q.scale = T.MathUtils.lerp(q.startSize, size, mix);
        q.shine = arc * 1.55;
      } else {
        point.copy(q.goal);
        q.dir.copy(q.targetDir);
        q.scale = reset ? size : q.scale + (size - q.scale) * lag;
        q.shine = 0;
      }
      if (dt > 0 && !reset)
        q.velocity.subVectors(point, previous).multiplyScalar(1 / dt);
      else q.velocity.set(0, 0, 0);
      obj.position.copy(point);
      obj.quaternion.setFromUnitVectors(axis, q.dir);
      obj.rotateY(sin(roll + a) * 0.85);
      const length = max(0.0001, q.scale);
      obj.scale.set(length * 1.18, length, length);
      obj.updateMatrix();
      cloud.setMatrixAt(i, obj.matrix);
    }
    trails.step(dt, forming);
    cloud.instanceMatrix.needsUpdate = true;
    first = false;
  }
  return {
    cast,
    step,
    get assembling() {
      return mode !== -1 && age < finish + 0.45;
    },
  };
}
