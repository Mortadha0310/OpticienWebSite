import type { Metadata, Viewport } from "next";
import { Archivo, Martian_Mono } from "next/font/google";
import { Toaster } from "sonner";
import { MotionProvider } from "@/components/site/motion";
import { getSiteSettings } from "@/lib/data/site";
import { getLocaleConfig, defaultLocale } from "@/i18n/config";
import { getSiteUrl } from "@/lib/utils";
import type { ThemeColors } from "@/types/models";
import "./globals.css";

const archivo = Archivo({
  variable: "--font-archivo",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
  display: "swap",
});

const martian = Martian_Mono({
  variable: "--font-martian",
  subsets: ["latin", "latin-ext"],
  axes: ["wdth"],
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
  themeColor: "#1F3B34",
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

/** Values of the first (cream) palette: stored by older admin saves, never re-applied. */
const LEGACY_DEFAULTS = new Set(["#F8F7F4", "#EFECE6", "#171717", "#77736D", "#A78C69", "#E7E3DC"]);

/** Injects the colour palette configured in the admin (validated hex values only). */
async function ThemeStyle() {
  const { theme } = await getSiteSettings();
  const declarations = (Object.keys(THEME_VARS) as (keyof ThemeColors)[])
    .filter((key) => typeof theme[key] === "string" && HEX.test(theme[key] as string))
    .filter((key) => !LEGACY_DEFAULTS.has(String(theme[key]).toUpperCase()))
    .map((key) => `${THEME_VARS[key]}:${theme[key]};`)
    .join("");
  if (!declarations) return null;
  return <style>{`:root{${declarations}}`}</style>;
}

export default function RootLayout({ children }: LayoutProps<"/">) {
  const locale = getLocaleConfig(defaultLocale);
  return (
    <html lang={locale.code} dir={locale.dir} className={`${archivo.variable} ${martian.variable} antialiased`}>
      <head>
        <ThemeStyle />
      </head>
      <body className="min-h-dvh">
        <MotionProvider>{children}</MotionProvider>
        <Toaster
          position="bottom-center"
          toastOptions={{
            classNames: {
              toast: "!rounded-none !border-line !bg-paper !text-ink !font-sans !shadow-[0_12px_30px_-12px_rgb(0_0_0/0.35)]",
              description: "!text-stone",
            },
          }}
        />
      </body>
    </html>
  );
}
