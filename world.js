import * as T from "./three.module.min.js";
const { sin, cos, pow, PI } = Math;
const rng = (seed) => () =>
  (seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296;
const noise = `
float hash(vec2 p){return fract(52.982*fract(dot(p,vec2(0.06711056,0.00583715))));}
float noise(vec2 p){vec2 i=floor(p), f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hash(i),hash(i+vec2(1.,0.)),f.x),mix(hash(i+vec2(0.,1.)),hash(i+1.),f.x),f.y);}
float mist(vec2 p){float v=0.;float a=.52;for(int i=0;i<5;i++){v+=a*noise(p);p=mat2(1.65,1.21,-1.21,1.65)*p+51.;a*=.49;}return v;}`;
const vertexShader = `varying vec3 world;void main(){world=(modelMatrix*vec4(position,1.)).xyz;gl_Position=projectionMatrix*viewMatrix*vec4(world,1.);}`;
const frag = `varying vec3 world;uniform float time;
const vec3 sun=vec3(.292,.155,-.944);
const vec3 horizon=vec3(.62,.76,.8);
${noise}
`;
function sky(scene, time) {
  const dome = new T.Mesh(
    new T.SphereGeometry(580, 40, 24),
    new T.ShaderMaterial({
      side: T.BackSide,
      depthWrite: false,
      uniforms: { time },
      vertexShader,
      fragmentShader:
        frag +
        `
 void main(){
 vec3 d=normalize(world-cameraPosition);float h=max(.0,d.y);
 float k=length(d-sun);
 vec3 col=mix(horizon,vec3(.016,.18,.3),smoothstep(.0,.345,h));
 col=mix(col,vec3(.018,.088,.19),smoothstep(.24,.92,h));
 vec2 p=d.xz/(h+.045)*.84; p.x+=time*.006;
 float n=mist(p*vec2(.82,1.45));
 float c=smoothstep(.45,.77,n)*smoothstep(.01,.12,h);
 col=mix(col,mix(vec3(.97,.87,.71),vec3(.48,.63,.71),smoothstep(.16,.6,h)),c*.95);
 col+=vec3(1.,.59,.26)*(.19*exp(-k*3.)+.18*exp(-k*12.));
 col=mix(col,vec3(1.,1.,.9),1.-smoothstep(.05,.051,k));
 gl_FragColor=vec4(col,1.);
 }`,
    }),
  );
  dome.renderOrder = -10;
  scene.add(dome);
  const rider = new T.Vector3();
  const sea = new T.Mesh(
    new T.PlaneGeometry(1100, 1100).rotateX(-PI / 2),
    new T.ShaderMaterial({
      uniforms: { time, rider: { value: rider } },
      vertexShader,
      fragmentShader:
        frag +
        `
uniform vec3 rider;
 void main(){
 vec3 d=normalize(world-cameraPosition);float z=length(world-cameraPosition);
 vec2 p=world.xz*vec2(.64,3.);
 float r=noise(p+time*.41)*.55+noise(p*2.5-time*.62)*.45;
 float path=exp(-abs(dot(d.xz,vec2(.955,.296)))*16.)*step(.0,-d.z);
 vec3 col=mix(vec3(.018,.17,.235),vec3(.38,.68,.7),smoothstep(.0,1.,r)*.59);
 col+=vec3(1.,.72,.36)*path*(.23+smoothstep(.54,.87,r));
 vec2 shadow=world.xz-rider.xz+vec2(.53,-.73)*rider.y;
 col*=1.-.51*exp(-length(shadow*vec2(1.75,.66)))*max(0.,1.-rider.y/24.);
 col=mix(col,vec3(.62,.76,.8),1.-exp(-.000044*z*z));
 gl_FragColor=vec4(col,1.);
 }`,
    }),
  );
  scene.add(sea);
  return (cam) => {
    rider.copy(cam.position);
    dome.position.copy(cam.position);
    sea.position.x = cam.position.x;
    sea.position.z = cam.position.z;
  };
}
// The islands, trees and eaves in each tile share one colored mesh.
function island(seed, floating, far = false) {
  const rand = rng(seed),
    pos = [],
    colors = [];
  const shade = new T.Color(),
    skyline = [];
  let detail = false;
  function tri(a, b, c, color, l = 1) {
    if (!detail) {
      const first = pos.length / 3;
      skyline.push(first, first + 1, first + 2);
    }
    pos.push(...a, ...b, ...c);
    shade.set(color).multiplyScalar(l);
    for (let j = 0; j < 3; j++) colors.push(shade.r, shade.g, shade.b);
  }
  function quad(a, b, c, d, k, l) {
    tri(a, b, c, k, l);
    tri(a, c, d, k, l);
  }
  const radius = 8 + rand() * 11,
    height = floating ? 7 : 8 + rand() * 31,
    base = floating ? 0 : -1;
  function tube(x, y, z, r, b, h, n, k, curve = 0) {
    let ring = (i, R, H) => {
      let a = (i * 2 * PI) / n + PI / 4;
      return [x + R * cos(a), y + H, z + R * sin(a)];
    };
    for (let i = 0; i < n; i++) {
      const a = ring(i, r, 0),
        c = ring(i + 1, r, 0),
        d = ring(i, b, h),
        e = ring(i + 1, b, h);
      if (curve) {
        const mid = a.map((v, j) => (v + c[j]) / 2);
        mid[1] -= curve;
        tri(a, mid, d, k);
        quad(mid, c, e, d, k);
      } else quad(a, c, e, d, k);
    }
  }
  function tree(x, y, z, h) {
    if (far) {
      tube(x, y, z, h * 0.34, 0, h, 4, 0x1f4442);
      return;
    }
    tube(x, y, z, 0.056 * h, 0.019 * h, h, 4, 0x342733);
    for (let i = 0; i < 3; i++)
      tube(
        x,
        y + h * (0.27 + i * 0.24),
        z,
        h * (0.4 - i * 0.067),
        0.01,
        h * 0.52,
        6,
        i === 2 ? 0x386450 : 0x16403b,
      );
  }
  let previous,
    rows = [0.04, 0.29, 0.53, 0.72, 0.88, 0.955, 1],
    rad = [1, 0.83, 0.7, 0.69, 0.55, 0.48, 0.38];
  const n = far ? 13 : 34,
    rough = Array.from({ length: n }, () => 0.61 + rand() * 0.68);
  for (let layer = 0; layer < rows.length; layer++) {
    const row = rough.map((r, i) => {
      const a = (i * 2 * PI) / n,
        R = radius * rad[layer] * (r + rand() * 0.15);
      const y =
        height * (rows[layer] - (layer === 6 ? 0 : rand() * 0.115)) + base;
      return [R * sin(a), y, R * cos(a)];
    });
    for (let i = 0; i < n; i++) {
      const j = (i + 1) % n,
        A = row[i],
        B = row[j];
      if (previous)
        quad(
          previous[i],
          previous[j],
          B,
          A,
          layer > 4 ? 0x2b5540 : 0x1f3343,
          0.54 + 0.68 * rand(),
        );
      else if (floating) tri(A, B, [1, -radius * 1.2, 0], 0x354455);
      if (layer === 6) tri(A, B, [0, height + base, 0], 0x427455);
      detail = true;
      if (layer >= 3 && rand() < (far ? 0.21 : 0.52))
        tree(...A, 0.53 + rand() * 2.1);
      if (!far && layer > 0 && i % 4 === 2) {
        const P = previous[i],
          r = radius * (0.04 + rand() * 0.124);
        tube(
          P[0],
          P[1] - height * 0.21,
          P[2],
          r,
          r * 0.84,
          height * 0.26,
          5,
          layer === 1 ? 0x2b4850 : 0x314236,
        );
        tube(
          P[0],
          P[1] + height * 0.05,
          P[2],
          r * 0.84,
          0.03,
          r * 0.43,
          5,
          0x537344,
        );
      }
      detail = false;
    }
    previous = row;
  }
  if (rand() < 0.65 || floating) {
    let y = height + base;
    tube(0, y, 0, 3.2, 3.2, 0.4, 8, 0x6b5440);
    for (let i = 0; i < 4; i++) {
      const s = 1 - i * 0.138;
      tube(0, y + 0.36, 0, 2 * s, 2 * s, 1.35 * s, 4, 0x8c3627);
      tube(0, y + 0.6, 0, 2.02 * s, 2.02 * s, 0.61 * s, 4, 0xffb353);
      for (let x of [-1, 1])
        for (let z of [-1, 1])
          tube(
            1.41 * x * s,
            y + 0.3,
            1.41 * z * s,
            0.16,
            0.12,
            1.4 * s,
            5,
            0x512b25,
          );
      tube(
        0,
        y + 1.8 * s,
        0,
        3.83 * s,
        0.65 * s,
        1.31 * s,
        4,
        0x122c37,
        0.61 * s,
      );
      tube(
        0,
        y + 1.74 * s,
        0,
        3.84 * s,
        3.83 * s,
        0.085 * s,
        4,
        0xe4a44e,
        0.61 * s,
      );
      y += 2.4 * s;
    }
    tube(0, y, 0, 0.25, 0.004, 2, 7, 0xd79137);
  }
  const geo = new T.BufferGeometry();
  geo.setAttribute("position", new T.Float32BufferAttribute(pos, 3));
  geo.setAttribute("color", new T.Float32BufferAttribute(colors, 3));
  geo.computeVertexNormals();
  geo.userData.radius = radius;
  geo.userData.skyline = skyline;
  return geo;
}
export function landscape(scene) {
  const time = { value: 0 },
    moveSky = sky(scene, time);
  scene.fog = new T.FogExp2(0xadcbd3, 0.0066);
  const mat = new T.MeshLambertMaterial({
    vertexColors: true,
    side: T.DoubleSide,
  });
  // Fade only cliff fragments between the lens and rider, preserving depth elsewhere.
  const viewRider = new T.Vector3(),
    inverse = new T.Quaternion();
  function setView(camera) {
    viewRider
      .set(0, 1, 0)
      .sub(camera.position)
      .applyQuaternion(inverse.copy(camera.quaternion).invert());
  }
  mat.onBeforeCompile = (shader) => {
    shader.uniforms.viewRider = { value: viewRider };
    shader.fragmentShader =
      "uniform vec3 viewRider;\n" +
      shader.fragmentShader.replace(
        "#include <clipping_planes_fragment>",
        `
      #include <clipping_planes_fragment>
      float part = vViewPosition.z / -viewRider.z;
      if (part < 1.0) {
        float radial = length(vViewPosition.xy + viewRider.xy * part);
        float cut = 1.-smoothstep(0.68,1.,part);
        float alpha = smoothstep(2.0+9.*cut, 4.0+15.*cut, radial);
        float hashPixel=fract(52.982*fract(dot(gl_FragCoord.xy,vec2(.06711,.00584))));
        if (alpha <= hashPixel) discard;
      }
    `,
      );
  };
  const models = Array.from({ length: 15 }, (_, i) =>
    island(501 + i * 239, i < 4),
  );
  // Reuse the same vertices and tower outlines beyond the mist, skipping trees and ledges.
  const distant = models.map((geo) => {
    const g = new T.BufferGeometry();
    for (const key of ["position", "normal", "color"])
      g.setAttribute(key, geo.attributes[key]);
    g.setIndex(geo.userData.skyline);
    g.userData.radius = geo.userData.radius;
    return g;
  });
  const lod = models.map((geo) => {
    const pos = geo.attributes.position.array,
      colors = geo.attributes.color.array,
      idx = [];
    // Preserve the silhouette of distant cliffs, dropping only tiny facets.
    for (let i = 0; i < pos.length; i += 9) {
      const extent = Math.max(
        Math.abs(pos[i] - pos[i + 3]),
        Math.abs(pos[i + 1] - pos[i + 4]),
        Math.abs(pos[i + 2] - pos[i + 5]),
        Math.abs(pos[i + 7] - pos[i + 1]),
      );
      if (extent > 0.49) idx.push(i / 3, i / 3 + 1, i / 3 + 2);
    }
    const g = new T.BufferGeometry();
    g.setAttribute("position", geo.attributes.position);
    g.setAttribute("normal", geo.attributes.normal);
    g.setAttribute("color", geo.attributes.color);
    g.setIndex(idx);
    g.userData.radius = geo.userData.radius;
    return g;
  });
  const tiles = Array.from({ length: 225 }, () => {
    const tile = new T.Mesh(models[0], mat);
    tile.receiveShadow = true;
    scene.add(tile);
    return tile;
  });
  // Soft mist banks skim the lake and break up the base of the cliffs.
  const mistCanvas = document.createElement("canvas");
  mistCanvas.width = 256;
  mistCanvas.height = 64;
  const c = mistCanvas.getContext("2d"),
    random = rng(171);
  for (let i = 0; i < 170; i++) {
    const x = 30 + random() * 196,
      y = 26 + random() * 12,
      r = 5 + random() * 19;
    const grad = c.createRadialGradient(x, y, 0, x, y, r);
    grad.addColorStop(0, "#f2fff92b");
    grad.addColorStop(1, "#b1d7ee00");
    c.fillStyle = grad;
    c.fillRect(x - r, y - r, r * 2, r * 2);
  }
  const tex = new T.CanvasTexture(mistCanvas);
  tex.colorSpace = T.SRGBColorSpace;
  const haze = new T.InstancedMesh(
    new T.PlaneGeometry(1, 1),
    new T.MeshBasicMaterial({
      map: tex,
      transparent: true,
      opacity: 0.54,
      depthWrite: false,
      side: T.DoubleSide,
    }),
    48,
  );
  haze.frustumCulled = false;
  scene.add(haze);
  const patch = new T.Object3D();
  const unit = 39;
  let prev = "";
  function update(cam, t) {
    moveSky(cam);
    time.value = t;
    const X = Math.floor(cam.position.x / unit),
      Z = Math.floor(cam.position.z / unit);
    if (prev === X + "," + Z) return;
    for (let k = 0; k < 48; k++) {
      const rand = rng(123739 * k);
      patch.position.set(
        (Math.floor((X + 4 - (k % 8)) / 8) * 8 + (k % 8) + rand()) * unit,
        1 + rand() * 7,
        (Math.floor((Z + 3 - Math.floor(k / 8)) / 6) * 6 +
          Math.floor(k / 8) +
          rand()) *
          unit,
      );
      patch.scale.set(39 + rand() * 45, 4 + rand() * 8, 1);
      patch.rotation.y = rand() * PI;
      patch.updateMatrix();
      haze.setMatrixAt(k, patch.matrix);
    }
    haze.instanceMatrix.needsUpdate = true;
    prev = X + "," + Z;
    let index = 0;
    for (let j = -7; j <= 7; j++)
      for (let i = -7; i <= 7; i++) {
        const x = i + X,
          z = j + Z,
          rand = rng(Math.imul(83879, x) ^ Math.imul(33554393, z) ^ 725);
        const tile = tiles[index++],
          float = rand() < 0.16;
        const a = (x + 0.25 + rand() * 0.5) * unit,
          b = (z + 0.25 + rand() * 0.5) * unit;
        tile.visible =
          i * i + j * j < 62 &&
          !(Math.abs(a) < 23 && b < 27 && b > -150) &&
          rand() > 0.14;
        tile.position.set(a, float ? 25 + rand() * 39 : 0, b);
        tile.rotation.y = rand() * 6;
        tile.scale.setScalar(0.58 + rand() * 0.63);
        const ring = i * i + j * j;
        tile.geometry = (ring < 8 ? models : ring < 25 ? lod : distant)[
          (float ? 0 : 4) + Math.floor(rand() * (float ? 4 : 11))
        ];
      }
  }
  // Keep the rider above the summit when crossing a peak.
  function clearance(x, z, height) {
    let minY = 1.2;
    for (const tile of tiles)
      if (tile.visible) {
        const d = Math.hypot(x - tile.position.x, z - tile.position.z),
          s = tile.scale.x;
        const radius = tile.geometry.userData.radius * s;
        const outer = 1.55 * radius + 5;
        if (d > outer) continue;
        const geo = tile.geometry;
        if (!geo.boundingBox) geo.computeBoundingBox();
        const top = tile.position.y + geo.boundingBox.max.y * s + 2;
        if (tile.position.y && height < tile.position.y - 16 * s) continue;
        minY = Math.max(
          minY,
          top * T.MathUtils.smoothstep(outer - d, 0, outer - radius * 0.84),
        );
      }
    return minY;
  }
  return { update, clearance, setView };
}
