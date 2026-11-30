import type { Metadata } from 'next';
import View from '@/components/views/vault';
import '@/styles/vault.css';

export const metadata: Metadata = { title: "Basis vault · VORTRA", description: "One vault that runs the whole basis trade on tokenized equities: long the stock, short the perp on Hyperliquid, collect the funding." };
export default function Page() { return <View />; }
