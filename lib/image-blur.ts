// Lightweight dark-luxury SVG blur placeholder for Next.js <Image placeholder="blur" />
// Zero network cost (~180 bytes inline data URI)
const shimmerSvg = `<svg width="40" height="50" xmlns="http://www.w3.org/2000/svg"><defs><linearGradient id="g" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#0b0b0e" offset="0%"/><stop stop-color="#1a1814" offset="50%"/><stop stop-color="#0b0b0e" offset="100%"/></linearGradient></defs><rect width="40" height="50" fill="url(#g)"/></svg>`;

export const LUXURY_BLUR_DATA_URL = `data:image/svg+xml;base64,${
  typeof Buffer !== "undefined"
    ? Buffer.from(shimmerSvg).toString("base64")
    : btoa(shimmerSvg)
}`;
