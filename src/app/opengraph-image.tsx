import { ImageResponse } from "next/og";
import { GALLERY_BG_COLOR, GALLERY_FG_COLOR, PAGES } from "@/config/pages";
import { AUTHOR_NAME, SITE_NAME } from "@/config/site";

export const alt = "Vizpod — A/V Creation Suite";
export const size = {
  width: 1200,
  height: 630,
};
export const contentType = "image/png";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: "64px 72px",
          backgroundColor: GALLERY_BG_COLOR,
          color: GALLERY_FG_COLOR,
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 20,
            letterSpacing: "0.24em",
            textTransform: "uppercase",
            fontWeight: 600,
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: 14 }}>
            <div
              style={{
                width: 14,
                height: 14,
                borderRadius: 9999,
                backgroundColor: GALLERY_FG_COLOR,
              }}
            />
            <span>{SITE_NAME}</span>
          </div>
          <span>{PAGES.length} A/V Instruments</span>
        </div>

        <div style={{ display: "flex", flexDirection: "column", gap: 22 }}>
          <div
            style={{
              fontSize: 72,
              fontWeight: 700,
              lineHeight: 1.04,
              letterSpacing: "-0.03em",
              maxWidth: 960,
            }}
          >
            Turn every feed into a living exhibition.
          </div>
          <div
            style={{
              fontSize: 28,
              lineHeight: 1.35,
              opacity: 0.78,
              maxWidth: 880,
            }}
          >
            Kinetic 3D, live GPU shaders, motion manga, and sonic decks built
            for YouTube, Instagram, and X.
          </div>
        </div>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            fontSize: 18,
            letterSpacing: "0.2em",
            textTransform: "uppercase",
            opacity: 0.72,
          }}
        >
          <span>A/V Creation Suite</span>
          <span>Created by {AUTHOR_NAME}</span>
        </div>
      </div>
    ),
    {
      ...size,
    }
  );
}
