import * as T from 'three';
import { RoundedBoxGeometry } from 'three/addons/geometries/RoundedBoxGeometry.js';
import { GLTFExporter } from 'three/addons/exporters/GLTFExporter.js';
import { writeFile } from 'node:fs/promises';
globalThis.FileReader = class {
  async readAsArrayBuffer(blob) {
    this.result = await blob.arrayBuffer();
    this.onloadend();
  }
};
const ink = '#212225',
  dark = '#101114',
  silver = '#cfced0',
  cream = '#eae6de',
  orange = '#ff5919';
function mesh(parent, geometry, color, x, y, z, metal = 0, rough = 0.42) {
  const item = new T.Mesh(
    geometry,
    new T.MeshStandardMaterial({ color, metalness: metal, roughness: rough }),
  );
  parent.add(item);
  item.position.set(x, y, z);
  return item;
}
const geometries = new Map();
function box(parent, color, x, y, z, w, h, d, r = 0.05, metal = 0) {
  const key = [w, h, d, r].join('/');
  if (!geometries.has(key))
    geometries.set(key, new RoundedBoxGeometry(w, h, d, Math.min(w, h, d) < 0.1 ? 1 : 3, r));
  return mesh(parent, geometries.get(key), color, x, y, z, metal);
}
function disc(parent, color, x, y, z, r, d, metal = 0) {
  const item = mesh(parent, new T.CylinderGeometry(r, r, d, 64), color, x, y, z, metal);
  item.rotation.x = Math.PI / 2;
  return item;
}
function ring(parent, color, x, y, z, r, t, metal = 0) {
  return mesh(parent, new T.TorusGeometry(r, t, 16, 72), color, x, y, z, metal);
}
function mark(parent, x, y, z, color, size = 1) {
  for (let i = -1; i <= 1; i++)
    box(parent, color, x + i * 0.098 * size, y, z, 0.065 * size, 0.26 * size, 0.018, 0.009).rotation.z =
      -0.32;
}
function headphones(g) {
  for (const [radius, tube, color, depth] of [
    [1.115, 0.088, '#cd3709', 0.25],
    [1.16, 0.083, orange, 0.28],
    [1.061, 0.084, '#ff743d', 0.21],
  ]) {
    const band = mesh(g, new T.TorusGeometry(radius, tube, 24, 100, Math.PI), color, 0, 0.12, 0);
    band.scale.set(1, 1.11, depth / tube);
  }
  for (const side of [-1, 1]) {
    const cup = new T.Group();
    g.add(cup);
    cup.position.set(side * 1.04, -0.62, 0);
    cup.rotation.set(0, side * 1.55, -side * 0.19, 'ZXY');
    const rod = mesh(
      g,
      new T.CylinderGeometry(0.046, 0.046, 0.5, 32),
      silver,
      side * 1.15,
      0.005,
      0,
      0.85,
      0.2,
    );
    rod.rotation.z = -side * 0.05;
    box(g, orange, side * 1.158, 0.126, 0, 0.166, 0.21, 0.52, 0.078);
    box(g, '#c54219', side * 1.158, 0.05, 0, 0.166, 0.014, 0.49, 0.006);
    box(cup, '#c7c5c3', 0, 0.565, 0.097, 0.197, 0.35, 0.19, 0.08, 0.7);
    box(cup, '#e84912', 0, 0, 0, 1.16, 1.47, 0.43, 0.21, 0.24);
    box(cup, '#983412', 0, 0, 0.109, 1.116, 1.397, 0.287, 0.142, 0.3);
    box(cup, orange, 0, 0, 0.159, 1.11, 1.39, 0.29, 0.144, 0.36);
    box(cup, '#b4320b', 0, 0, -0.206, 1.09, 1.385, 0.14, 0.069);
    box(cup, '#782509', 0, 0, -0.26, 0.88, 1.17, 0.11, 0.054);
    const cushion = ring(cup, '#ff773e', 0, 0, -0.351, 0.387, 0.157);
    cushion.scale.set(1, 1.29, 1.04);
    ring(cup, '#e55424', 0, 0, -0.485, 0.387, 0.006).scale.y = 1.29;
    mark(cup, 0, 0, 0.31, '#aa310d', 1.13);
    for (let i = -3; i <= 3; i++) disc(cup, '#762204', i * 0.037, -0.462, 0.306, 0.009, 0.008);
    box(cup, '#842407', 0, -0.732, 0, 0.16, 0.009, 0.055, 0.004);
    for (const i of [-1, 1]) box(cup, '#ff8448', 0.573, i * 0.086, 0, 0.034, 0.14, 0.077, 0.015, 0.35);
  }
  g.rotation.set(0.12, -0.66, -0.34);
}
function camera(g) {
  box(g, ink, 0, 0, 0, 2.34, 1.42, 0.83, 0.15);
  box(g, silver, 0, 0.55, 0, 2.38, 0.37, 0.856, 0.12, 0.65);
  box(g, silver, 0, -0.64, 0, 2.33, 0.14, 0.823, 0.05, 0.65);
  box(g, dark, -0.946, -0.08, 0.395, 0.46, 1.068, 0.31, 0.14);
  box(g, ink, 0.73, 0.555, 0.433, 0.51, 0.26, 0.04, 0.016);
  box(g, '#395461', 0.73, 0.555, 0.46, 0.34, 0.2, 0.015);
  for (const x of [-0.8, -0.32, 0.8])
    disc(g, x === -0.8 ? orange : ink, x, 0.78, 0, 0.174, 0.12).rotation.x = 0;
  for (const [z, r, c] of [
    [0.45, 0.65, silver],
    [0.55, 0.607, ink],
    [0.66, 0.59, dark],
    [0.77, 0.56, ink],
    [0.87, 0.519, dark],
    [0.93, 0.44, '#30363c'],
    [0.96, 0.315, '#122736'],
    [0.968, 0.208, '#080f15'],
  ])
    disc(g, c, 0.132, -0.06, z, r, 0.135, 0.45);
  for (let i = 0; i < 8; i++) ring(g, '#454649', 0.132, -0.06, 0.59 + i * 0.026, 0.594, 0.008);
  ring(g, '#64839a', 0.132, -0.06, 1.032, 0.302, 0.01);
  disc(g, '#466478', 0.04, 0.065, 1.04, 0.056, 0.006);
  mark(g, -0.78, 0.56, 0.434, dark, 0.66);
  g.rotation.set(0.22, -0.45, -0.09);
}
function speaker(g) {
  box(g, '#acbdaa', 0, 0, 0, 1.92, 2.25, 1.42, 0.32, 0.1);
  box(g, '#829582', 0, -0.025, 0.632, 1.78, 2.04, 0.19, 0.094);
  for (const [y, r] of [
    [-0.308, 0.664],
    [0.615, 0.223],
  ]) {
    disc(g, ink, 0, y, 0.733, r, 0.06);
    ring(g, '#363a38', 0, y, 0.77, r * 0.815, r * 0.115);
    disc(g, '#303330', 0, y, 0.77, r * 0.703, 0.077);
    disc(g, '#161815', 0, y, 0.819, r * 0.415, 0.06);
    ring(g, '#565853', 0, y, 0.838, r * 0.4, 0.015);
  }
  mark(g, -0.55, 0.65, 0.73, cream, 0.56);
  disc(g, orange, 0.56, 0.65, 0.74, 0.104, 0.065);
  for (const x of [-0.55, 0.55]) box(g, ink, x, -1.13, 0, 0.35, 0.088, 0.68);
  g.rotation.set(0.19, 0.51, 0.045);
}
function watch(g) {
  box(g, '#303237', 0, 0, -0.395, 1.08, 2.99, 0.5, 0.23);
  box(g, silver, 0, 0, 0, 1.74, 1.97, 0.58, 0.28, 0.86);
  box(g, '#060609', 0, 0, 0.133, 1.671, 1.902, 0.446, 0.218);
  for (let i = 0; i < 60; i++) {
    const a = (i * Math.PI) / 30;
    box(
      g,
      i % 5 ? '#8a8b90' : cream,
      0.641 * Math.sin(a),
      0.641 * Math.cos(a),
      0.36,
      i % 5 ? 0.01 : 0.029,
      i % 5 ? 0.05 : 0.115,
      0.008,
    ).rotation.z = -a;
  }
  for (const [a, l, c, w] of [
    [-0.95, 0.39, cream, 0.065],
    [1.13, 0.53, cream, 0.047],
    [2.88, 0.585, orange, 0.017],
  ]) {
    box(g, c, (Math.sin(a) * l) / 2, (Math.cos(a) * l) / 2, 0.38, w, l, 0.018).rotation.z = -a;
  }
  disc(g, orange, 0, 0, 0.397, 0.058, 0.02);
  disc(g, silver, 0.89, 0.3, 0, 0.159, 0.14, 0.68).rotation.z = Math.PI / 2;
  g.rotation.set(0.28, 0.53, -0.33);
}
function gamepad(g) {
  box(g, '#b9b4e6', 0, 0.16, 0, 2.59, 1.15, 0.72, 0.35);
  for (const s of [-1, 1]) {
    box(g, '#b9b4e6', s * 1.01, -0.134, 0, 0.726, 1.61, 0.692, 0.338).rotation.z = 0.3 * s;
    disc(g, ink, s * 0.445, -0.13, 0.415, 0.262, 0.15);
    disc(g, '#444151', s * 0.445, -0.13, 0.548, 0.184, 0.15);
    ring(g, ink, s * 0.445, -0.13, 0.62, 0.177, 0.02);
    box(g, ink, s * 0.926, 0.753, 0, 0.58, 0.121, 0.451);
  }
  for (const angle of [0, Math.PI / 2])
    box(g, ink, -0.927, 0.27, 0.395, 0.171, 0.55, 0.128).rotation.z = angle;
  for (let i = 0; i < 4; i++)
    disc(
      g,
      [orange, cream, ink, '#5a518b'][i],
      0.91 + Math.cos((i * Math.PI) / 2) * 0.215,
      0.275 + Math.sin((i * Math.PI) / 2) * 0.215,
      0.388,
      0.097,
      0.133,
    );
  mark(g, 0, 0.435, 0.36, ink, 0.7);
  g.rotation.set(0.32, -0.32, -0.19);
}
function phone(g) {
  box(g, '#c7c3b9', 0, 0, 0, 1.52, 2.87, 0.21, 0.105, 0.7);
  box(g, cream, 0, 0, 0.047, 1.485, 2.83, 0.143, 0.07);
  box(g, '#dfd9cf', -0.303, 0.856, 0.16, 0.79, 0.849, 0.162, 0.08);
  for (const [x, y] of [
    [-0.448, 1.05],
    [-0.448, 0.644],
    [-0.132, 0.847],
  ]) {
    disc(g, silver, x, y, 0.256, 0.185, 0.09, 0.8);
    disc(g, dark, x, y, 0.3, 0.165, 0.06);
    disc(g, '#253544', x, y, 0.329, 0.1, 0.02);
    disc(g, '#10151a', x, y, 0.34, 0.068, 0.01);
  }
  mark(g, 0, -0.15, 0.12, '#99938e');
  g.rotation.set(0.21, 0.53, -0.25);
}
function mouse(g) {
  const body = mesh(g, new T.SphereGeometry(1, 64, 48), '#d2d8e7', 0, 0, 0, 0.1);
  body.scale.set(0.94, 1.36, 0.666);
  box(g, ink, 0, 0.55, 0.596, 0.204, 0.53, 0.11, 0.054);
  box(g, orange, 0, 0.555, 0.68, 0.134, 0.38, 0.137, 0.067);
  mark(g, 0, -0.55, 0.612, ink, 0.94);
  g.rotation.set(0.48, 0.44, -0.44);
}
function consoleBox(g) {
  box(g, dark, 0, 0, 0, 1.356, 2.495, 1.447, 0.18);
  for (const s of [-1, 1]) box(g, cream, s * 0.667, 0, 0, 0.147, 2.66, 1.618, 0.068);
  box(g, '#668cff', -0.538, 0, 0.72, 0.023, 2.1, 0.01);
  box(g, '#595959', 0.371, -0.333, 0.726, 0.042, 1.35, 0.012);
  mark(g, 0, 0.82, 0.728, cream, 0.738);
  g.rotation.set(0.14, -0.54, 0);
}
for (const [name, build] of Object.entries({
  headphones,
  camera,
  speaker,
  watch,
  gamepad,
  phone,
  mouse,
  console: consoleBox,
})) {
  const root = new T.Group();
  build(root);
  const bytes = await new GLTFExporter().parseAsync(root, { binary: true });
  await writeFile('public/' + name + '.glb', Buffer.from(bytes));
}
