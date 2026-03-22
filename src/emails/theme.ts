
export type EmailTheme = {
  name: string;
  headerBg: string;
  headerTopBorder: string;
  accent: string;
  accentText: string;
  bodyBg: string;
  rowBg: string;
  rowAltBg: string;
  rowBorder: string;
  badgeBg: string;
  badgeText: string;
  noteBg: string;
  noteBorder: string;
  noteText: string;
  qrBg: string;
  qrBorder: string;
  footerText: string;
};

const THEMES: [EmailTheme, EmailTheme, EmailTheme] = [
  {
    name: "ember",
    headerBg: "#110b06",
    headerTopBorder: "#675033",
    accent: "#675033",
    accentText: "#FDF8CD",
    bodyBg: "#ffffff",
    rowBg: "#ffffff",
    rowAltBg: "#fdf9f3",
    rowBorder: "#e8ddd0",
    badgeBg: "#675033",
    badgeText: "#FDF8CD",
    noteBg: "#fdf9f3",
    noteBorder: "#675033",
    noteText: "#3d2e1a",
    qrBg: "#fdf9f3",
    qrBorder: "#e8ddd0",
    footerText: "#8a7060",
  },
  {
    name: "deep-teal",
    headerBg: "#232F2F",
    headerTopBorder: "#466269",
    accent: "#466269",
    accentText: "#FDF8CD",
    bodyBg: "#ffffff",
    rowBg: "#ffffff",
    rowAltBg: "#f2f6f6",
    rowBorder: "#d0dde0",
    badgeBg: "#232F2F",
    badgeText: "#FDF8CD",
    noteBg: "#f2f6f6",
    noteBorder: "#466269",
    noteText: "#1a2b2b",
    qrBg: "#f2f6f6",
    qrBorder: "#d0dde0",
    footerText: "#5a7478",
  },
  {
    name: "ember-teal",
    headerBg: "#1a1010",
    headerTopBorder: "#331C1D",
    accent: "#331C1D",
    accentText: "#FDF8CD",
    bodyBg: "#ffffff",
    rowBg: "#ffffff",
    rowAltBg: "#fdf5f5",
    rowBorder: "#e8d0d0",
    badgeBg: "#331C1D",
    badgeText: "#FDF8CD",
    noteBg: "#fdf5f5",
    noteBorder: "#331C1D",
    noteText: "#2a1010",
    qrBg: "#fdf5f5",
    qrBorder: "#e8d0d0",
    footerText: "#7a5050",
  },
];

export function getThemeForDate(date: Date): EmailTheme {
  return THEMES[date.getDate() % 3];
}

export const GOLD_LOGO_URL =
  "https://res.cloudinary.com/duskgvnh4/image/upload/ar_1:1,c_crop,g_north_west/gold_peslvq.png";