export const colors = {
  bg: "#07070c",
  surface: "#0f0f18",
  surface2: "#171726",
  border: "rgba(255,255,255,0.08)",
  text: "#f5f5f7",
  textDim: "#a2a2ba",
  textFaint: "#6e6e88",
  primary: "#b8f542",
  primaryDim: "rgba(184,245,66,0.12)",
  accent: "#a78bfa",
  accentDim: "rgba(167,139,250,0.12)",
  danger: "#fb7185",
  success: "#34d399",
  warning: "#fbbf24",
};

export const spacing = {
  xs: 4,
  sm: 8,
  md: 12,
  lg: 16,
  xl: 20,
  xxl: 28,
  xxxl: 44,
};

export const radii = {
  sm: 10,
  md: 14,
  lg: 20,
  xl: 28,
};

export const fontSize = {
  xs: 12,
  sm: 14,
  md: 16,
  lg: 18,
  xl: 22,
  xxl: 30,
  hero: 40,
};

export function hexToRgba(hex: string, alpha: number): string {
  const h = hex.replace("#", "");
  const r = parseInt(h.slice(0, 2), 16);
  const g = parseInt(h.slice(2, 4), 16);
  const b = parseInt(h.slice(4, 6), 16);
  return `rgba(${r}, ${g}, ${b}, ${alpha})`;
}
