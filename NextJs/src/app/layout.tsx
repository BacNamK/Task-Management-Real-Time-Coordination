import type { Metadata } from 'next';
import { Geist } from 'next/font/google';

import './globals.css';
import { cn } from '../lib/utils';

const geist = Geist({ subsets: ['latin'], variable: '--font-sans' });

export const metadata: Metadata = {
    title: {
        default: 'Toject',
        template: '%s | Toject',
    },
    description: 'Organize project and collaborate with your team.',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
    return (
        <html lang="en" className={cn('font-sans', geist.variable)}>
            <body className="min-h-screen w-full bg-slate-50">{children}</body>
        </html>
    );
}
