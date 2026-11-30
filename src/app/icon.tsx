import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';

export const size = { width: 64, height: 64 };
export const contentType = 'image/png';

export default async function Icon() {
  const logo = await readFile(path.join(process.cwd(), 'public/brand/vortra.png'));
  // The replacement already has transparency. Preserve its white blades and glow.
  return new ImageResponse(<div style={{ display: 'flex', position: 'relative', width: 64, height: 64 }}><img src={`data:image/png;base64,${logo.toString('base64')}`} alt="" width={88} height={88} style={{ position: 'absolute', left: -12, top: -12 }}/></div>, size);
}
