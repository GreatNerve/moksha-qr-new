export const FACE_DETECTION_ENABLED = false;

export const BTN_GRADIENT = "linear-gradient(135deg, #331C1D 0%, #675033 50%, #466269 100%)";
export const BTN_CLIP = "polygon(0 0, calc(100% - 14px) 0, 100% 14px, 100% 100%, 14px 100%, 0 calc(100% - 14px))";
export const BTN_CLIP_SM = "polygon(0 0, calc(100% - 10px) 0, 100% 10px, 100% 100%, 10px 100%, 0 calc(100% - 10px))";
export const CREAM = "#FDF8CD";
export const CREAM_DIM = "rgba(253,248,205,0.5)";
export const EMBER = "#c47a82";
export const CARD_BG = "linear-gradient(155deg, #1e1108 0%, #160d07 55%, #120c06 100%)";
export const CARD_BORDER = "rgba(103,80,51,0.4)";

export type Stage = "idle" | "camera" | "capturing" | "preview" | "uploading" | "done";
export type PermissionState = "unknown" | "granted" | "denied" | "unavailable" | "needs_https";