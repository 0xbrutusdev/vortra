import type { Metadata } from 'next';
import View from '@/components/views/landing';
import '@/styles/landing.css';

export const metadata: Metadata = { title: 'VORTRA · The derivatives layer for tokenized equities', description: 'VORTRA puts a derivatives desk next to every tokenized stock on Elysium: hedged pools, a basis vault, funding markets and position tokens.' };
export default function Page() { return <View />; }
