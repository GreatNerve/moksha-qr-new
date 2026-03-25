import { format } from "date-fns";
import { getThemeForDate, type EmailTheme } from "./theme";

const LOGO_URL =
  "https://res.cloudinary.com/duskgvnh4/image/upload/v1774012140/moksha_logo_hero_c7cxkh.png";

export interface SelfieRequestEmailData {
  name: string;
  selfieUrl: string;
  validDate: Date;
}

export function buildSelfieRequestEmail(
  data: SelfieRequestEmailData
): { subject: string; html: string } {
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
}: SelfieRequestEmailData & {
  validDateStr: string;
  theme: EmailTheme;
}): string {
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

  <tr><td style="background:${theme.bodyBg};border-radius:4px;overflow:hidden;border-top:4px solid ${theme.headerTopBorder};box-shadow:0 2px 16px rgba(0,0,0,0.10);">

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="background:${theme.headerBg};padding:32px 32px 26px;text-align:center;">
          <img src="${LOGO_URL}" alt="Moksha 2026" width="200" style="display:block;margin:0 auto 20px;width:200px;height:auto;max-width:100%;"/>
          <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
            <tr>
              <td style="border:1px solid ${theme.headerTopBorder};border-radius:2px;padding:5px 16px;">
                <span style="font-size:9px;font-weight:700;letter-spacing:0.26em;text-transform:uppercase;color:${theme.accentText};opacity:0.6;">Action Required</span>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding:30px 36px 8px;">
          <p style="margin:0 0 10px;font-size:18px;font-weight:700;color:#1a1008;letter-spacing:-0.2px;">Hi ${name},</p>
          <p style="margin:0 0 14px;font-size:13.5px;color:#52493e;line-height:1.7;">
            You have been issued a <strong style="color:#1a1008;">VIP QR entry pass</strong> for Moksha 2026,
            valid on <strong style="color:${theme.accent};">${validDateStr}</strong>.
          </p>
          <p style="margin:0 0 26px;font-size:13.5px;color:#52493e;line-height:1.7;">
            Please upload a clear, front-facing photo of yourself. Your VIP entry QR will be sent to you after your photo is verified.
          </p>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding:0 36px 28px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0"
            style="background:${theme.noteBg};border:1px solid ${theme.rowBorder};border-left:3px solid ${theme.noteBorder};border-radius:0 3px 3px 0;">
            <tr>
              <td style="padding:13px 16px 5px;">
                <p style="margin:0;font-size:10px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:${theme.accent};">
                  &#9888;&nbsp; Deadline &mdash; 2:00 PM
                </p>
              </td>
            </tr>
            <tr>
              <td style="padding:5px 16px 13px;">
                <p style="margin:0;font-size:13px;color:${theme.noteText};line-height:1.65;">
                  Your photo must be uploaded before <strong style="color:#1a1008;">2:00 PM</strong> on ${validDateStr}
                  to be eligible for your VIP entry QR. If the deadline is missed,
                  <strong style="color:#1a1008;">no VIP QR will be issued</strong> and entry cannot be guaranteed.
                </p>
              </td>
            </tr>
          </table>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding:0 36px 32px;text-align:center;">
          <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
            <tr>
              <td style="background:${theme.headerBg};border-radius:3px;border:1px solid ${theme.headerTopBorder};">
                <a href="${selfieUrl}"
                  style="display:inline-block;padding:14px 40px;font-size:11px;font-weight:700;letter-spacing:0.2em;text-transform:uppercase;color:${theme.accentText};text-decoration:none;">
                  Upload My Photo &rarr;
                </a>
              </td>
            </tr>
          </table>
          <p style="margin:14px 0 0;font-size:11px;color:${theme.footerText};line-height:1.55;">
            This link is personal and unique to you.<br/>Do not share it with others.
          </p>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="padding:0 36px;">
          <table width="100%" cellpadding="0" cellspacing="0" border="0">
            <tr><td style="height:1px;background:${theme.rowBorder};font-size:0;line-height:0;">&nbsp;</td></tr>
          </table>
        </td>
      </tr>
    </table>

    <table width="100%" cellpadding="0" cellspacing="0" border="0">
      <tr>
        <td style="background:${theme.headerBg};padding:14px 32px;text-align:center;">
          <p style="margin:0;font-size:11px;color:${theme.footerText};letter-spacing:0.05em;">
            Moksha 2026 &nbsp;&middot;&nbsp; Automated email &mdash; do not reply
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