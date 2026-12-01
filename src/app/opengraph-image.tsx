import { ImageResponse } from "next/og";
import { getSiteSettings } from "@/lib/data/site";

export const alt = "Opticien — lunettes de vue et de soleil";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

/** Default social sharing image, generated from the store settings. */
export default async function OpenGraphImage() {
  const settings = await getSiteSettings();
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "72px 80px",
          background: "#171717",
          color: "#F8F7F4",
          fontFamily: "serif",
        }}
      >
        <div style={{ fontSize: 22, letterSpacing: 8, textTransform: "uppercase", color: "#A78C69", fontFamily: "sans-serif" }}>
          Opticien
        </div>
        <div style={{ display: "flex", flexDirection: "column" }}>
          <div style={{ fontSize: 112, lineHeight: 1, letterSpacing: -3 }}>{settings.store_name}</div>
          {settings.tagline ? <div style={{ fontSize: 34, marginTop: 28, color: "#BDB8B0" }}>{settings.tagline}</div> : null}
        </div>
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <svg width="96" height="40" viewBox="0 0 120 48" fill="none" stroke="#F8F7F4" strokeWidth="2">
            <circle cx="30" cy="26" r="16" />
            <circle cx="90" cy="26" r="16" />
            <path d="M46 24c4-5 24-5 28 0" />
          </svg>
          <div style={{ fontSize: 24, color: "#BDB8B0", fontFamily: "sans-serif" }}>Lunettes de vue · Lunettes de soleil · Conseil</div>
        </div>
      </div>
    ),
    size,
  );
}
