import {
  AdditiveBlending,
  BoxGeometry,
  CanvasTexture,
  Color,
  CylinderGeometry,
  DirectionalLight,
  ExtrudeGeometry,
  Group,
  InstancedMesh,
  Matrix4,
  Mesh,
  MeshBasicMaterial,
  MeshPhysicalMaterial,
  MeshStandardMaterial,
  NeutralToneMapping,
  PCFShadowMap,
  PMREMGenerator,
  Path,
  PerspectiveCamera,
  PlaneGeometry,
  SRGBColorSpace,
  Scene,
  Shape,
  Vector3,
  WebGLRenderer,
} from "three";
import { RoomEnvironment } from "three/examples/jsm/environments/RoomEnvironment.js";
import { RoundedBoxGeometry } from "three/examples/jsm/geometries/RoundedBoxGeometry.js";

/**
 * A MyPower battery built from its real outside size (1 unit = 100 mm).
 * The outside follows the product photo. The inside is a simplified drawing: the real layout may differ.
 */
const DEPTH = 4.35;
const HEIGHT = 2.55;
const FOV = 26;
const START = { yaw: -0.45, pitch: 0.36, open: 0, xray: 0, charge: 0, dims: 0, focus: 0, fitW: 0.8, fitH: 0.8, x: 0, y: 0 };
const FONT = "'Anek Latin Variable','Anek Bangla Variable',sans-serif";

const roundedRect = (w, d, r) => {
  const s = new Shape();
  const x = -w / 2;
  const y = -d / 2;
  s.moveTo(x + r, y);
  s.lineTo(x + w - r, y).quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + d - r).quadraticCurveTo(x + w, y + d, x + w - r, y + d);
  s.lineTo(x + r, y + d).quadraticCurveTo(x, y + d, x, y + d - r);
  s.lineTo(x, y + r).quadraticCurveTo(x, y, x + r, y);
  return s;
};
/** A flat shape pulled upwards from y = 0 to y = h. */
const pull = (shape, h, bevel) =>
  new ExtrudeGeometry(shape, { depth: h - bevel * 2, bevelEnabled: true, bevelSize: bevel, bevelThickness: bevel, bevelOffset: -bevel, bevelSegments: 3, curveSegments: 8 })
    .translate(0, 0, bevel)
    .rotateX(-Math.PI / 2);

const paint = (w, h, draw) => {
  const c = Object.assign(document.createElement("canvas"), { width: w, height: h });
  const ctx = c.getContext("2d");
  draw(ctx, w, h);
  const map = new CanvasTexture(c);
  map.colorSpace = SRGBColorSpace;
  map.anisotropy = 8;
  map.redraw = () => {
    ctx.clearRect(0, 0, w, h);
    draw(ctx, w, h);
    map.needsUpdate = true;
  };
  return map;
};

const bolt = (ctx, x, y, s, fill) => {
  ctx.save();
  ctx.translate(x, y);
  ctx.scale(s, s);
  ctx.fillStyle = fill;
  ctx.beginPath();
  for (const [a, b] of [[58, 0], [8, 62], [40, 62], [26, 118], [84, 46], [50, 46]]) ctx.lineTo(a, b);
  ctx.closePath();
  ctx.fill();
  ctx.restore();
};
const mark = (ctx, x, y, s) => {
  const g = ctx.createLinearGradient(x, y, x + 96 * s, y + 130 * s);
  g.addColorStop(0, "#36c3cf");
  g.addColorStop(1, "#12808f");
  ctx.fillStyle = "#1d3155";
  ctx.beginPath();
  ctx.roundRect(x + 18 * s, y + 20 * s, 82 * s, 120 * s, 12 * s);
  ctx.fill();
  ctx.fillStyle = g;
  ctx.beginPath();
  ctx.roundRect(x, y + 8 * s, 74 * s, 112 * s, 12 * s);
  ctx.fill();
  ctx.fillRect(x + 22 * s, y, 32 * s, 12 * s);
  bolt(ctx, x + 14 * s, y + 8 * s, s, "#0e1825");
  bolt(ctx, x + 17 * s, y + 13 * s, 0.9 * s, "#eefbfc");
};
const word = (ctx, x, y, size) => {
  ctx.font = `650 ${size}px ${FONT}`;
  ctx.textBaseline = "alphabetic";
  ctx.fillStyle = "#ffffff";
  ctx.fillText("My", x, y);
  const w = ctx.measureText("My").width;
  ctx.fillStyle = "#35b7c6";
  ctx.fillText("Power", x + w, y);
};

