import * as T from "./three.module.min.js";
const { cos, sin, PI } = Math;
const silk = (color, metalness = 0.08) =>
  new T.MeshStandardMaterial({
    color,
    metalness,
    roughness: 0.44,
    side: T.DoubleSide,
  });
export function immortal(parent) {
  const dark = silk(0x0d1728),
    navy = silk(0x123456),
    jade = silk(0x0e646b),
    pale = silk(0xeee9d5),
    gold = silk(0xffc257, 0.57),
    hair = silk(0x131320, 0.22),
    bright = new T.MeshBasicMaterial({ color: 0x9cffff });
  const body = new T.Group();
  parent.add(body);
  const motions = [];
  let rightArm, spark;
  function add(geo, mat, x = 0, y = 0, z = 0, group = body) {
    const mesh = new T.Mesh(geo, mat);
    mesh.position.set(x, y, z);
    mesh.castShadow = mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  }
  function ball(x, y, z, a, b, d, m) {
    const mesh = add(new T.SphereGeometry(1, 18, 13), m, x, y, z);
    mesh.scale.set(a, b, d);
    return mesh;
  }
  function cone(x, y, z, a, b, h, m) {
    return add(new T.CylinderGeometry(a, b, h, 20), m, x, y, z);
  }
  function link(A, B, a, b, m) {
    const p = new T.Vector3(...A),
      q = new T.Vector3(...B),
      mid = p.clone().lerp(q, 0.5);
    const mesh = cone(...mid, b, a, p.distanceTo(q), m);
    mesh.quaternion.setFromUnitVectors(
      new T.Vector3(0, 1, 0),
      q.sub(p).normalize(),
    );
    return mesh;
  }
  // Dynamic cloth panels with woven edge bands. The roots stay pinned to the body.
  function cloth(rows, cols, mats, band, sample) {
    const geo = new T.BufferGeometry(),
      pos = new T.BufferAttribute(
        new Float32Array((rows + 1) * (cols + 1) * 3),
        3,
      ),
      idx = [];
    geo.setAttribute("position", pos);
    let last = -1;
    for (let j = 0; j < rows; j++)
      for (let i = 0; i < cols; i++) {
        const a = j * (cols + 1) + i,
          b = a + cols + 1,
          mi = band(i, j);
        if (last !== mi) {
          geo.addGroup(idx.length, 0, mi);
          last = mi;
        }
        geo.groups.at(-1).count += 6;
        idx.push(a, a + 1, b, b, a + 1, b + 1);
      }
    geo.setIndex(idx);
    const mesh = add(geo, mats);
    mesh.frustumCulled = false;
    motions.push((t, v, bend) => {
      for (let j = 0; j <= rows; j++)
        for (let i = 0; i <= cols; i++) {
          const [x, y, z] = sample(i / cols, j / rows, t, v, bend);
          pos.setXYZ(j * (cols + 1) + i, x, y, z);
        }
      pos.needsUpdate = true;
      geo.computeVertexNormals();
    });
  }
  // Layered split robe and trousers.
  for (const s of [-1, 1]) {
    const z = 0.23 * s;
    link([s * 0.092, 1, 0], [s * 0.084, 0.14, z], 0.111, 0.067, dark);
    ball(s * 0.083, 0.075, z - 0.044, 0.076, 0.087, 0.145, dark);
    cone(s * 0.084, 0.18, z, 0.075, 0.073, 0.025, gold);
  }
  cloth(
    22,
    48,
    [navy, gold, jade],
    (i, j) => (j === 20 ? 1 : j > 18 ? 2 : 0),
    (u, f, t, v, b) => {
      const a = u * 2 * PI,
        r = 0.173 + 0.23 * f + 0.028 * sin(a * 11 + t * 2 - f * 5) * f;
      return [
        r * sin(a) - b * f * f * 0.25,
        1.09 - 0.86 * f + v * f * f * 0.25 + 0.06 * f * sin(t * 3 + a * 4),
        r * cos(a) * 0.81 + f * f * (0.41 + 0.77 * v),
      ];
    },
  );
  for (const s of [-1, 1]) {
    cloth(
      25,
      14,
      [pale, gold, jade],
      (i, j) => (j === 23 ? 1 : j > 20 ? 2 : 0),
      (u, f, t, v, b) => {
        const a = 0.035 + u * 2.83 + f * 0.34,
          r = 0.195 + 0.28 * f + 0.033 * sin(a * 9 + t * 3 - f * 5) * f;
        return [
          s * r * sin(a) + f * f * (0.08 * sin(4 * t - 5 * f) - b * 0.53),
          1.105 -
            f * (0.84 + 0.14 * cos(u * 5)) +
            0.12 * f * sin(t * 3 - 5 * f + s) +
            0.39 * v * f * f,
          r * cos(a) * 0.78 + f * f * (0.52 + 0.89 * v),
        ];
      },
    );
  }
  // Tunic, belt, collar, shoulder guards.
  cone(0, 1.31, 0, 0.247, 0.155, 0.46, pale).scale.z = 0.7;
  cone(0, 1.085, 0, 0.18, 0.181, 0.124, navy);
  for (const y of [1.026, 1.14]) cone(0, y, 0, 0.185, 0.184, 0.016, gold);
  ball(0, 1.08, 0.17, 0.05, 0.052, 0.024, gold);
  cone(0, 1.587, 0, 0.107, 0.237, 0.134, jade).scale.z = 0.73;
  cone(0, 1.61, 0, 0.115, 0.175, 0.05, gold).scale.z = 0.84;
  for (const s of [-1, 1]) {
    const root = [s * 0.222, 1.504, 0],
      elbow = [s * 0.345, 1.185, 0.05],
      wrist = [s * 0.48, 1.07, -0.19];
    const start = body.children.length;
    link(root, elbow, 0.126, 0.114, pale);
    link(elbow, wrist, 0.132, 0.07, navy);
    const skin = silk(0xdca872);
    ball(...wrist, 0.052, 0.08, 0.059, skin);
    if (s === 1) {
      for (const j of [-1, 1])
        link(
          [0.51, 1.06 + j * 0.016, -0.195],
          [0.622, 1.055 + j * 0.021, -0.222],
          0.014,
          0.009,
          skin,
        );
      const tex = document.createElement("canvas");
      tex.width = tex.height = 128;
      const c = tex.getContext("2d"),
        gradient = c.createRadialGradient(64, 64, 0, 64, 64, 64);
      for (const [p, k] of [
        [0, "#fff"],
        [0.12, "#b9ffff"],
        [0.4, "#33eaff99"],
        [1, "#13afff00"],
      ])
        gradient.addColorStop(p, k);
      c.fillStyle = gradient;
      c.fillRect(0, 0, 128, 128);
      spark = new T.Sprite(
        new T.SpriteMaterial({
          map: new T.CanvasTexture(tex),
          transparent: true,
          depthWrite: false,
          blending: T.AdditiveBlending,
        }),
      );
      spark.position.set(0.636, 1.049, -0.21);
      body.add(spark);
    }
    for (let j = 0; j < 3; j++) {
      ball(
        s * (0.22 + 0.03 * j),
        1.54 - 0.037 * j,
        0,
        0.143,
        0.049,
        0.173,
        j === 1 ? gold : navy,
      ).rotation.z = -s * 0.23;
    }
    link([s * 0.16, 1.5, 0], [s * 0.405, 1.65, 0.04], 0.05, 0.002, gold);
    cloth(
      18,
      9,
      [pale, jade, gold],
      (i, j) => (j === 16 ? 2 : j > 13 ? 1 : 0),
      (u, f, t, v, b) => {
        const a = u * PI * 1.5;
        return [
          s *
            (0.38 +
              0.118 * cos(a) +
              0.15 * f +
              0.058 * f * sin(t * 2 + 5 * f)) -
            b * f * f * 0.4,
          1.18 +
            0.106 * sin(a) -
            f * (0.66 - 0.3 * v) +
            f * 0.08 * sin(t * 3 - f * 6),
          0.04 - u * 0.18 + f * (0.71 + v * 0.68),
        ];
      },
    );
    if (s === 1) {
      rightArm = new T.Group();
      rightArm.position.set(...root);
      for (const part of body.children.slice(start)) {
        part.position.sub(rightArm.position);
        rightArm.add(part);
      }
      body.add(rightArm);
    }
    for (let j = 0; j < 2; j++)
      cloth(
        32,
        5,
        [j ? gold : jade],
        () => 0,
        (u, f, t, v, b) => {
          const q = f * f,
            phase = t * 3 - f * 8 + j * 2;
          return [
            s * (0.16 + 0.65 * f + 0.17 * f * sin(phase)) +
              (u - 0.5) * (j ? 0.036 : 0.116) -
              b * q * 0.88,
            1.11 -
              0.52 * f +
              0.21 * f * sin(phase + s) +
              v * 0.36 * f +
              (u - 0.5) * 0.08 * cos(phase),
            0.09 + f * (1.2 + v * 0.85 - j * 0.31),
          ];
        },
      );
  }
  // Hair knot, hairpin and independently swept locks.
  ball(0, 1.755, 0, 0.162, 0.211, 0.159, hair);
  ball(0, 1.742, -0.056, 0.14, 0.17, 0.133, silk(0xe0a978));
  ball(0, 1.943, 0.055, 0.087, 0.116, 0.091, hair);
  cone(0, 1.924, 0.047, 0.11, 0.084, 0.065, gold);
  link([-0.19, 1.96, 0.05], [0.19, 1.99, 0.05], 0.012, 0.008, gold);
  for (const s of [-1, 1])
    link(
      [s * 0.085, 1.934, 0.065],
      [s * 0.122, 2.09, 0.046],
      0.026,
      0.002,
      gold,
    );
  ball(0, 1.966, 0.139, 0.024, 0.044, 0.018, bright);
  for (let j = -7; j <= 7; j++) {
    const portion = j / 7,
      base = portion * 0.127;
    cloth(
      25,
      4,
      [j % 4 ? hair : dark],
      () => 0,
      (u, f, t, v, b) => {
        const wave = t * 2.9 - f * 7 + portion * 1.64,
          scale = 1 - 0.91 * f ** 3;
        return [
          base * (1 + f * 0.66) +
            0.12 * f * sin(wave) +
            (u - 0.5) * 0.071 * scale -
            b * 0.62 * f * f,
          1.87 -
            f * (1.03 - 0.21 * portion ** 2 - 0.36 * v + 0.14 * cos(j * 7)) +
            0.09 * sin(wave) * f,
          0.081 +
            0.079 * (1 - portion ** 2) +
            0.19 * f +
            f * f * (0.42 + v * 0.95) +
            0.015 * cos(u * 5) +
            0.032 * sin(j),
        ];
      },
    );
  }
  const ride = new T.Group();
  parent.add(ride);
  const crystal = new T.MeshStandardMaterial({
    color: 0x9affef,
    emissive: 0x138595,
    metalness: 0.61,
    roughness: 0.19,
  });
  const blade = new T.OctahedronGeometry(1);
  add(blade, crystal, 0, -0.05, -0.47, ride).scale.set(0.23, 0.061, 2.14);
  for (let s of [-1, 1]) {
    const trim = add(blade, bright, s * 0.108, -0.042, -0.42, ride);
    trim.scale.set(0.018, 0.032, 1.62);
    const wing = add(blade, gold, s * 0.17, -0.05, 1.08, ride);
    wing.scale.set(0.245, 0.056, 0.088);
    wing.rotation.y = -s * 0.52;
  }
  const grip = add(
    new T.CylinderGeometry(0.043, 0.041, 0.59),
    navy,
    0,
    -0.05,
    1.409,
    ride,
  );
  grip.rotation.x = PI / 2;
  add(blade, gold, 0, -0.05, 1.73, ride).scale.set(0.093, 0.088, 0.153);
  for (const s of [-1, 0, 1]) {
    const trace = add(
      new T.PlaneGeometry(0.018, 3.7),
      new T.MeshBasicMaterial({
        color: 0x8affff,
        transparent: true,
        opacity: 0.54,
        side: T.DoubleSide,
        blending: T.AdditiveBlending,
      }),
      0.105 * s,
      -0.068,
      3,
      ride,
    );
    trace.rotation.x = -PI / 2;
    trace.castShadow = false;
  }
  return (t, v, b, energy, aim) => {
    const gesture = Math.min(1, energy * 4) * (1 - energy ** 3);
    rightArm.rotation.z = gesture * 1.53 + 0.11 * sin(t * 1.6) + aim * 0.29;
    spark.scale.setScalar(0.46 * gesture);
    spark.visible = gesture > 0.02;

    body.rotation.z = b * 0.27;
    body.rotation.x = -v * 0.25;
    ride.rotation.z = b * 0.23;
    ride.rotation.y = b * 0.16;
    parent.position.y = 0.046 * sin(t * 2);
    for (const animate of motions) animate(t, v, b);
  };
}
