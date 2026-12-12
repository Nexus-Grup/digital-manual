import type { Metadata } from "next";
import localFont from "next/font/local";
import "@/_styles/globals.css";
import { SkipLink } from "@/_components/shared/SkipLink/SkipLink";
import { siteUrl } from "@/lib/siteUrl";

const displayFont = localFont({
  src: [{ path: "../_assets/fonts/GreycliffCF-Bold.woff2", weight: "100 900", style: "normal" }],
  variable: "--font-display",
  display: "swap",
  fallback: ["Arial", "Helvetica", "sans-serif"],
  adjustFontFallback: "Arial",
  declarations: [
    { prop: "ascent-override", value: "95%" },
    { prop: "descent-override", value: "25%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

const bodyFont = localFont({
  src: [
    { path: "../_assets/fonts/GreycliffCF-Regular.woff2", weight: "100 599", style: "normal" },
    { path: "../_assets/fonts/GreycliffCF-Bold.woff2", weight: "600 900", style: "normal" },
  ],
  variable: "--font-body",
  display: "swap",
  fallback: ["Arial", "Helvetica", "sans-serif"],
  adjustFontFallback: "Arial",
  declarations: [
    { prop: "ascent-override", value: "95%" },
    { prop: "descent-override", value: "25%" },
    { prop: "line-gap-override", value: "0%" },
  ],
});

export const metadata: Metadata = {
  metadataBase: new URL(siteUrl()),
  title: "Manual digital",
  description:
    "Manuais digitais interativos, acessíveis e sustentáveis: montagem em 3D, Libras, leitura em voz alta e acesso pelo QR Code da embalagem.",
  applicationName: "Manual digital",
  openGraph: { type: "website", siteName: "Manual digital", locale: "pt_BR" },
  twitter: { card: "summary_large_image" },
  alternates: { types: { "text/plain": "/llms.txt" } },
};

const CONTRAST_SCRIPT = `(function(){try{
if(!/^\\/(inicio|produtos|painel)(\\/|$)/.test(location.pathname))return;
var s=localStorage.getItem("contrast");
var m=s==="high"||s==="gray"?s:(s===null&&matchMedia("(prefers-contrast: more)").matches?"high":null);
if(m)document.documentElement.setAttribute("data-contrast",m);
}catch(e){}})()`;

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html
      lang="pt-BR"
      data-scroll-behavior="smooth"
      className={`${displayFont.variable} ${bodyFont.variable} h-full antialiased`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: CONTRAST_SCRIPT }} />
      </head>
      <body className="min-h-full flex flex-col">
        <SkipLink />
        {children}
      </body>
    </html>
  );
}
