import { clamp } from './state.js';

/** Percentages of the uncropped source, except in the onCrop callback. */
export type Crop = { x: number; y: number; width: number; height: number };
export const defaultCrop = { x: 10, y: 10, width: 80, height: 80 };

export function moveCrop(rect: Crop, x: number, y: number): Crop {
  return { ...rect, x: clamp(x, 0, 100 - rect.width), y: clamp(y, 0, 100 - rect.height) };
}

// ratio is expressed in percentage space. A square on a 2:1 source is half
// as wide in percent as it is tall. Resize around the previous center.
export function resizeCrop(rect: Crop, width: number, height: number, ratio?: number): Crop {
  const centerX = rect.x + rect.width / 2,
    centerY = rect.y + rect.height / 2;
  if (ratio) {
    width = clamp(Math.min(width, height * ratio), Math.min(1, ratio), Math.min(100, 100 * ratio));
    height = width / ratio;
  } else {
    width = clamp(width, 1, 100);
    height = clamp(height, 1, 100);
  }
  return moveCrop({ ...rect, width, height }, centerX - width / 2, centerY - height / 2);
}

export type Corner = 'nw' | 'ne' | 'sw' | 'se';
export function dragCorner(rect: Crop, corner: Corner, dx: number, dy: number, ratio?: number): Crop {
  const east = corner.endsWith('e'),
    south = corner.startsWith('s');
  const x = east ? rect.x : rect.x + rect.width,
    y = south ? rect.y : rect.y + rect.height;
  const limitX = east ? 100 - x : x,
    limitY = south ? 100 - y : y;
  let width = rect.width + (east ? dx : -dx),
    height = rect.height + (south ? dy : -dy);
  if (ratio) {
    const desired = Math.abs(dx) > Math.abs(dy) * ratio ? width : height * ratio;
    const max = Math.min(limitX, limitY * ratio);
    width = clamp(desired, Math.min(1, ratio, max), max);
    height = width / ratio;
  } else {
    width = clamp(width, 1, limitX);
    height = clamp(height, 1, limitY);
  }
  return { x: east ? x : x - width, y: south ? y : y - height, width, height };
}

// Keep a one-pixel selection valid at the bottom and right image edges.
export function sourcePixels(rect: Crop, [w, h]: readonly number[]): Crop {
  const width = clamp(Math.round((rect.width * w) / 100), 1, w);
  const height = clamp(Math.round((rect.height * h) / 100), 1, h);
  return {
    x: clamp(Math.round((rect.x * w) / 100), 0, w - width),
    y: clamp(Math.round((rect.y * h) / 100), 0, h - height),
    width,
    height,
  };
}