const frontLabel = (pack) =>
  paint(2048, 660, (ctx, w, h) => {
    ctx.fillStyle = "#101a27";
    ctx.beginPath();
    ctx.roundRect(4, 4, w - 8, h - 8, 44);
    ctx.fill();
    ctx.strokeStyle = "#2a9fb2";
    ctx.lineWidth = 8;
    ctx.beginPath();
    ctx.roundRect(26, 26, w - 52, h - 52, 32);
    ctx.stroke();
    mark(ctx, 130, 178, 2.2);
    word(ctx, 420, 386, 186);
    ctx.fillStyle = "#e8eef5";
    ctx.font = `600 72px ${FONT}`;
    ctx.fillText("LiFePO₄ LITHIUM", 1320, 142);
    ctx.fillText("BATTERY", 1320, 214);
    ctx.fillStyle = "#5c7186";
    ctx.fillRect(1320, 244, 600, 4);
    ctx.font = `750 138px ${FONT}`;
    ctx.fillStyle = "#ffffff";
    const v = `${pack.volts}V `;
    ctx.fillText(v, 1320, 384);
    const vw = ctx.measureText(v).width;
    ctx.fillStyle = "#45a5e6";
    ctx.fillText(`${pack.ah}Ah`, 1320 + vw, 384);
    ctx.font = `600 84px ${FONT}`;
    ctx.fillStyle = "#f2a93b";
    ctx.fillText("গ্যারান্টি: ৩০ মাস", 1320, 492);
    ctx.fillStyle = "#74d79a";
    ctx.fillText("ওয়ারেন্টি: ২০ মাস", 1320, 590);
  });
const lidPlate = () =>
  paint(1024, 340, (ctx, w, h) => {
    ctx.fillStyle = "#101a27";
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = "#2a9fb2";
    ctx.lineWidth = 6;
    ctx.strokeRect(16, 16, w - 32, h - 32);
    mark(ctx, 80, 66, 1.45);
    word(ctx, 290, 226, 160);
  });
const softSpot = (inner, w, h, blur) =>
  paint(512, 512, (ctx) => {
    ctx.filter = `blur(${blur}px)`;
    ctx.fillStyle = inner;
    ctx.beginPath();
    ctx.roundRect(256 - w / 2, 256 - h / 2, w, h, 30);
    ctx.fill();
    ctx.filter = "none";
  });

const lerp = (a, b, k) => a + (b - a) * k;
const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));

/**
 * createBattery(canvas, { pack }) draws the battery and returns { set, resize, dispose }.
 * `set({ open, xray, charge, dims, focus, yaw, pitch, fitW, fitH, x, y })` gives new targets and the drawing glides to them.
 * `onFrame(points)` receives the screen position of each part, so HTML labels can follow it.
 */
