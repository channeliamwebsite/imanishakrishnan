import { Inter, Manrope, Playfair_Display } from "next/font/google";

/**
 * Heading face — brand, page titles, section and card headings, statistics and years.
 * Exposed as --font-display (and --font-figure) in app/globals.css.
 */
export const manrope = Manrope({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  variable: "--font-manrope",
  display: "swap",
});

/**
 * Body face — paragraphs, labels, buttons, navigation, metadata and forms.
 * Exposed as --font-sans (and --font-ui) in app/globals.css.
 */
export const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-inter",
  display: "swap",
});

/**
 * Editorial accent, used sparingly: the philosophy quote, the hero tagline and pull quotes.
 * Exposed as --font-serif (type-quote) in app/globals.css.
 */
export const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["400", "500"],
  style: ["italic"],
  variable: "--font-playfair",
  display: "swap",
});
