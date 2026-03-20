import { format } from "date-fns";
import { getThemeForDate, type EmailTheme } from "./theme";

const LOGO_URL =
  "https://res.cloudinary.com/duskgvnh4/image/upload/v1774012140/moksha_logo_hero_c7cxkh.png";

export interface QrPassEmailData {
  name: string;
  email: string;
  rollNo?: string | null;
  departmentName?: string | null;
  validDate: Date;
  hasPhoto: boolean;
  goldLogoUrl: string;
}

export function buildQrPassEmail(data: QrPassEmailData): { subject: string; html: string } {
  const theme = getThemeForDate(data.validDate);
  const validDateStr = format(data.validDate, "d MMMM yyyy");
  const dayLabel = format(data.validDate, "EEEE");

  return {
    subject: `Moksha 2026 — Your Entry Pass · ${validDateStr}`,
    html: buildHtml({ ...data, validDateStr, dayLabel, theme }),
  };
}

function buildHtml({
  name,
  email,
  rollNo,
  departmentName,
  validDateStr,
  dayLabel,
  hasPhoto,
  theme,
  goldLogoUrl,
}: QrPassEmailData & {
  validDateStr: string;
  dayLabel: string;
  theme: EmailTheme;
}): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<meta name="color-scheme" content="light"/>
<title>Moksha 2026 — Entry Pass</title>
</head>
<body style="margin:0;padding:0;background:#f0ece6;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f0ece6;padding:40px 16px;">
<tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:540px;">

  <tr><td style="background:#ffffff;border-radius:4px;overflow:hidden;border-top:4px solid ${theme.headerTopBorder};box-shadow:0 2px 16px rgba(0,0,0,0.10);">

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="background:${theme.headerBg};padding:32px 32px 24px;text-align:center;">
          <img src="${LOGO_URL}" alt="Moksha 2026" width="220" style="display:block;margin:0 auto 20px;width:220px;height:auto;max-width:100%;"/>
          <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
            <tr>
              <td style="background:${theme.accent};border-radius:2px;padding:6px 20px;">
                <span style="font-size:10px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:${theme.accentText};">Entry Pass</span>
              </td>
            </tr>
          </table>
          <p style="margin:14px 0 0;font-size:13px;color:rgba(253,248,205,0.55);letter-spacing:0.03em;">${dayLabel}, ${validDateStr}</p>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding:28px 32px 20px;text-align:center;border-bottom:1px solid ${theme.rowBorder};">
          ${hasPhoto
            ? `<img src="cid:selfie_photo" alt="${name}" width="90" height="90" style="display:block;margin:0 auto 14px;width:90px;height:90px;border-radius:50%;object-fit:cover;border:3px solid ${theme.accent};"/>`
            : `<table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto 14px;"><tr><td width="90" height="90" style="width:90px;height:90px;border-radius:50%;background:${theme.headerBg};border:3px solid ${theme.accent};text-align:center;vertical-align:middle;font-size:32px;font-weight:700;color:${theme.accentText};line-height:90px;">${name.charAt(0).toUpperCase()}</td></tr></table>`
          }
          <p style="margin:0 0 4px;font-size:20px;font-weight:700;color:#1a1008;letter-spacing:-0.3px;">${name}</p>
          <p style="margin:0;font-size:12px;color:#7a6a58;">${email}</p>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding:20px 32px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${theme.rowBorder};border-radius:4px;overflow:hidden;">
            ${rollNo ? `<tr style="background:${theme.rowAltBg};">
              <td style="padding:10px 14px;font-size:11px;color:#7a6a58;letter-spacing:0.05em;text-transform:uppercase;width:38%;border-bottom:1px solid ${theme.rowBorder};border-right:1px solid ${theme.rowBorder};">Roll No.</td>
              <td style="padding:10px 14px;font-size:13px;font-weight:600;color:#1a1008;border-bottom:1px solid ${theme.rowBorder};">${rollNo}</td>
            </tr>` : ""}
            ${departmentName ? `<tr style="background:${theme.rowBg};">
              <td style="padding:10px 14px;font-size:11px;color:#7a6a58;letter-spacing:0.05em;text-transform:uppercase;border-bottom:1px solid ${theme.rowBorder};border-right:1px solid ${theme.rowBorder};">Department</td>
              <td style="padding:10px 14px;font-size:13px;font-weight:600;color:#1a1008;border-bottom:1px solid ${theme.rowBorder};">${departmentName}</td>
            </tr>` : ""}
            <tr style="background:${theme.rowAltBg};">
              <td style="padding:10px 14px;font-size:11px;color:#7a6a58;letter-spacing:0.05em;text-transform:uppercase;border-right:1px solid ${theme.rowBorder};">Valid Date</td>
              <td style="padding:10px 14px;font-size:13px;font-weight:700;color:${theme.accent};">${validDateStr}</td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding:0 32px 20px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr>
              <td style="background:${theme.noteBg};border-left:3px solid ${theme.noteBorder};padding:12px 16px;font-size:12px;color:${theme.noteText};line-height:1.65;border-radius:0 3px 3px 0;">
                Present this QR code at the entry gate on <strong>${validDateStr}</strong>. This pass is valid for <strong>one-time use only</strong> and is non-transferable.
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding:0 32px 32px;text-align:center;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${theme.headerBg};border:2px solid ${theme.headerTopBorder};border-radius:6px;">
            <tr>
              <td style="padding:24px 16px 16px;text-align:center;">
                <p style="margin:0 0 16px;font-size:10px;letter-spacing:0.25em;text-transform:uppercase;color:rgba(253,248,205,0.4);">Show at Entry Gate</p>
                <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
                  <tr>
                    <td style="background:#FDF9F3;padding:10px;border-radius:4px;border:1px solid ${theme.headerTopBorder};line-height:0;font-size:0;">
                      <img src="cid:qr_code" alt="Entry QR Code" width="200" height="200" style="display:block;width:200px;height:200px;border:0;outline:0;"/>
                    </td>
                  </tr>
                </table>
              </td>
            </tr>
            <tr>
              <td style="padding:10px 16px;text-align:center;">
                <img src="${goldLogoUrl}" alt="Moksha" width="30" height="30" style="display:inline-block;width:30px;height:30px;border-radius:50%;vertical-align:middle;margin-right:8px;border:1px solid ${theme.headerTopBorder};"/>
                <span style="font-size:10px;color:rgba(253,248,205,0.4);letter-spacing:0.1em;vertical-align:middle;text-transform:uppercase;">Moksha 2026</span>
              </td>
            </tr>
            <tr>
              <td style="padding:0 16px 18px;text-align:center;">
                <p style="margin:0;font-size:10px;color:rgba(253,248,205,0.22);letter-spacing:0.04em;">One-time use · Non-transferable</p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="background:${theme.headerBg};padding:14px 32px;text-align:center;border-top:1px solid ${theme.accent}22;">
          <p style="margin:0;font-size:11px;color:rgba(253,248,205,0.35);letter-spacing:0.04em;">Moksha 2026 · Cultural Festival · Automated email — do not reply</p>
        </td>
      </tr>
    </table>

  </td></tr>

</table>
</td></tr>
</table>

</body>
</html>`;
}