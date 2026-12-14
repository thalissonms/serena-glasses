/**
 * Util: typography — configuração de Google Fonts via next/font/google.
 *
 * Define variáveis CSS (--font-*) para tipografia de UI, títulos Y2K e código.
 *
 * Usado em: src/app/layout.tsx.
 */
import {
  Poppins,
  Shrikhand,
  Inter,
  Yellowtail,
  Jersey_10,
  JetBrains_Mono,
} from "next/font/google";

export const inter = Inter({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-inter",
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const poppins = Poppins({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-poppins",
  weight: ["400", "500", "600", "700", "800", "900"],
});

export const shrikhand = Shrikhand({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-shrikhand",
  weight: ["400"],
});

export const yellowtail = Yellowtail({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-yellowtail",
  weight: ["400"],
});

export const jerseyTen = Jersey_10({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jersey",
  weight: ["400"],
});

export const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  display: "swap",
  variable: "--font-jetbrains-mono",
  weight: ["400", "500", "700"],
});

export const allFontVariablesClassNames = `${inter.variable} ${poppins.variable} ${shrikhand.variable} ${yellowtail.variable} ${jerseyTen.variable} ${jetbrainsMono.variable}`;
