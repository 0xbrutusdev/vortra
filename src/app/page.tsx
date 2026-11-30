import type { Metadata } from 'next';
import View from '@/components/landing/landing';
import '@/styles/landing.css';

export const metadata: Metadata = { title: 'VORTRA · Where markets converge.', description: 'The unified derivatives layer for tokenized equities on Elysium.' };
export default function Page() { return <View />; }