export function createBattery(canvas, { pack, onFrame, smooth = 9, start = {} }) {
  const L = pack.len / 100;
  const renderer = new WebGLRenderer({ canvas, antialias: true, alpha: true, powerPreference: "high-performance" });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
  renderer.toneMapping = NeutralToneMapping;
  renderer.toneMappingExposure = 1.05;
  renderer.shadowMap.enabled = true;
  renderer.shadowMap.type = PCFShadowMap;

  const scene = new Scene();
  const pmrem = new PMREMGenerator(renderer);
  const room = new RoomEnvironment();
  const env = pmrem.fromScene(room, 0.03);
  scene.environment = env.texture;
  scene.environmentIntensity = 0.55;
  const camera = new PerspectiveCamera(FOV, 1, 1, 200);

  const key = new DirectionalLight("#fff3dc", 2.6);
  key.position.set(-6, 11, 9);
  key.castShadow = true;
  key.shadow.mapSize.set(1024, 1024);
  key.shadow.radius = 5;
  key.shadow.bias = -0.0006;
  key.shadow.normalBias = 0.03;
  Object.assign(key.shadow.camera, { left: -8, right: 8, top: 8, bottom: -6, near: 1, far: 34 });
  scene.add(key);

  const textures = [];
  const keep = (t) => (textures.push(t), t);
  const std = (color, roughness, metalness = 0, more = {}) => new MeshStandardMaterial({ color, roughness, metalness, ...more });
  const steel = std("#d5dade", 0.24, 1);
  const rubber = std("#15181a", 0.72);
  const copper = std("#d08244", 0.3, 1);

  const all = new Group();
  scene.add(all);
  const add = (parent, geometry, material, x = 0, y = 0, z = 0, cast = true) => {
    const m = new Mesh(geometry, material);
    m.position.set(x, y, z);
    m.castShadow = cast;
    m.receiveShadow = true;
    parent.add(m);
    return m;
  };

  // Case ------------------------------------------------------------------------
  const wall = roundedRect(L, DEPTH, 0.16);
  const hole = new Path(roundedRect(L - 0.22, DEPTH - 0.22, 0.1).getPoints(6).reverse());
  wall.holes.push(hole);
  const shell = new MeshPhysicalMaterial({ color: "#1b1f22", roughness: 0.42, clearcoat: 0.35, clearcoatRoughness: 0.4 });
  const caseH = HEIGHT - 0.3;
  const body = new Group();
  all.add(body);
  const walls = add(body, pull(wall, caseH, 0.025), shell);
  add(body, new BoxGeometry(L - 0.2, 0.08, DEPTH - 0.2), rubber, 0, 0.06, 0);
  const labelW = Math.min(L * 0.62, 5.9);
  const label = add(
    body,
    new PlaneGeometry(labelW, labelW * (660 / 2048)),
    new MeshStandardMaterial({ map: keep(frontLabel(pack)), roughness: 0.4, transparent: true, polygonOffset: true, polygonOffsetFactor: -2 }),
    0,
    caseH * 0.5,
    DEPTH / 2 + 0.006,
    false,
  );

  // Cells: two rows, wired in series --------------------------------------------
  const cells = new Group();
  all.add(cells);
  const n = pack.cells;
  const perRow = n / 2;
  const pitchX = (L - 0.42) / perRow;
  const cw = pitchX - 0.07;
  const cd = (DEPTH - 0.52) / 2 - 0.06;
  const ch = 1.72;
  const at = (i) => {
    const row = i < perRow ? 0 : 1;
    const col = row ? n - 1 - i : i; // the chain turns round at the end of the first row
    return [-(L - 0.42) / 2 + pitchX * (col + 0.5), row ? -(cd / 2 + 0.04) : cd / 2 + 0.04];
  };
  const instanced = (geometry, material, count, place) => {
    const mesh = new InstancedMesh(geometry, material, count);
    const m = new Matrix4();
    for (let i = 0; i < count; i++) mesh.setMatrixAt(i, place(i, m));
    mesh.castShadow = true;
    mesh.receiveShadow = true;
    mesh.frustumCulled = false;
    cells.add(mesh);
    return mesh;
  };
  instanced(new RoundedBoxGeometry(cw, ch, cd, 3, 0.05), std("#c3ccc8", 0.36, 0.3), n, (i, m) => {
    const [x, z] = at(i);
    return m.makeTranslation(x, 0.12 + ch / 2, z);
  });
  instanced(new RoundedBoxGeometry(cw * 0.9, 0.05, cd * 0.94, 2, 0.02), std("#23302c", 0.6), n, (i, m) => {
    const [x, z] = at(i);
    return m.makeTranslation(x, 0.12 + ch + 0.01, z);
  });
  const post = cd * 0.3;
  instanced(new CylinderGeometry(cw * 0.17, cw * 0.17, 0.14, 20), steel, n * 2, (i, m) => {
    const [x, z] = at(i >> 1);
    return m.makeTranslation(x, 0.12 + ch + 0.08, z + (i % 2 ? post : -post));
  });
  // Neighbours face opposite ways, so each bar joins + of one cell to − of the next.
  instanced(new RoundedBoxGeometry(pitchX + cw * 0.36, 0.045, cw * 0.4, 2, 0.02), copper, n - 1, (i, m) => {
    const [x1, z1] = at(i);
    const [x2, z2] = at(i + 1);
    const side = i % 2 ? post : -post;
    if (x1 === x2) return m.makeRotationY(Math.PI / 2).scale(new Vector3((cd * 0.72) / (pitchX + cw * 0.36), 1, 1)).setPosition(x1, 0.12 + ch + 0.17, 0);
    return m.makeTranslation((x1 + x2) / 2, 0.12 + ch + 0.17, z1 + side * (z1 === z2 ? 1 : 0));
  });
  const light = std("#26c46d", 0.35, 0, { emissive: new Color("#22d06e"), emissiveIntensity: 0.55 });
  const fill = instanced(new BoxGeometry(cw + 0.025, 1, cd + 0.025), light, n, (i, m) => m.makeScale(0, 0, 0));
  fill.castShadow = false;
  const fillTo = (charge) => {
    const m = new Matrix4();
    for (let i = 0; i < n; i++) {
      const k = clamp(charge * perRow - (i < perRow ? i : n - 1 - i)); // both rows fill together, from the left
      const [x, z] = at(i);
      if (k <= 0.001) m.makeScale(0, 0, 0);
      else m.makeScale(1, (ch - 0.1) * k, 1).setPosition(x, 0.17 + ((ch - 0.1) * k) / 2, z);
      fill.setMatrixAt(i, m);
    }
    fill.instanceMatrix.needsUpdate = true;
  };

  // Battery management system ---------------------------------------------------
  const bms = new Group();
  all.add(bms);
  const bw = L * 0.46;
  const board = add(bms, new RoundedBoxGeometry(bw, 0.07, 1.9, 2, 0.03), std("#0f6b47", 0.45, 0.1), 0, 0, 0);
  const chip = std("#16191b", 0.5);
  for (let i = 0; i < 6; i++) add(bms, new BoxGeometry(0.3, 0.1, 0.3), chip, -bw / 2 + 0.45 + i * ((bw - 0.9) / 5), 0.08, 0.55);
  add(bms, new BoxGeometry(0.72, 0.12, 0.72), chip, -bw * 0.28, 0.09, -0.2);
  add(bms, new BoxGeometry(0.42, 0.09, 0.42), chip, -bw * 0.05, 0.08, -0.1);
  const fins = std("#b9c1c6", 0.32, 1);
  add(bms, new BoxGeometry(bw * 0.34, 0.08, 1.05), fins, bw * 0.27, 0.08, -0.3);
  for (let i = 0; i < 9; i++) add(bms, new BoxGeometry(bw * 0.34, 0.26, 0.045), fins, bw * 0.27, 0.23, -0.78 + i * 0.12);
  for (let i = 0; i < 12; i++) add(bms, new BoxGeometry(0.09, 0.05, 0.14), i % 3 ? steel : copper, -bw / 2 + 0.3 + i * 0.16, 0.06, 0.85);
  add(bms, new BoxGeometry(bw * 0.4, 0.16, 0.2), std("#f3f1ea", 0.5), -bw * 0.22, 0.11, -0.82);

  // Lid -------------------------------------------------------------------------
  const lid = new Group();
  all.add(lid);
  const blue = new MeshPhysicalMaterial({ color: "#0784d8", roughness: 0.34, clearcoat: 0.7, clearcoatRoughness: 0.18 });
  add(lid, pull(roundedRect(L + 0.14, DEPTH + 0.14, 0.12), 0.34, 0.035), blue);
  const screw = new CylinderGeometry(0.07, 0.07, 0.04, 18).rotateX(Math.PI / 2);
  for (const z of [1, -1])
    for (let i = 0; i < 6; i++) add(lid, screw, steel, -L / 2 + 0.35 + i * ((L - 0.7) / 5), 0.16, z * (DEPTH / 2 + 0.08), false);
  const top = 0.34;
  for (const s of [-1, 1]) {
    // The handle lies flat: a plate, two rods and a rubber grip on the inner side.
    const h = new Group();
    h.position.set(s * L * 0.235, top, 0);
    lid.add(h);
    add(h, new RoundedBoxGeometry(0.52, 0.05, 1.9, 2, 0.02), steel, 0, 0.025, 0);
    add(h, new RoundedBoxGeometry(0.2, 0.1, 1.5, 2, 0.03), steel, 0, 0.09, 0);
    const rod = new CylinderGeometry(0.05, 0.05, 0.78, 14).rotateZ(Math.PI / 2);
    for (const z of [-0.78, 0.78]) add(h, rod, steel, -s * 0.38, 0.17, z);
    add(h, new CylinderGeometry(0.05, 0.05, 1.6, 14).rotateX(Math.PI / 2), steel, -s * 0.76, 0.17, 0);
    add(h, new CylinderGeometry(0.135, 0.135, 1.24, 24).rotateX(Math.PI / 2), rubber, -s * 0.76, 0.17, 0);
  }
  const plate = add(
    lid,
    new PlaneGeometry(3.1, 1.03).rotateX(-Math.PI / 2).rotateY(Math.PI / 2),
    new MeshStandardMaterial({ map: keep(lidPlate()), roughness: 0.4 }),
    -L / 2 + 0.72,
    top + 0.012,
    0,
    false,
  );
  const pole = new CylinderGeometry(0.17, 0.2, 0.3, 28);
  const cap = new CylinderGeometry(0.21, 0.21, 0.16, 28);
  const poles = [
    ["#d8261c", -1.35],
    ["#f1f1ee", -0.82],
    ["#17191b", 0.3],
  ];
  for (const [color, z] of poles) {
    add(lid, pole, rubber, L / 2 - 0.62, top + 0.12, z);
    add(lid, cap, std(color, 0.4), L / 2 - 0.62, top + 0.3, z);
  }
  add(lid, new RoundedBoxGeometry(0.62, 0.22, 0.56, 3, 0.06), rubber, L / 2 - 0.62, top + 0.1, 1.15);
  add(lid, new CylinderGeometry(0.15, 0.15, 0.12, 24), steel, L / 2 - 0.62, top + 0.25, 1.15);

  // Ground: a soft shadow, and green light while charging --------------------------
  const ground = (map, w, d, more) => {
    const m = new Mesh(new PlaneGeometry(w, d).rotateX(-Math.PI / 2), new MeshBasicMaterial({ map: keep(map), transparent: true, depthWrite: false, toneMapped: false, ...more }));
    m.position.y = -0.02;
    all.add(m);
    return m;
  };
  const shade = ground(softSpot("rgba(16,26,22,0.85)", 300, 270, 26), L * 1.62, DEPTH * 1.8, {});
  const glow = ground(softSpot("#2ee57f", 260, 230, 46), L * 2, DEPTH * 2.5, { blending: AdditiveBlending, opacity: 0 });

  // Size lines ------------------------------------------------------------------
  const dims = new Group();
  all.add(dims);
  const ink = new MeshBasicMaterial({ color: "#14211d", transparent: true, opacity: 0, toneMapped: false });
  const T = 0.03;
  const stroke = (w, h, d, x, y, z) => add(dims, new BoxGeometry(w, h, d), ink, x, y, z, false);
  const zf = DEPTH / 2 + 0.75;
  const xr = L / 2 + 0.75;
  stroke(L, T, T, 0, 0, zf);
  for (const s of [-1, 1]) stroke(T, T, 0.4, (s * L) / 2, 0, zf);
  stroke(T, T, DEPTH, xr, 0, 0);
  for (const s of [-1, 1]) stroke(0.4, T, T, xr, 0, (s * DEPTH) / 2);
  stroke(T, HEIGHT, T, -L / 2 - 0.55, HEIGHT / 2, DEPTH / 2);
  for (const y of [0, HEIGHT]) stroke(0.36, T, T, -L / 2 - 0.55, y, DEPTH / 2);

  // State -----------------------------------------------------------------------
  const target = { ...START, ...start };
  const now = { ...target };
  const size = { w: 1, h: 1 };
  let frame = 0;
  let last = 0;
  let gone = false;
  let charged = -1;
  const v = new Vector3();
  const anchors = {
    lid: () => [lid, L / 2, 0.2, DEPTH / 2],
    bms: () => [bms, bw / 2, 0, 0.9],
    cells: () => [cells, L / 2 - 0.25, 1, DEPTH / 2 - 0.3],
    case: () => [body, L / 2, 0.7, DEPTH / 2],
    len: () => [dims, 0, 0, zf],
    dep: () => [dims, xr, 0, 0],
    hei: () => [dims, -L / 2 - 0.55, HEIGHT / 2, DEPTH / 2],
  };

  function draw() {
    const { open, xray, charge, focus } = now;
    // The parts leave one after the other: lid first, cells last.
    const step = (a, b) => {
      const k = clamp((open - a) / (b - a));
      return k * k * (3 - 2 * k);
    };
    lid.position.y = caseH - 0.04 + step(0, 0.75) * 5 + focus * 15;
    lid.rotation.z = step(0, 0.75) * 0.035;
    bms.position.y = 0.12 + ch + 0.1 + step(0.12, 0.88) * 3.45;
    cells.position.y = step(0.25, 1) * 2.35;
    const hidden = open < 0.02 && xray < 0.02;
    cells.visible = !hidden;
    bms.visible = open > 0.02;
    const clear = xray > 0.01;
    if (shell.transparent !== clear) {
      shell.transparent = clear;
      shell.needsUpdate = true; // the shader has to change between solid and clear
    }
    shell.depthWrite = !clear;
    shell.opacity = 1 - xray * 0.84;
    walls.castShadow = xray < 0.5;
    label.material.opacity = 1 - xray;
    light.emissiveIntensity = 0.45 + xray * 0.75;
    glow.material.opacity = xray * charge * 0.55;
    shade.material.opacity = 0.62 * (1 - step(0.2, 1) * 0.35);
    ink.opacity = now.dims;
    dims.visible = now.dims > 0.01;
    if (Math.abs(charged - charge) > 0.0005) fillTo((charged = charge));

    // Fit the battery into the share of the canvas it is given.
    const aspect = size.w / size.h;
    const tan = Math.tan((FOV * Math.PI) / 360);
    const wide = (L * Math.cos(now.yaw) + DEPTH * Math.abs(Math.sin(now.yaw))) * (1 + now.dims * 0.14);
    const tall = HEIGHT * Math.cos(now.pitch) + DEPTH * Math.sin(now.pitch) + 0.5 + open * 4.9;
    let dist = Math.max(tall / (2 * tan * now.fitH), wide / (2 * tan * aspect * now.fitW)) + DEPTH * 0.45;
    dist = lerp(dist, dist * 0.7, focus);
    const cy = lerp(HEIGHT * 0.5 + open * 2.5, bms.position.y - 0.2, focus);
    all.rotation.y = now.yaw;
    camera.position.set(0, cy + Math.sin(now.pitch) * dist, Math.cos(now.pitch) * dist);
    camera.lookAt(0, cy, 0);
    camera.aspect = aspect;
    camera.setViewOffset(size.w, size.h, -now.x * size.w, -now.y * size.h, size.w, size.h);
    renderer.render(scene, camera);

    if (onFrame) {
      const points = {};
      for (const [name, get] of Object.entries(anchors)) {
        const [parent, x, y, z] = get();
        v.set(x, y, z);
        parent.localToWorld(v).project(camera);
        points[name] = [((v.x + 1) / 2) * size.w, ((1 - v.y) / 2) * size.h];
      }
      onFrame(points, now);
    }
  }

  function tick(t) {
    frame = 0;
    const dt = Math.min(0.05, (t - last) / 1000 || 0.016);
    last = t;
    const k = smooth ? 1 - Math.exp(-dt * smooth) : 1;
    let moving = false;
    for (const name in target) {
      const d = target[name] - now[name];
      if (Math.abs(d) < 0.0004) now[name] = target[name];
      else {
        now[name] += d * k;
        moving = true;
      }
    }
    draw();
    if (moving) ask();
    else last = 0;
  }
  const ask = () => {
    if (!frame && !gone) frame = requestAnimationFrame(tick);
  };
  const resize = () => {
    const w = canvas.clientWidth;
    const h = canvas.clientHeight;
    if (!w || !h) return;
    size.w = w;
    size.h = h;
    renderer.setSize(w, h, false);
    draw(); // in the same frame, so a resize never shows an empty canvas
  };
  // The label is drawn again once its typeface has arrived.
  Promise.all([document.fonts.load(`650 40px 'Anek Latin Variable'`, "MyPower"), document.fonts.load(`600 40px 'Anek Bangla Variable'`, "মাস")])
    .then(() => {
      if (gone) return;
      label.material.map.redraw();
      plate.material.map.redraw();
      ask();
    })
    .catch(() => {});
  resize();

  return {
    set(next, instant = false) {
      Object.assign(target, next);
      if (instant) Object.assign(now, next);
      ask();
    },
    get: () => target,
    resize,
    dispose() {
      gone = true;
      cancelAnimationFrame(frame);
      scene.traverse((o) => {
        o.geometry?.dispose();
        o.material?.dispose();
        if (o.isInstancedMesh) o.dispose();
      });
      board.material.dispose();
      room.dispose?.();
      textures.forEach((x) => x.dispose());
      env.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
  };
}
