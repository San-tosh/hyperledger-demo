import type { Metadata } from 'next';
import './globals.css';

export const metadata: Metadata = {
  title: 'Fabric Asset Frontend',
  description: 'Manage assets on Hyperledger Fabric',
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
