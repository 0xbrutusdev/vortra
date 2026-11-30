import type { Metadata } from 'next';
import View from '@/components/views/hooks';
import '@/styles/hooks.css';

export const metadata: Metadata = { title: "Strategy hooks · VORTRA", description: "Stock/USDC pools with a hook that prices the swap off the perp basis and shorts the pool's stock on Hyperliquid after every trade." };
export default function Page() { return <View />; }
