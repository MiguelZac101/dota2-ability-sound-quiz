import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";

export const alt = "Dota 2: Guess the Ability by Sound";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default async function Image() {
  const imageData = await readFile(
    join(process.cwd(), "public/screenshots/juego.png")
  );
  const imageBase64 = `data:image/png;base64,${imageData.toString("base64")}`;

  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #150f2b 0%, #241947 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          alignItems: "center",
          justifyContent: "space-between",
          padding: "55px 85px",
          fontFamily: "sans-serif",
          color: "white",
        }}
      >
        {/* Left column: Title and rules */}
        <div
          style={{
            display: "flex",
            flexDirection: "column",
            width: "640px",
          }}
        >
          <span
            style={{
              fontSize: 22,
              fontWeight: 700,
              letterSpacing: "0.25em",
              color: "rgba(255,255,255,0.5)",
              marginBottom: 16,
            }}
          >
            DOTA 2 AUDIO QUIZ
          </span>

          <div
            style={{
              fontSize: 76,
              fontWeight: 900,
              lineHeight: 1.05,
              textTransform: "uppercase",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <span>Guess the</span>
            <span style={{ color: "#fcd34d" }}>ability</span>
            <span>by sound</span>
          </div>

          <p
            style={{
              fontSize: 26,
              color: "rgba(255,255,255,0.75)",
              marginTop: 28,
              lineHeight: 1.4,
            }}
          >
            10 rounds • 4 options • Up to 0.3s hard mode
          </p>
        </div>

        {/* Right column: Phone frame with explicit dimensions */}
        <div
          style={{
            display: "flex",
            width: 292,
            height: 520,
            borderRadius: 32,
            border: "5px solid rgba(252, 211, 77, 0.45)",
            overflow: "hidden",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.75)",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={imageBase64}
            alt="Gameplay preview"
            width={292}
            height={520}
            style={{ width: 292, height: 520, objectFit: "cover" }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
