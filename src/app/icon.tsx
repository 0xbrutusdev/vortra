import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

export default async function Icon() {
  const logo = await readFile(path.join(process.cwd(), 'public/brand/vortra.png'));
  // Frame the supplied artwork tightly; its source file has generous white margins.
  // Keep the official symbol intact rather than replacing it at favicon sizes.
  // Remove the source's white paper in the icon renderer only. Retain the
  // original artwork and its dark green pixels, with transparent outer corners.
  const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="64" height="64" viewBox="0 0 64 64"><defs><filter id="paper" color-interpolation-filters="sRGB"><feColorMatrix type="matrix" values="1 0 0 0 0  0 1 0 0 0  0 0 1 0 0  0 0 -10 0 9"/></filter></defs><image href="data:image/png;base64,${logo.toString('base64')}" x="-16" y="-16" width="96" height="96" filter="url(#paper)"/></svg>`;
  return new ImageResponse(<div style={{ display: 'flex', width: 64, height: 64 }}><img src={`data:image/svg+xml;base64,${Buffer.from(svg).toString('base64')}`} alt="" width={64} height={64}/></div>, size);
}
