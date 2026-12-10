#!/usr/bin/env node
// Preserve originals and geometry; generate high-quality WebP delivery assets.
import { readdir, stat } from "node:fs/promises";
import path from "node:path";
import sharp from "sharp";

let originalBytes = 0;
let optimizedBytes = 0;

async function optimize(directory) {
  const entries = await readdir(directory, { withFileTypes: true });
  for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
    const input = path.join(directory, entry.name);
    if (entry.isDirectory()) {
      await optimize(input);
    } else if (/\.(png|jpe?g)$/i.test(entry.name)) {
      const output = input.replace(/\.(png|jpe?g)$/i, ".webp");
      const info = await sharp(input)
        .rotate()
        .resize({ width: 2048, withoutEnlargement: true })
        .webp({ quality: 86, effort: 6 })
        .toFile(output);
      const original = (await stat(input)).size;
      originalBytes += original;
      optimizedBytes += info.size;
      console.log(`${input} → ${output}: ${Math.round(original / 1024)} → ${Math.round(info.size / 1024)} KiB`);
    }
  }
}

await optimize("public/images");
await optimize("public/brand");
console.log(`Total: ${originalBytes} → ${optimizedBytes} bytes (${(100 * (1 - optimizedBytes / originalBytes)).toFixed(1)}% smaller)`);
