import localFont from "next/font/local";
import { StoreProvider } from "../store/StoreProvider";
import { site } from "../lib/metadata";
import "../index.css";
import "../brand-overrides.css";

const sans = localFont({
  src: "../fonts/dm-sans-latin-wght-normal.woff2",
  weight: "400 700",
  variable: "--dm-sans",
});
const serif = localFont({
  src: [
    { path: "../fonts/playfair-display-latin-wght-normal.woff2", weight: "400 600" },
    { path: "../fonts/playfair-display-latin-wght-italic.woff2", weight: "400 500", style: "italic" },
  ],
  variable: "--playfair",
  adjustFontFallback: "Times New Roman",
});

export const metadata = {
  metadataBase: site,
  icons: { icon: "/veyora-mark.svg" },
};
export const viewport = { themeColor: "#173a37" };

export default function RootLayout({ children }) {
  return (
    <html lang="en" data-scroll-behavior="smooth" className={sans.variable + " " + serif.variable}>
      <body className="bg-[#08262d] text-white selection:bg-[#389fa4] selection:text-[#08262d]">
        <StoreProvider>{children}</StoreProvider>
      </body>
    </html>
  );
}
