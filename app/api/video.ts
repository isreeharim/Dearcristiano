import { execFile } from "node:child_process";
import { mkdtemp, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import path from "node:path";
import { promisify } from "node:util";
import binary from "ffmpeg-static";
import { createFile, MP4BoxBuffer } from "mp4box";

function validate(bytes: Buffer) {
  if (bytes.length > 4000000 || bytes.toString("ascii", 4, 8) !== "ftyp")
    throw Error("format");
  const box = createFile();
  let valid = false;
  box.onReady = (info) => {
    valid =
      info.videoTracks.length === 1 &&
      info.audioTracks.length <= 1 &&
      info.tracks.length === 1 + info.audioTracks.length &&
      info.audioTracks.every((t) => t.codec.startsWith("mp4a")) &&
      info.videoTracks.every(
        (t) =>
          t.codec.startsWith("avc") &&
          t.track_width > 0 &&
          t.track_height > 0 &&
          t.track_width <= 1920 &&
          t.track_height <= 1920 &&
          t.nb_samples <= 900,
      ) &&
      [info, ...info.tracks].every(
        (t) =>
          t.duration / t.timescale >= 6.5 && t.duration / t.timescale <= 7.1,
      );
  };
  box.appendBuffer(
    MP4BoxBuffer.fromArrayBuffer(Uint8Array.from(bytes).buffer, 0),
  );
  box.flush();
  if (!valid) throw Error("Invalid clip");
}

// Decode a bounded local MP4, keeping only fresh H.264 and optional AAC tracks.
// Never publish the original container, metadata, subtitles or attachments.
export async function cleanVideo(input: Buffer) {
  validate(input);
  const dir = await mkdtemp(path.join(tmpdir(), "dc-"));
  try {
    await writeFile(path.join(dir, "clip.mp4"), input, { mode: 0o600 });
    await promisify(execFile)(
      binary || "ffmpeg",
      [
        "-nostdin",
        "-loglevel",
        "error",
        "-xerror",
        "-threads",
        "1",
        "-max_alloc",
        "67108864",
        "-protocol_whitelist",
        "file",
        "-f",
        "mov",
        "-enable_drefs",
        "0",
        "-i",
        "clip.mp4",
        "-map",
        "0:v:0",
        "-map",
        "0:a:0?",
        "-map_metadata",
        "-1",
        "-map_chapters",
        "-1",
        "-t",
        "7",
        "-vf",
        "scale='min(960,iw)':'min(960,ih)':force_original_aspect_ratio=decrease:force_divisible_by=2,setsar=1,fps=30",
        "-c:v",
        "libx264",
        "-pix_fmt",
        "yuv420p",
        "-threads",
        "2",
        "-preset",
        "veryfast",
        "-crf",
        "23",
        "-maxrate",
        "3200k",
        "-bufsize",
        "3500k",
        "-c:a",
        "aac",
        "-ac",
        "2",
        "-b:a",
        "96k",
        "-movflags",
        "+faststart",
        "out.mp4",
      ],
      {
        cwd: dir,
        timeout: 18000,
        killSignal: "SIGKILL",
        maxBuffer: 30000,
        env: { PATH: process.env.PATH, NODE_ENV: process.env.NODE_ENV },
      },
    );
    const output = await readFile(path.join(dir, "out.mp4"));
    validate(output);
    return output;
  } finally {
    await rm(dir, { recursive: true, force: true });
  }
}
