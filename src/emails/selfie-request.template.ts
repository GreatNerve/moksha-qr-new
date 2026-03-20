import { format } from "date-fns";
import { getThemeForDate, type EmailTheme } from "./theme";

const LOGO_URL =
  "https://res.cloudinary.com/duskgvnh4/image/upload/v1774012140/moksha_logo_hero_c7cxkh.png";

export interface SelfieRequestEmailData {
  name: string;
  selfieUrl: string;
  validDate: Date;
}

export function buildSelfieRequestEmail(data: SelfieRequestEmailData): { subject: string; html: string } {
  const theme = getThemeForDate(data.validDate);
  const validDateStr = format(data.validDate, "d MMMM yyyy");

  return {
    subject: `Moksha 2026 — Upload Your Photo for ${validDateStr}`,
    html: buildHtml({ ...data, validDateStr, theme }),
  };
}

function buildHtml({
  name,
  selfieUrl,
  validDateStr,
  theme,
}: SelfieRequestEmailData & { validDateStr: string; theme: EmailTheme }): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<meta name="color-scheme" content="light"/>
<title>Upload Your Photo — Moksha 2026</title>
</head>
<body style="margin:0;padding:0;background:#f0ece6;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;-webkit-font-smoothing:antialiased;">

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:#f0ece6;padding:40px 16px;">
<tr><td align="center">
<table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;">

  <!-- CARD -->
  <tr><td style="
    background:#ffffff;
    border-radius:4px;
    overflow:hidden;
    border-top:4px solid ${theme.headerTopBorder};
    box-shadow:0 2px 16px rgba(0,0,0,0.10);
  ">

    <!-- HEADER with logo -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="background:${theme.headerBg};padding:32px 32px 24px;text-align:center;">
          <img
            src="${LOGO_URL}"
            alt="Moksha 2026"
            width="200"
            style="display:block;margin:0 auto 18px;width:200px;height:auto;max-width:100%;"
          />
          <p style="margin:0;font-size:11px;letter-spacing:0.2em;text-transform:uppercase;color:rgba(253,248,205,0.5);">
            Action Required
          </p>
        </td>
      </tr>
    </table>

    <!-- BODY -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding:32px 36px 12px;">
          <p style="margin:0 0 10px;font-size:17px;font-weight:700;color:#1a1008;">Hi ${name},</p>
          <p style="margin:0 0 16px;font-size:14px;color:#52493e;line-height:1.65;">
            You have been issued a QR entry pass for <strong style="color:#1a1008;">Moksha 2026</strong>
            valid on <strong style="color:${theme.accent};">${validDateStr}</strong>.
          </p>
          <p style="margin:0 0 28px;font-size:14px;color:#52493e;line-height:1.65;">
            Please upload a clear photo of yourself to receive your QR entry pass by email.
          </p>
        </td>
      </tr>
    </table>

    <!-- CTA BUTTON -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding:0 36px 28px;text-align:center;">
          <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
            <tr>
              <td style="background:${theme.headerBg};border-radius:3px;border:1px solid ${theme.headerTopBorder};">
                <a href="${selfieUrl}" style="
                  display:inline-block;
                  padding:14px 36px;
                  font-size:13px;
                  font-weight:700;
                  letter-spacing:0.1em;
                  text-transform:uppercase;
                  color:${theme.accentText};
                  text-decoration:none;
                ">Upload My Photo →</a>
              </td>
            </tr>
          </table>
          <p style="margin:16px 0 0;font-size:11px;color:#a09080;line-height:1.5;">
            This link is personal and unique to you.<br/>Do not share it with others.
          </p>
        </td>
      </tr>
    </table>

    <!-- DIVIDER -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr><td style="padding:0 36px;">
        <div style="height:1px;background:${theme.rowBorder};"></div>
      </td></tr>
    </table>

    <!-- FOOTER INSIDE CARD -->
    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="background:${theme.headerBg};padding:14px 32px;text-align:center;border-top:1px solid ${theme.accent}22;">
          <p style="margin:0;font-size:11px;color:rgba(253,248,205,0.35);letter-spacing:0.04em;">
            Moksha 2026 · Cultural Festival · Automated email — do not reply
          </p>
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