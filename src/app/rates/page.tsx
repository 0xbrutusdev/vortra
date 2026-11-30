import type { Metadata } from 'next';
import View from '@/components/views/rates';

export const metadata: Metadata = { title: "Funding rates · VORTRA", description: "Funding rates as an asset: fTokens that compound a perp's funding, and 30-day swaps that trade a fixed rate against the floating one." };
export default function Page() { return <View />; }
