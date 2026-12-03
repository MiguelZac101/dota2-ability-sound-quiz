import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "Dota 2: Guess the Ability by Sound";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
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
          padding: "60px 80px",
          fontFamily: "sans-serif",
          color: "white",
        }}
      >
        {/* Columna izquierda: Título y llamado a la acción */}
        <div style={{ display: "flex", flexDirection: "column", maxWidth: "620px" }}>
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
              fontSize: 74,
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

        {/* Columna derecha: Tu captura móvil encajada dentro de un marco de teléfono */}
        <div
          style={{
            display: "flex",
            borderRadius: 36,
            border: "6px solid rgba(252, 211, 77, 0.4)",
            overflow: "hidden",
            boxShadow: "0 25px 50px -12px rgba(0, 0, 0, 0.7)",
            height: 520,
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src="https://dota2-ability-sound-quiz.vercel.app/screenshots/juego.png"
            alt="Gameplay preview"
            style={{ height: "100%", width: "auto", objectFit: "cover" }}
          />
        </div>
      </div>
    ),
    { ...size }
  );
}
