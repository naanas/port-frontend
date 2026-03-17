import './globals.css';
import DynamicBackground from '../components/DynamicBackground';

export const metadata = {
  title: 'Annas Anuraga Portfolio',
  description: 'A premium, minimal, performant web portfolio.',
};

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <body suppressHydrationWarning>
        <DynamicBackground />
        {children}
      </body>
    </html>
  );
}
