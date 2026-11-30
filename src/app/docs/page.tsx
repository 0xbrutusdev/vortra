import type { Metadata } from 'next';
import View from '@/components/views/docs';
import '@/styles/docs.css';

export const metadata: Metadata = { title: "Docs · VORTRA", description: "How VORTRA works: the hook, the basis vault, fTokens, rate swaps and position tokens, with every formula and the public API." };
export default function Page() { return <View />; }
