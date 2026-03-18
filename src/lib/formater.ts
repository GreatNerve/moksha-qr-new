import { parse, format } from "date-fns";

export function formatDateIndian(d?: string | Date | null): string {
  if (!d) return "";
  const dt = typeof d === "string" ? new Date(d) : d;
  if (!dt || isNaN(dt.getTime())) {
    return d as string;
  }
  return format(dt, "dd-MM-yyyy");
}

export function formatDateTimeIndian(d?: string | Date | null): string {
  if (!d) return "";
  const dt = typeof d === "string" ? new Date(d) : d;
  if (!dt || isNaN(dt.getTime())) return d as string;
  return format(dt, "dd-MM-yyyy, h:mm a");
}

export function convertToAmPm(timeStr: string): string {
  if (timeStr.includes("-")) {
    const [startTime, endTime] = timeStr.split("-").map((t) => t.trim());
    const startAmPm = convertToAmPm(startTime);
    const endAmPm = convertToAmPm(endTime);
    return `${startAmPm} - ${endAmPm}`;
  }
  const date = parse(timeStr, "HH:mm", new Date());
  return format(date, "hh:mm a");
}
