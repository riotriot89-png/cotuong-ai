import * as T from "three";
import { RoundedBoxGeometry } from "three/addons/geometries/RoundedBoxGeometry.js";
import { RoomEnvironment } from "three/addons/environments/RoomEnvironment.js";
const V = (...args) => new T.Vector3(...args),
  pi = Math.PI,
  tau = 2 * pi;
const material = (color, roughness = 0.45, metalness = 0) =>
  new T.MeshStandardMaterial({ color, roughness, metalness });
const ruby = material(0xcf0029, 0.26, 0.43),
  gold = material(0xffbc53, 0.2, 0.79),
  blush = material(0xffc7b6, 0.62),
  pearl = material(0xfff4de),
  cherry = material(0xd30624, 0.17, 0.3);
ruby.side = T.DoubleSide;
function add(g, o, x = 0, y = 0, z = 0) {
  g.add(o);
  o.position.set(x, y, z);
  return o;
}
function mesh(g, geo, m, ...p) {
  let o = add(g, new T.Mesh(geo, m), ...p);
  o.castShadow = o.receiveShadow = true;
  return o;
}
const box = (g, m, w, h, d, r, ...p) =>
  mesh(g, new RoundedBoxGeometry(w, h, d, 4, r), m, ...p);
const ballGeo = new T.SphereGeometry(1, 32, 20);
function ball(g, m, x, y, z, w, h = w, d = w) {
  let o = mesh(g, ballGeo, m, x, y, z);
  o.scale.set(w, h, d);
  return o;
}
function curve(g, m, path, r) {
  return mesh(
    g,
    new T.TubeGeometry(
      new T.CatmullRomCurve3(path.map((p) => V(...p))),
      48,
      r,
      8,
    ),
    m,
  );
}
function surface(n, k, point) {
  let pos = [],
    idx = [];
  for (let i = 0; i <= n; i++)
    for (let j = 0; j <= k; j++) {
      pos.push(...point(i / n, j / k));
      let a = i * (k + 1) + j,
        b = a + k + 1;
      if (i < n && j < k) idx.push(a, b, a + 1, a + 1, b, b + 1);
    }
  let geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setIndex(idx);
  geo.computeVertexNormals();
  return geo;
}
function ribbon(g, pts, w, axis, twist, pleat = 0, m = ruby) {
  const path = new T.CatmullRomCurve3(pts.map((p) => V(...p)));
  function sample(u, v) {
    let p = path.getPoint(u),
      t = path.getTangent(u),
      a = axis.clone().applyAxisAngle(t, twist(u));
    let normal = t.clone().cross(a).normalize();
    a = normal.clone().cross(t);
    let f = 1 - pleat * Math.pow(Math.abs(2 * u - 1), 4),
      b = 2 * v - 1;
    return p
      .addScaledVector(a, b * w * f)
      .addScaledVector(
        normal,
        w * ((1 - b * b) * 0.14 + pleat * Math.cos(b * 6.28) * (1 - f) * 0.2),
      );
  }
  mesh(g, surface(88, 18, sample), m);
  if (w > 0.2)
    for (let v of [0.025, 0.975]) {
      let path = Array.from({ length: 80 }, (_, i) => sample(i / 79, v));
      mesh(
        g,
        new T.TubeGeometry(new T.CatmullRomCurve3(path), 90, 0.006, 4),
        m,
      );
    }
}
function balloon(g, m, x, y, z, r, star = false) {
  let geo = surface(96, 44, (u, v) => {
    const a = u * tau,
      b = (v - 0.5) * pi,
      f = Math.cos(b),
      s = Math.sin(a),
      c = Math.cos(a);
    if (star) {
      let radius = f * (0.77 + 0.23 * Math.cos(5 * a) * f ** 4);
      return V(radius * s, radius * c, 0.36 * Math.sin(b));
    }
    return V(
      f * s ** 3,
      (f *
        (13 * c -
          5 * Math.cos(2 * a) -
          2 * Math.cos(3 * a) -
          Math.cos(4 * a) +
          2)) /
        16,
      0.51 * Math.sin(b) * (1 - 0.32 * f * c ** 4),
    );
  });
  m.side = T.DoubleSide;
  const o = mesh(g, geo, m, x, y, z);
  o.scale.setScalar(r);
  return o;
}
function gift() {
  const root = new T.Group(),
    g = add(root, new T.Group(), 0, -0.35, 0);
  const lid = add(g, new T.Group(), 0, 0.66, 0);
  let pink = material(0xffdbcc, 0.49);
  box(g, blush, 2.86, 2.14, 2.48, 0.055, 0, -0.4, 0);
  box(lid, pink, 3, 0.58, 2.62, 0.057, 0, 0.29, 0);
  // Round the bands around the edges of the paper
  for (let i = 0; i < 2; i++) {
    for (let s of [-1, 1]) {
      box(
        g,
        ruby,
        i ? 0.035 : 0.47,
        2.13,
        i ? 0.47 : 0.035,
        0.015,
        i ? s * 1.434 : 0,
        -0.4,
        i ? 0 : s * 1.244,
      );
      box(
        lid,
        ruby,
        i ? 0.035 : 0.47,
        0.58,
        i ? 0.47 : 0.035,
        0.014,
        i ? s * 1.504 : 0,
        0.29,
        i ? 0 : s * 1.314,
      );
    }
    box(lid, ruby, i ? 3 : 0.47, 0.038, i ? 0.47 : 2.62, 0.016, 0, 0.584, 0);
  }
  let bow = add(lid, new T.Group(), 0, 0.83, 0);
  bow.rotation.y = 0.22;
  for (let s of [-1, 1]) {
    const h = s > 0 ? 0.8 : 0.91;
    ribbon(
      bow,
      [
        [0, 0, 0],
        [s * 0.52, h * 0.68, -0.06],
        [s * 1.13, h, 0],
        [s * 1.49, h * 0.82, 0.08],
        [s * 1.58, h * 0.43, 0.15],
        [s * 1.27, 0.015, 0.23],
        [s * 0.64, -0.065, 0.2],
        [0, 0, 0.06],
      ],
      0.376,
      V(0, 0, 1),
      (u) => s * (0.32 + Math.sin(u * tau + 0.2) * 0.36),
      0.53,
    );
  }
  ribbon(
    bow,
    [
      [0, 0, 0],
      [-0.55, 0.02, 0.42],
      [-0.94, -0.13, 1.02],
      [-1.14, -0.2, 1.26],
      [-1.19, -0.46, 1.31],
      [-1.26, -1.07, 1.27],
      [-1.59, -1.39, 1.43],
      [-1.86, -1.34, 1.48],
    ],
    0.254,
    V(1, 0, 0),
    (u) => -0.58 + u * 1.2,
    0.26,
  );
  ribbon(
    bow,
    [
      [0, 0, 0],
      [0.63, 0, 0.37],
      [1.04, -0.145, 0.73],
      [1.55, -0.22, 1],
      [1.74, -0.44, 1.06],
      [1.78, -0.89, 1.14],
      [2.09, -1.19, 1.14],
      [2.38, -1.03, 0.97],
    ],
    0.26,
    V(0, 0, 1),
    (u) => 0.6 - u * 1.55,
    0.24,
  );
  box(bow, ruby, 0.53, 0.49, 0.63, 0.165, 0, 0.04, 0.1).rotation.z = -0.13;
  // Gold cord and embossed heart tag
  curve(
    lid,
    gold,
    [
      [0.04, 0.86, 0.26],
      [0.51, 0.65, 1],
      [0.74, 0.6, 1.31],
      [0.79, 0.45, 1.38],
      [0.78, -0.18, 1.38],
    ],
    0.013,
  );
  let tag = balloon(lid, gold, 0.78, -0.3, 1.39, 0.245);
  tag.rotation.z = -0.23;
  tag.scale.z = 0.092;
  let accents = [];
  for (let [x, y, z, r, tilt, type] of [
    [-2.28, 1.24, 0.3, 0.359, 0.42, 0],
    [2.15, 1.33, 0, 0.236, -0.3, 1],
    [2.39, -1.02, 1, 0.278, -0.34, 0],
    [-2.38, -0.42, 0.3, 0.19, 0.36, 1],
  ]) {
    let o = balloon(root, type ? gold : cherry, x, y, z, r, !!type);
    o.rotation.set(-0.1, type ? -0.27 : 0.33, tilt);
    accents.push([o, y]);
  }
  // curled foil streamers
  for (let s of [-1, 1]) {
    const a = Array.from({ length: 33 }, (_, i) => {
      let t = i / 32;
      return [
        s * (2.95 - 0.43 * t + 0.15 * Math.cos(t * 10)),
        s * (1.56 - 0.99 * t + 0.085 * Math.sin(10 * t)) - 0.1,
        Math.sin(t * 10) * 0.18,
      ];
    });
    ribbon(root, a, 0.044, V(1, 0, 0), (t) => t * 2, 0, ruby);
  }
  for (let [x, y, r] of [
    [-1.99, 1.79, 0.052],
    [1.7, 1.96, 0.042],
    [2.72, 0.18, 0.08],
    [-2.74, -0.36, 0.053],
    [-1.94, -1.44, 0.083],
    [1.96, -1.68, 0.044],
  ])
    ball(root, gold, x, y, 0, r);
  return {
    root,
    animate(t, p, x, y) {
      g.rotation.set(
        0.42 + y * 0.1 + p * 0.07,
        -0.47 + x * 0.33 + p * 2.2,
        0.155 + Math.sin(t) * 0.019 + p * 0.25,
      );
      g.position.y = -0.33 + 0.059 * Math.sin(t * 1.6) - p * 3;
      lid.position.y = 0.66 + p * 7;
      lid.rotation.z = p * 0.8;
      accents.forEach(
        ([o, v], i) => (o.position.y = v + 0.078 * Math.sin(t * 1.6 + i)),
      );
    },
  };
}
function cake() {
  let root = new T.Group(),
    g = add(root, new T.Group(), 0, -0.36, 0);
  const frosting = material(0xf97791),
    cream = material(0xffddbc),
    stem = material(0x873933);
  const round = (r, h, y, m) => {
    let o = mesh(g, new T.CylinderGeometry(r, r, h, 96), m, 0, y, 0);
    return o;
  };
  round(1.96, 0.13, -1, pearl);
  round(1.955, 0.049, -1.04, gold);
  round(1.61, 1.5, -0.15, frosting);
  function pipe(n, r, y, scale) {
    let swirl = surface(55, 50, (u, v) => {
      let a = tau * u,
        b = v * pi,
        r =
          (0.168 + 0.023 * Math.sin(8 * a + v * 9)) *
          Math.sin(b) ** 0.7 *
          (1.24 - 0.5 * v);
      return V(r * Math.cos(a) + 0.074 * v ** 4, v * 0.36, r * Math.sin(a));
    });
    cream.side = T.DoubleSide;
    for (let j = 0; j < n; j++) {
      let a = (j * tau) / n,
        o = mesh(g, swirl, cream, Math.sin(a) * r, y, Math.cos(a) * r);
      o.rotation.order = "YXZ";
      o.rotation.y = a;
      o.rotation.z = -0.54;
      o.scale.setScalar(scale);
    }
  }
  pipe(34, 1.61, -0.96, 1.13);
  pipe(30, 1.5, 0.52, 1.21);
  for (let i = 0; i < 12; i++) {
    for (let k = 0; k < 2; k++) {
      let pts = Array.from({ length: 17 }, (_, j) => {
        let a = ((i + j / 16) * tau) / 12;
        return [
          1.61 * Math.sin(a),
          0.46 - 0.16 * k - 0.39 * Math.sin((pi * j) / 16),
          1.61 * Math.cos(a),
        ];
      });
      curve(g, cream, pts, 0.047 - k * 0.024);
    }
    let a = (i * tau) / 12;
    for (let j = 0; j < 3; j++)
      ball(
        g,
        pearl,
        1.62 * Math.sin(a),
        0.19 - j * 0.14,
        1.62 * Math.cos(a),
        0.077 - 0.018 * j,
      );
    if (i % 2) {
      let o = add(
        g,
        new T.Group(),
        1.21 * Math.sin(a),
        0.85,
        1.21 * Math.cos(a),
      );
      ball(o, cherry, 0, 0, 0, 0.185, 0.17, 0.185);
      curve(
        o,
        stem,
        [
          [0, 0.12, 0],
          [0, 0.29, 0],
          [0.17, 0.53, 0],
        ],
        0.013,
      );
      o.rotation.y = a;
    }
  }
  const flames = [];
  for (let i = -1; i <= 1; i++) {
    let x = i * 0.64,
      z = i === 0 ? -0.26 : 0.16,
      h = 1.63 + (i === 0 ? 0.24 : 0);
    mesh(
      g,
      new T.CylinderGeometry(0.072, 0.072, h - 0.58, 32),
      pearl,
      x,
      (h + 0.58) / 2,
      z,
    );
    let pts = Array.from({ length: 85 }, (_, j) => [
      x + 0.071 * Math.sin(j * 0.4),
      0.6 + ((h - 0.61) * j) / 84,
      z + 0.071 * Math.cos(j * 0.4),
    ]);
    curve(g, frosting, pts, 0.019);
    mesh(g, new T.CylinderGeometry(0.012, 0.012, 0.12), stem, x, h + 0.052, z);
    let f = add(g, new T.Group(), x, h + 0.045, z);
    mesh(
      f,
      surface(32, 20, (u, v) =>
        V(
          Math.sin(tau * u) * 0.096 * Math.sin(pi * v ** 0.72),
          v * 0.42,
          Math.cos(tau * u) * 0.096 * Math.sin(pi * v ** 0.72),
        ),
      ),
      new T.MeshBasicMaterial({ color: 0xff9312, side: T.DoubleSide }),
    );
    ball(
      f,
      new T.MeshBasicMaterial({ color: 0xffffba }),
      0,
      0.126,
      0.065,
      0.065,
      0.133,
      0.06,
    );
    add(f, new T.PointLight(0xff8a22, 1.2, 2.2), 0, 0.21, 0);
    flames.push(f);
  }
  return {
    root,
    animate(t, p, x, y) {
      g.rotation.set(0.225 + 0.11 * y, Math.sin(t * 0.56) * 0.14 + x * 0.63, 0);
      flames.forEach((o, i) => {
        o.visible = !p;
        o.scale.y = 1 + 0.11 * Math.sin(t * 10 + i);
        o.rotation.z = 0.15 * Math.sin(t * 8 + i);
      });
    },
  };
}
let renderer, scene, cam, models, light, frame;
export function render(host, kind = "gift") {
  cancelAnimationFrame(frame);
  if (!renderer) {
    renderer = new T.WebGLRenderer({
      alpha: true,
      antialias: true,
      powerPreference: "low-power",
    });
    scene = new T.Scene();
    cam = new T.OrthographicCamera(-4, 4, 3, -3, 0.1, 38);
    cam.position.z = 10;
    let env = new RoomEnvironment(),
      pm = new T.PMREMGenerator(renderer);
    scene.environment = pm.fromScene(env, 0.025, 0.1, 100, {
      size: 64,
    }).texture;
    env.dispose();
    pm.dispose();
    scene.environmentIntensity = 0.56;
    light = add(scene, new T.DirectionalLight(0xfff6ed, 1.93), -4, 7, 4);
    add(scene, new T.DirectionalLight(0xffd6bc, 1.5), 3, 3, -4);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = T.PCFShadowMap;
    light.castShadow = true;
    light.shadow.mapSize.set(768, 768);
    light.shadow.normalBias = 0.012;
    light.shadow.bias = -0.0003;
    light.shadow.radius = 4;
    models = { gift: gift() };
  }
  if (!models[kind]) models[kind] = cake();
  let m = models[kind];
  Object.values(models).forEach((o) => scene.remove(o.root));
  scene.add(m.root);
  const cvs = renderer.domElement;
  host.append(cvs);
  let x = 0,
    y = 0,
    tx = 0,
    ty = 0,
    w,
    h,
    open = 0,
    prev = 0,
    off = false;
  const reduced = matchMedia("(prefers-reduced-motion: reduce)").matches;
  cvs.onpointermove = (e) => {
    let b = cvs.getBoundingClientRect();
    tx = ((e.clientX - b.left) / w) * 2 - 1;
    ty = ((e.clientY - b.top) / h) * 2 - 1;
  };
  cvs.onpointerleave = () => (tx = ty = 0);
  function draw(now) {
    if (!host.isConnected || cvs.parentElement !== host) return;
    frame = requestAnimationFrame(draw);
    if (
      !host.clientWidth ||
      !host.clientHeight ||
      host.getBoundingClientRect().bottom < 0 ||
      now - prev < (open ? 15 : 32)
    )
      return;
    if (w !== host.clientWidth || h !== host.clientHeight) {
      w = host.clientWidth;
      h = host.clientHeight;
      let size = Math.max(
        kind === "gift" ? 5.52 : 4.73,
        ((kind === "gift" ? 5.95 : 4.6) * h) / w,
      );
      cam.top = size / 2;
      cam.bottom = -cam.top;
      cam.right = (cam.top * w) / h;
      cam.left = -cam.right;
      cam.updateProjectionMatrix();
      renderer.setPixelRatio(Math.min(1.75, devicePixelRatio));
      renderer.setSize(w, h, false);
    }
    prev = now;
    x += (tx - x) * 0.13;
    y += (ty - y) * 0.13;
    const t = reduced ? 0 : now * 0.001;
    let p = open ? Math.min(1, (now - open) / 950) : 0;
    m.animate(t, kind === "gift" ? p * p : off, x, y);
    renderer.render(scene, cam);
    host.classList.add("rendered");
  }
  frame = requestAnimationFrame(draw);
  return () => {
    open = performance.now();
    off = true;
  };
}
