import React from "react";
import { AbsoluteFill } from "remotion";

export const MainComposition: React.FC = () => {
  return (
    <AbsoluteFill
      style={{
        backgroundColor: "#0a0a0a",
        justifyContent: "center",
        alignItems: "center",
      }}
    >
      <h1 style={{ color: "#ffffff", fontFamily: "sans-serif" }}>
        Content Factory
      </h1>
    </AbsoluteFill>
  );
};
