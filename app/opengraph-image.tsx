import { ImageResponse } from "next/og";

export const runtime = "edge";
export const alt = "VYBE — La ville. L'ambiance. Les gens.";
export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

export default function Image() {
  return new ImageResponse(
    (
      <div
        style={{
          background: "linear-gradient(135deg, #070b16 0%, #0d1425 50%, #111b32 100%)",
          width: "100%",
          height: "100%",
          display: "flex",
          flexDirection: "column",
          alignItems: "center",
          justifyContent: "center",
          padding: "60px",
          fontFamily: "sans-serif",
        }}
      >
        <div
          style={{
            display: "flex",
            alignItems: "center",
            gap: "20px",
            marginBottom: "40px",
          }}
        >
          <div
            style={{
              width: "80px",
              height: "80px",
              borderRadius: "20px",
              background: "linear-gradient(145deg, #338aff, #1551c7)",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              color: "white",
              fontSize: "48px",
              fontWeight: 700,
            }}
          >
            V
          </div>
          <span style={{ color: "white", fontSize: "64px", fontWeight: 700, letterSpacing: "-2px" }}>
            VYBE<span style={{ color: "#4293ff" }}>.</span>
          </span>
        </div>
        <h1 style={{ color: "white", fontSize: "52px", fontWeight: 700, margin: "0 0 20px", textAlign: "center" }}>
          La ville. L'ambiance. Les gens.
        </h1>
        <p style={{ color: "#8c9ab5", fontSize: "28px", margin: 0, textAlign: "center", maxWidth: "900px" }}>
          Découvre les activités, événements et rassemblements autour de toi au Togo.
        </p>
      </div>
    ),
    { ...size }
  );
}