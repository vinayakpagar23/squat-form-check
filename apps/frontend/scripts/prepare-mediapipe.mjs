import { createHash } from 'node:crypto';
import { copyFile, mkdir, readdir, readFile, writeFile } from 'node:fs/promises';
import { createRequire } from 'node:module';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

// Served from our own origin so the CSP can stay 'self'. Version-pinned and checked against Google's MD5.
const MODEL = {
  url: 'https://storage.googleapis.com/mediapipe-models/pose_landmarker/pose_landmarker_full/float16/1/pose_landmarker_full.task',
  file: 'pose_landmarker_full.task',
  md5: 'g4eWidNz0UO+CUyXI1Xkjg==',
};

const OUT_DIR = fileURLToPath(new URL('../public/mediapipe/', import.meta.url));
const require = createRequire(import.meta.url);
const WASM_DIR = path.join(path.dirname(require.resolve('@mediapipe/tasks-vision')), 'wasm');

const md5 = (buffer) => createHash('md5').update(buffer).digest('base64');

const readIfPresent = async (file) => {
  try {
    return await readFile(file);
  } catch {
    return undefined;
  }
};

await mkdir(path.join(OUT_DIR, 'wasm'), { recursive: true });

const wasmFiles = (await readdir(WASM_DIR)).filter((file) => file.startsWith('vision_'));
await Promise.all(
  wasmFiles.map((file) => copyFile(path.join(WASM_DIR, file), path.join(OUT_DIR, 'wasm', file))),
);

const modelPath = path.join(OUT_DIR, MODEL.file);
const existing = await readIfPresent(modelPath);

if (!existing || md5(existing) !== MODEL.md5) {
  const response = await fetch(MODEL.url);
  if (!response.ok) throw new Error(`Model download failed: HTTP ${response.status}`);

  const model = Buffer.from(await response.arrayBuffer());
  if (md5(model) !== MODEL.md5) throw new Error('Model checksum does not match the pinned version');
  await writeFile(modelPath, model);
  process.stdout.write(`mediapipe: downloaded ${MODEL.file}\n`);
}

process.stdout.write(`mediapipe: ${wasmFiles.length} wasm files and the pose model are ready\n`);
