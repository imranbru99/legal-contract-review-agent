import { ImageResponse } from "next/og";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";
export const alt = "Legal Contract Review and Risk Flagging Agent";

export default function OpenGraphImage() {
  return new ImageResponse(
    (
      <div
        style={{
          width: "100%",
          height: "100%",
          background: "#f3efe6",
          color: "#1c2430",
          display: "flex",
          flexDirection: "column",
          justifyContent: "space-between",
          padding: 64,
          fontFamily: "Georgia",
        }}
      >
        <div style={{ fontSize: 28, letterSpacing: 4, color: "#8a4b2b" }}>REVIEW AGENT</div>
        <div style={{ fontSize: 68, lineHeight: 1.1, maxWidth: 900 }}>
          Contract intake, playbook flags, and renewal tracking.
        </div>
        <div style={{ fontSize: 28 }}>Legal Contract Review & Risk Flagging Agent</div>
      </div>
    ),
    size,
  );
}
