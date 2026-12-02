import type { Metadata, Viewport } from "next";
import { Playfair_Display, Plus_Jakarta_Sans, Noto_Sans_Sinhala } from "next/font/google";
import "./globals.css";

const playfair = Playfair_Display({ subsets: ["latin"], variable: "--font-playfair", display: "swap" });
const jakarta = Plus_Jakarta_Sans({ subsets: ["latin"], variable: "--font-jakarta", display: "swap" });
const sinhala = Noto_Sans_Sinhala({ subsets: ["sinhala"], weight: ["400", "600", "700"], variable: "--font-sinhala", display: "swap" });

export const metadata: Metadata = {
  title: "Ceylonya Foods — Pure Organic Food Products | Sri Lankan Grocery Store",
  description: "Shop quality Sri Lankan spices, traditional sweets, and everyday grocery essentials with Ceylonya Foods. Islandwide delivery across Sri Lanka.",
  openGraph: {
    title: "Ceylonya Foods — Pure Goodness, Naturally Grown",
    description: "Pure organic food products, authentic Sri Lankan spices, and everyday grocery essentials.",
    type: "website",
    images: ["/images/hero/hero-desktop-family.webp"],
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  viewportFit: "cover",
  themeColor: "#063D20",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en" suppressHydrationWarning className={`${playfair.variable} ${jakarta.variable} ${sinhala.variable}`}>
      <body className="font-sans bg-ivory text-charcoal antialiased selection:bg-lime selection:text-forest">
        {children}
      </body>
    </html>
  );
}
