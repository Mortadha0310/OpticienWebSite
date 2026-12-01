import type { Metadata, Viewport } from "next";
import { Cormorant_Garamond, Manrope } from "next/font/google";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/site/motion";
import { getSiteSettings } from "@/lib/data/site";
import { getLocaleConfig, defaultLocale } from "@/i18n/config";
import { getSiteUrl } from "@/lib/utils";
import type { ThemeColors } from "@/types/models";
import "./globals.css";

const display = Cormorant_Garamond({
  variable: "--font-cormorant",
  subsets: ["latin", "latin-ext"],
  weight: ["400", "500", "600"],
  style: ["normal", "italic"],
  display: "swap",
});

const sans = Manrope({
  variable: "--font-manrope",
  subsets: ["latin", "latin-ext"],
  display: "swap",
});

export async function generateMetadata(): Promise<Metadata> {
  const settings = await getSiteSettings();
  const title = settings.seo_title || settings.store_name;
  const description =
    settings.seo_description ||
    settings.tagline ||
    `${settings.store_name} — opticien : lunettes de vue, lunettes de soleil et conseils personnalisés.`;
  return {
    metadataBase: new URL(getSiteUrl()),
    title: { default: title, template: `%s — ${settings.store_name}` },
    description,
    applicationName: settings.store_name,
    openGraph: {
      type: "website",
      locale: "fr_FR",
      siteName: settings.store_name,
      title,
      description,
    },
    twitter: { card: "summary_large_image", title, description },
    formatDetection: { telephone: false },
  };
}

export const viewport: Viewport = {
  themeColor: "#F8F7F4",
  width: "device-width",
  initialScale: 1,
};

const HEX = /^#[0-9a-fA-F]{6}$/;
const THEME_VARS: Record<keyof ThemeColors, string> = {
  background: "--paper",
  surface: "--sand",
  text: "--ink",
  muted: "--stone",
  accent: "--accent",
  border: "--line",
};

/** Injects the colour palette configured in the admin (validated hex values only). */
async function ThemeStyle() {
  const { theme } = await getSiteSettings();
  const declarations = (Object.keys(THEME_VARS) as (keyof ThemeColors)[])
    .filter((key) => typeof theme[key] === "string" && HEX.test(theme[key] as string))
    .map((key) => `${THEME_VARS[key]}:${theme[key]};`)
    .join("");
  if (!declarations) return null;
  return <style>{`:root{${declarations}}`}</style>;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const locale = getLocaleConfig(defaultLocale);
  return (
    <html lang={locale.code} dir={locale.dir} className={`${display.variable} ${sans.variable} antialiased`}>
      <head>
        <ThemeStyle />
      </head>
      <body className="min-h-dvh">
        <MotionProvider>{children}</MotionProvider>
        <Toaster
          position="bottom-center"
          toastOptions={{
            classNames: {
              toast: "!rounded-none !border-line !bg-paper !text-ink !font-sans !shadow-xl",
              description: "!text-stone",
            },
          }}
        />
      </body>
    </html>
  );
}
