import type { Metadata } from "next";
import { Inter, Playfair_Display } from "next/font/google";
import Navbar from "@/components/Navbar";
import Footer from "@/components/Footer";
import StoreProviders from "@/components/StoreProviders";
import "./globals.css";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-playfair",
  display: "swap",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

export const metadata: Metadata = {
  title: "Bloom | Women's Apparel",
  description:
    "Contemporary women's fashion crafted in natural handwoven fabrics.",
};

// Root application layout configuring Playfair Display and Inter fonts with persistent navigation and footer.
export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${playfair.variable} ${inter.variable}`}>
      <body className="flex min-h-screen flex-col bg-[#FAF7F2] font-sans text-[#222222] antialiased">
        <StoreProviders>
          <Navbar />
          <main className="flex-1">{children}</main>
          <Footer />
        </StoreProviders>
      </body>
    </html>
  );
}
