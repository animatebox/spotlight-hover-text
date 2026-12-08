"use client";

/**
 * AnimateBox.dev — Spotlight Hover Text (React)
 * https://animatebox.dev
 *
 * Flashlight text — dim base + bright overlay under a cursor spotlight.
 * Client component — mount on a sized container.
 * © AnimateBox.dev — free / licensed use per product terms.
 */

import { useEffect, useRef } from "react";
import { createSpotlightHoverText } from "./spotlight-hover-text.js";
import "./SpotlightHoverText.css";

/**
 * @param {{
 *   text?: string,
 *   brightColor?: string,
 *   dimColor?: string,
 *   maskSize?: number,
 *   intensity?: number,
 *   duration?: number,
 *   easing?: string,
 *   fontFamily?: string,
 *   fontSize?: number,
 *   fontWeight?: string | number,
 *   fontStyle?: string,
 *   textAlign?: string,
 *   letterSpacing?: string | number,
 *   lineHeight?: string | number,
 *   className?: string,
 *   style?: import("react").CSSProperties,
 * }} props
 */
export function SpotlightHoverText({
  text = "Not everything is meant to be seen at once. Hover to reveal.",
  brightColor = "#f3f1ec",
  dimColor = "rgba(243, 241, 236, 0.14)",
  maskSize = 160,
  intensity = 10,
  duration = 300,
  easing = "ease-in-out",
  fontFamily = '"DM Sans", "Avenir Next", "Segoe UI", sans-serif',
  fontSize = 80,
  fontWeight = 600,
  fontStyle = "normal",
  textAlign = "center",
  letterSpacing = "0em",
  lineHeight = 1,
  className = "",
  style,
}) {
  const rootRef = useRef(null);

  useEffect(() => {
    const root = rootRef.current;
    if (!root) return undefined;

    const instance = createSpotlightHoverText(root, {
      text,
      brightColor,
      dimColor,
      maskSize,
      intensity,
      duration,
      easing,
      fontFamily,
      fontSize,
      fontWeight,
      fontStyle,
      textAlign,
      letterSpacing,
      lineHeight,
    });

    return () => instance.destroy();
  }, [
    text,
    brightColor,
    dimColor,
    maskSize,
    intensity,
    duration,
    easing,
    fontFamily,
    fontSize,
    fontWeight,
    fontStyle,
    textAlign,
    letterSpacing,
    lineHeight,
  ]);

  return (
    <div
      ref={rootRef}
      className={`ab-spotlight-hover-text ${className}`.trim()}
      style={style}
      data-animatebox="spotlight-hover-text"
      data-ab-brand="AnimateBox.dev"
    />
  );
}

export default SpotlightHoverText;
