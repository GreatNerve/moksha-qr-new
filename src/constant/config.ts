export const COOL_DOWN_SECONDS = 5;
export const BASE_URL = process.env.BASE_URL || "http://localhost:3000";

export const LOGO_URL =
  "https://res.cloudinary.com/duskgvnh4/image/upload/v1774012140/moksha_logo_hero_c7cxkh.png";

export const isVipMode = process.env.NEXT_PUBLIC_VIP_MODE === "true";

export const ApplicationName = isVipMode ? "Moksha VIP" : "Moksha";
