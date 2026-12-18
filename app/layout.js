import './globals.css';
import { Plus_Jakarta_Sans } from 'next/font/google';
const font = Plus_Jakarta_Sans({ subsets: ['latin'], weight: ['400', '500', '600', '700', '800'] });
export const metadata = { title: 'Booking Ruang Meeting | PT Saras Subur Abadi', icons: { icon: '/logo.png' } };
export default function RootLayout({ children }) {
  return (<html lang="id"><body className={font.className}>{children}</body></html>);
}
