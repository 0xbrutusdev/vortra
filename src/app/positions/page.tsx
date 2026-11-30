import type { Metadata } from 'next';
import View from '@/components/views/positions';

export const metadata: Metadata = { title: "Position tokens · VORTRA", description: "Open a perp on a Hyperliquid equity market and receive it as a token: transfer it, sell part of it, or redeem it for its equity." };
export default function Page() { return <View />; }
