import type { Metadata } from 'next';
import View from '@/components/views/app';
import '@/styles/app.css';

export const metadata: Metadata = {
  title: 'App · VORTRA',
  description: 'Explore equity markets, funding rates and VORTRA products. Connect your wallet to access your simulation account.',
};

export default function Page() { return <View />; }
