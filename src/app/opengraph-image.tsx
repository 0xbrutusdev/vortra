import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import path from 'node:path';
export const alt = 'VORTRA. Where markets converge. The unified derivatives layer for tokenized equities on Elysium.';
export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';
export default async function Image() {
  const logo = await readFile(path.join(process.cwd(), 'public/brand/vortra.png'));
  const src = `data:image/png;base64,${logo.toString('base64')}`;
  return new ImageResponse(<div style={{ display: 'flex', flexDirection: 'column', background: '#F5F7F6', color: '#153B34', width: '100%', height: '100%', padding: '70px 80px', justifyContent: 'space-between' }}><div style={{ display: 'flex', fontSize: 24, letterSpacing: 8, gap: 20, alignItems: 'center' }}><img src={src} alt="" width={52} height={52}/>VORTRA</div><div style={{ display: 'flex', flexDirection: 'column', fontSize: 88, lineHeight: 1.05, letterSpacing: -5 }}><span>Where markets</span><span>converge.</span></div><div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 20, color: '#687B75' }}><span>Unified derivatives infrastructure</span><span>Elysium Chain · $VTR</span></div></div>, size);
}
