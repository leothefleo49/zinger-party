import sharp from 'sharp';
import { mkdir } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';
import path from 'node:path';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const outDir = path.join(root, 'public', 'icons');
await mkdir(outDir, { recursive: true });

const mark = (bg, padding = 0) => {
  const size = 512;
  const inner = size - padding * 2;
  const scale = inner / 512;
  return `<svg xmlns="http://www.w3.org/2000/svg" width="512" height="512" viewBox="0 0 512 512">
    <rect width="512" height="512" fill="${bg}"/>
    <g transform="translate(${padding} ${padding}) scale(${scale})">
      <path d="M154 112h228c22 0 34 26 19 43L231 352h127c26 0 26 40 0 40H128c-22 0-35-26-20-44l171-196H154c-26 0-26-40 0-40z" fill="#17141F"/>
      <circle cx="384" cy="390" r="34" fill="#FF6B3D"/>
    </g>
  </svg>`;
};

const rounded = (svg) => svg.replace('<rect width="512" height="512" fill="#C9F73A"/>', '<rect width="512" height="512" rx="112" fill="#C9F73A"/>');

const tasks = [
  { file: 'icon-512.png', svg: mark('#C9F73A'), size: 512 },
  { file: 'icon-192.png', svg: mark('#C9F73A'), size: 192 },
  { file: 'icon-180.png', svg: mark('#C9F73A'), size: 180 },
  { file: 'apple-touch-icon.png', svg: mark('#C9F73A'), size: 180 },
  { file: 'icon-maskable-512.png', svg: mark('#C9F73A', 78), size: 512 },
  { file: 'icon-rounded.svg', svg: rounded(mark('#C9F73A')), size: null },
];

for (const { file, svg, size } of tasks) {
  if (file.endsWith('.svg')) {
    const { writeFile } = await import('node:fs/promises');
    await writeFile(path.join(outDir, file), svg, 'utf8');
  } else {
    await sharp(Buffer.from(svg)).resize(size, size).png().toFile(path.join(outDir, file));
  }
}

// Maskable should be full bleed (no rounded transparency), so regenerate with plain bg.
await sharp(Buffer.from(mark('#C9F73A', 78))).resize(512, 512).png().toFile(path.join(outDir, 'icon-maskable-512.png'));

console.log('Icons generated in public/icons');
