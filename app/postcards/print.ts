import type { Scene } from "./scenes";

function lines(ctx: CanvasRenderingContext2D, message: string, width: number) {
  const result: string[] = [];
  let line = "";
  for (const word of message.trim().split(/\s+/)) {
    const next = line ? line + " " + word : word;
    if (ctx.measureText(next).width <= width) {
      line = next;
      continue;
    }
    if (line) result.push(line);
    line = "";
    for (const letter of word) {
      if (ctx.measureText(line + letter).width > width) {
        result.push(line);
        line = "";
      }
      line += letter;
    }
  }
  if (line) result.push(line);
  return result;
}

// Copy the displayed frame before awaiting fonts so the saved instant is exact.
export async function printCard(
  scene: Scene,
  note: string,
  film: HTMLVideoElement | null,
) {
  const card = document.createElement("canvas");
  card.width = 1080;
  card.height = 1620;
  const ctx = card.getContext("2d")!;
  ctx.fillStyle = "#f3efe6";
  ctx.fillRect(0, 0, 1080, 1620);
  if (film && !film.error && film.readyState >= 2) {
    ctx.drawImage(film, 50, 50, 980, 1186);
  } else {
    const still = new Image();
    still.src = "/postcards/" + scene.id + ".webp";
    await still.decode();
    ctx.drawImage(still, 50, 50, 980, 1186);
  }
  await document.fonts.ready;
  ctx.fillStyle = "#a41122";
  ctx.font = '64px "Oooh Baby", cursive';
  ctx.fillText("Dear Cristiano,", 55, 1319);
  ctx.fillStyle = "#241d1b";
  ctx.font = 'italic 48px "Instrument Serif", serif';
  ctx.textAlign = "right";
  ctx.fillText(scene.title, 1025, 1319);
  ctx.textAlign = "left";
  for (let size = 48; size >= 20; size -= 2) {
    ctx.font = size + 'px "Newsreader Variable", serif';
    const parts = lines(ctx, note, 962);
    const height = size * 1.22;
    if (parts.length * height <= 188) {
      parts.forEach((line, i) => ctx.fillText(line, 55, 1396 + i * height));
      break;
    }
  }
  ctx.fillStyle = "#5d5451";
  ctx.fillRect(55, 1544, 970, 1);
  ctx.font = '600 20px "Manrope Variable", sans-serif';
  ctx.fillText("DEARCRISTIANO.COM", 55, 1586);
  ctx.textAlign = "right";
  ctx.font = '18px "Manrope Variable", sans-serif';
  ctx.fillText(
    "Adapted from " +
      scene.source +
      " · CC BY-NC 4.0 · dearcristiano.com/privacy#postcards",
    1025,
    1586,
    740,
  );
  const blob = await new Promise<Blob | null>((resolve) =>
    card.toBlob(resolve, "image/png"),
  );
  if (!blob) throw Error("Card unavailable");
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = "Dear-Cristiano-" + scene.id + ".png";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 30000);
}
