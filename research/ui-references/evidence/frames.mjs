// Optional screenshots of browser-rendered controls. No external media is loaded.
// Use one rectangle across the states so pressing a button does not recenter it.
import assert from 'node:assert/strict';
import { mkdirSync, writeFileSync } from 'node:fs';

const enabled = process.argv.includes('--frames');
const directory = new URL('../dist/frames/', import.meta.url);
const frames = new Map();
if (enabled) mkdirSync(directory, { recursive: true });

export async function filmstrip(page, mark, spec, pad) {
  if (!enabled) return null;
  const rect = await mark.boundingBox();
  const clip = {
    x: Math.floor(rect.x) - pad,
    y: Math.floor(rect.y) - pad,
    width: Math.ceil(rect.x + rect.width) - Math.floor(rect.x) + pad * 2,
    height: Math.ceil(rect.y + rect.height) - Math.floor(rect.y) + pad * 2,
  };
  const { component: name, system: source } = spec;
  const url = source === 'iu' ? '' : spec.url;
  assert(clip.width < 510 && clip.height < 100 && clip.y >= 0, 'Check the control bounds in ' + source);
  return async (state) => {
    const path = [name, source.replace(/[^a-zA-Z0-9]/g, ''), state].join('-') + '.png';
    const bytes = await page.screenshot({ clip, scale: 'css', timeout: 7000 });
    writeFileSync(new URL(path, directory), bytes);
    frames.set(path, { name, source, url, state, path });
  };
}
export function saveFrames(file) {
  if (!enabled) return;
  const manifest = [...frames.values()].sort((a, b) => a.path.localeCompare(b.path));
  writeFileSync(new URL(file + '.json', directory), JSON.stringify(manifest, null, 2) + '\n');
}
