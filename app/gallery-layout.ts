// Coordinates are in thousandths of the square artwork, independent of zoom.
export type Slot = {
  x: number;
  y: number;
  width: number;
  height: number;
  angle: number;
};
export function noise(i: number) {
  const seed = Math.sin((i + 1) * 735.23) * 10000;
  return seed - Math.floor(seed);
}
const reserved = [
  [330, 441],
  [652, 612],
  [395, 740],
  [685, 400],
  [570, 804],
  [315, 592],
  [492, 883],
];
// The two side panels follow the seams, clearing the name and printed 7.
// The third strip spans the hem. Each zone holds complete rows of signatures.
const zones = [
  { x: 237, y: 326, w: 163, h: 318 },
  { x: 612, y: 326, w: 143, h: 318 },
  { x: 237, y: 650, w: 181, h: 70 },
  { x: 537, y: 650, w: 218, h: 70 },
  { x: 235, y: 720, w: 526, h: 211 },
];
function signatures(count: number): Slot[] {
  if (count <= 7)
    return reserved
      .slice(0, count)
      .map(([x, y], i) => ({
        x,
        y,
        width: 155,
        height: 81,
        angle: -18 + noise(i) * 26,
      }));
  const slots: Slot[] = [];
  // Increase the number of columns only when needed. Keep handwriting large.
  let columns = 3;
  while (true) {
    const size = 526 / columns;
    const grid = zones.map((zone) => ({
      ...zone,
      cols: Math.max(1, Math.round(zone.w / size)),
      rows: Math.max(1, Math.round(zone.h / (size * 0.47))),
    }));
    const capacity = grid.reduce((s, z) => s + z.cols * z.rows, 0);
    if (capacity < count) {
      columns++;
      continue;
    }
    let index = 0;
    for (const zone of grid) {
      const w = zone.w / zone.cols,
        h = zone.h / zone.rows;
      for (let j = 0; j < zone.rows; j++)
        for (let i = 0; i < zone.cols; i++) {
          const k = index++;
          if (
            Math.floor(((k + 1) * count) / capacity) ===
            Math.floor((k * count) / capacity)
          )
            continue;
          slots.push({
            x: zone.x + w * (i + 0.5 + (noise(k) - 0.5) * 0.13),
            y: zone.y + h * (j + 0.5 + (noise(2 * k) - 0.5) * 0.2),
            width: w * 0.98,
            height: h * 0.94,
            angle: -23 + noise(k + 51) * 32,
          });
        }
    }
    return slots;
  }
}
function photos(count: number): Slot[] {
  // The cap spans the full width. Rows below slide left down the diagonal.
  const columns = Math.max(4, Math.round(Math.sqrt(count * 1.35)));
  const cap = Math.max(1, Math.round(columns * 0.31));
  const stem = Math.max(2, Math.round(columns * 0.34));
  const capCount = Math.min(columns * cap, Math.floor(count * 0.48));
  const rest = count - capCount;
  const rows = Math.max(1, Math.round(rest / stem));
  const slots: Slot[] = [];
  function section(n: number, lines: number, top: boolean) {
    for (let row = 0; row < lines; row++) {
      const across =
        Math.floor((n * (row + 1)) / lines) - Math.floor((n * row) / lines);
      const h = (top ? 219 : 635) / lines;
      const w = (top ? 696 : 244) / across;
      for (let col = 0; col < across; col++) {
        const i = slots.length;
        const size = (w + h) * 0.57;
        slots.push({
          x:
            (top ? 151 : 604 - (342 * (row + 0.5)) / lines) +
            (col + 0.5) * w +
            (noise(i + 111) - 0.5) * w * 0.14,
          y:
            (top ? 74 : 293) +
            h * (row + 0.5) +
            (noise(i + 41) - 0.5) * h * 0.14,
          width: size,
          height: size,
          angle: noise(i) * 17 - 8.5,
        });
      }
    }
  }
  section(capCount, cap, true);
  section(rest, rows, false);
  return slots;
}
export function layout(count: number, jersey: boolean) {
  if (jersey) return signatures(count);
  if (count < 18) {
    // These positions stay on the silhouette while the collection is growing.
    const spots = photos(18);
    return [7, 12, 1, 16, 3, 9, 5, 17, 2, 13, 10, 4, 8, 15, 0, 6, 11, 14]
      .slice(0, count)
      .map((i) => spots[i]);
  }
  return photos(count);
}
const names =
  "Amara Luca Rafael Sana Nur Leo João André Ayla Jonas Sofia Pedro David Omar Maya Ana Noah Malia Jay Luca Mika Emma Leo Kai Theo Inês Amrit Matteo Ravi Aria Farah Mateo Luis Vera Giulia Pedro Sami Yasmin Nia Amir Lina Lucia Miguel Ali José Diana Idris Salma Arjun Jade Hugo Alma Riya Noor Alex Elena Nina Paula Sam Rui Elise Marco Yara Sasha".split(
    " ",
  );
export const exampleName = (i: number) =>
  names[Math.floor(noise(i + 16) * names.length)] +
  " " +
  String.fromCharCode(65 + Math.floor(noise(i + 62) * 26)) +
  ".";
export const portrait = (i: number) => Math.floor(noise(i + 70) * 64);
export const script = (i: number) =>
  ["Oooh Baby", "Mrs Saint Delafield", "Caveat", "Mrs Saint Delafield"][i % 4];

export async function drawPreview(
  canvas: HTMLCanvasElement,
  slots: Slot[],
  jersey: boolean,
  active: () => boolean,
) {
  const crowd = new Image();
  if (jersey) {
    await Promise.allSettled(
      [0, 1, 2].map((i) => document.fonts.load('40px "' + script(i) + '"')),
    );
  } else {
    crowd.src = "/tribute/crowd.webp";
    await crowd.decode();
  }
  if (!active()) return;
  const ctx = canvas.getContext("2d")!;
  const resolution = slots.length > 1000 ? 3000 : 1800;
  canvas.width = canvas.height = resolution;
  ctx.scale(resolution / 1000, resolution / 1000);
  const cell = crowd.naturalWidth / 8;
  slots.forEach(({ x, y, width: w, height: h, angle }, i) => {
    ctx.save();
    ctx.translate(x, y);
    ctx.rotate((angle * Math.PI) / 180);
    if (jersey) {
      ctx.fillStyle = ["#ffd89c", "#efbd73", "#fff1b9", "#e9b56e"][i % 4];
      ctx.globalAlpha = 0.7 + noise(i) * 0.27;
      ctx.font = h * (i % 4 === 2 ? 0.72 : 1.02) + 'px "' + script(i) + '"';
      ctx.textAlign = "center";
      ctx.textBaseline = "middle";
      ctx.fillText(exampleName(i), 0, 0, w);
    } else {
      const border = w * 0.05,
        photo = portrait(i);
      if (slots.length <= 1000) {
        ctx.shadowColor = "#000d";
        ctx.shadowOffsetY = 2;
        ctx.shadowBlur = w * 0.13;
      }
      ctx.fillStyle = "#f5e2c5";
      ctx.fillRect(-w / 2, -w / 2, w, w);
      ctx.shadowColor = "transparent";
      ctx.drawImage(
        crowd,
        (photo % 8) * cell + 2,
        Math.floor(photo / 8) * cell + 2,
        cell - 4,
        cell - 4,
        -w / 2 + border,
        -w / 2 + border,
        w - 2 * border,
        w - 2 * border,
      );
    }
    ctx.restore();
  });
}
