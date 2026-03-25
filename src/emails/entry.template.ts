import { format } from "date-fns";

export const LOGO_URL = "https://res.cloudinary.com/duskgvnh4/image/upload/v1774430061/MOKSHA_ILU_LOGO_FOR_WHITE_BACKGROUND_ikfqbf.png";
export const VENUE_MAP_URL = "https://res.cloudinary.com/duskgvnh4/image/upload/f_auto,q_auto,w_600/v1774463036/moksha_map_qjzptv.png";

export interface EntryEmailData {
    name: string;
    email: string;
    rollNo?: string | null;
    departmentName?: string | null;
    validDate: Date;
}

export interface EntryEmailInlineData extends EntryEmailData {
    qrToken: string;
    qrDarkColor?: string;
    qrLightColor?: string;
}

function stripHash(hex: string): string {
    return hex.startsWith("#") ? hex.slice(1) : hex;
}

function buildQrImageUrl(qrToken: string, darkColor?: string, lightColor?: string): string {
    const encoded = encodeURIComponent(qrToken);
    const dark = stripHash(darkColor ?? "1A1208");
    const light = stripHash(lightColor ?? "F5F0E4");
    return `https://api.qrserver.com/v1/create-qr-code/?size=200x200&ecc=H&color=${dark}&bgcolor=${light}&data=${encoded}`;
}

export function buildEntryEmail(data: EntryEmailData): { subject: string; html: string } {
    const validDateStr = format(data.validDate, "d MMMM yyyy");
    const dayLabel = format(data.validDate, "EEEE");
    const subject = `Moksha 2026 — QR Entry Pass · ${validDateStr}`;

    const parchment     = "#E8DFC8";
    const parchmentDark = "#D6C9A8";
    const parchmentDeep = "#C8B88A";
    const ink           = "#1A1208";
    const inkMid        = "#3A2E1A";
    const inkLight      = "#6B5A3E";
    const border        = "#8A7248";
    const borderLight   = "#B09A6A";
    const white         = "#F5F0E4";

    return {
        subject,
        html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>Moksha 2026 — Entry Pass</title>
</head>
<body style="margin:0;padding:0;background:${parchmentDark};font-family:Georgia,'Times New Roman',serif;color:${ink};-webkit-font-smoothing:antialiased;">

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${parchmentDark};padding:32px 12px 48px;">
  <tr>
    <td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;">

        <tr>
          <td style="text-align:center;padding:0 0 20px;">
            <img src="${LOGO_URL}" alt="Moksha 2026" width="170" style="display:block;margin:0 auto;width:170px;height:auto;max-width:100%;"/>
          </td>
        </tr>

        <tr>
          <td style="padding:0;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0"
              style="background:${parchment};border:2px solid ${border};border-radius:2px;box-shadow:0 4px 24px rgba(26,18,8,0.18),inset 0 0 60px rgba(200,184,138,0.3);">

              <tr>
                <td style="padding:6px 6px 0;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${borderLight};">
                    <tr><td style="height:4px;background:${parchment};"></td></tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:22px 32px 18px;text-align:center;border-bottom:1px solid ${parchmentDeep};">
                  <p style="margin:0 0 2px;font-size:10px;letter-spacing:0.26em;text-transform:uppercase;color:${inkLight};font-family:Arial,Helvetica,sans-serif;font-weight:700;">NSUT Annual Cultural Fest · 2026</p>
                  <h1 style="margin:6px 0 4px;font-size:30px;font-weight:700;color:${ink};letter-spacing:0.02em;font-family:Georgia,serif;text-transform:uppercase;">Entry Pass</h1>
                  <table cellpadding="0" cellspacing="0" border="0" style="margin:8px auto 0;">
                    <tr>
                      <td style="padding:0 10px;font-size:10px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;letter-spacing:0.12em;text-transform:uppercase;">${dayLabel}</td>
                      <td style="font-size:14px;color:${border};">&#9670;</td>
                      <td style="padding:0 10px;font-size:10px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;letter-spacing:0.12em;text-transform:uppercase;">${validDateStr}</td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:26px 32px 8px;text-align:center;">
                  <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
                    <tr>
                      <td style="border:2px solid ${border};padding:3px;background:${white};box-shadow:0 2px 12px rgba(26,18,8,0.15);">
                        <img src="cid:qr_code" alt="Entry QR Code" width="186" height="186" style="display:block;width:186px;height:186px;border:0;outline:0;"/>
                      </td>
                    </tr>
                  </table>
                  <p style="margin:12px 0 0;font-size:10px;color:${inkLight};letter-spacing:0.14em;font-family:Arial,Helvetica,sans-serif;text-transform:uppercase;">One-time use &nbsp;&#9670;&nbsp; Non-transferable</p>
                </td>
              </tr>

              <tr>
                <td style="padding:20px 32px 0;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${parchmentDeep};">
                    <tr>
                      <td style="background:${parchmentDark};padding:8px 16px;border-bottom:1px solid ${parchmentDeep};">
                        <p style="margin:0;font-size:9px;letter-spacing:0.22em;color:${inkMid};font-family:Arial,Helvetica,sans-serif;font-weight:700;text-transform:uppercase;">Attendee Details</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:14px 16px;">
                        <table width="100%" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td style="padding:4px 0;font-size:12px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;width:96px;vertical-align:top;">Name</td>
                            <td style="padding:4px 0;font-size:12px;color:${ink};font-family:Arial,Helvetica,sans-serif;font-weight:700;">${data.name}</td>
                          </tr>
                          <tr>
                            <td style="padding:4px 0;font-size:12px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;vertical-align:top;">Email</td>
                            <td style="padding:4px 0;font-size:12px;color:${ink};font-family:Arial,Helvetica,sans-serif;">${data.email}</td>
                          </tr>
                          ${data.rollNo ? `<tr>
                            <td style="padding:4px 0;font-size:12px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;vertical-align:top;">Roll No.</td>
                            <td style="padding:4px 0;font-size:12px;color:${ink};font-family:Arial,Helvetica,sans-serif;">${data.rollNo}</td>
                          </tr>` : ""}
                          ${data.departmentName ? `<tr>
                            <td style="padding:4px 0;font-size:12px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;vertical-align:top;">Department</td>
                            <td style="padding:4px 0;font-size:12px;color:${ink};font-family:Arial,Helvetica,sans-serif;">${data.departmentName}</td>
                          </tr>` : ""}
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:16px 32px 24px;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${parchmentDeep};">
                    <tr>
                      <td style="background:${parchmentDark};padding:8px 16px;border-bottom:1px solid ${parchmentDeep};">
                        <p style="margin:0;font-size:9px;letter-spacing:0.22em;color:${inkMid};font-family:Arial,Helvetica,sans-serif;font-weight:700;text-transform:uppercase;">Entry Guidelines</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:14px 16px 10px;">
                        <table cellpadding="0" cellspacing="0" border="0" width="100%">
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">University gates close strictly at <strong style="color:${ink};">4:00 PM</strong>. No entry permitted after this time.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;"><strong style="color:${ink};">Boys</strong> — Entry only via <strong style="color:${ink};">North Gate (Gate No. 2)</strong>.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;"><strong style="color:${ink};">Girls</strong> — Entry only via <strong style="color:${ink};">Main Gate (Gate No. 1)</strong>.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">A <strong style="color:${ink};">valid college ID or government photo ID</strong> is mandatory for entry.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">Only <strong style="color:${ink};">sling bags or fanny packs</strong> are allowed. No bigger bags permitted.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">Water bottles or any outside liquids are <strong style="color:${ink};">not permitted</strong>. Water is available inside NSUT premises.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;"><strong style="color:${ink};">Strictly prohibited:</strong> Alcohol, perfumes, deodorants, cigarettes, e-cigarettes, vapes, mouth fresheners, matchboxes, lighters, sanitisers &amp; tobacco products. <strong style="color:${ink};">No item will be returned after the fest.</strong></td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">Any student found with prohibited items will be <strong style="color:${ink};">immediately removed from the premises</strong>.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;"><strong style="color:${ink};">No vehicles</strong> outside the NSUT campus service lane. Use public transport. Nearest metro: <strong style="color:${ink};">Dwarka Mor</strong> (tickets via DMRC app).</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">Participants carrying <strong style="color:${ink};">props or laptop bags</strong> must enter before <strong style="color:${ink};">10:00 AM</strong>.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">Items <strong style="color:${ink};">confiscated during checking</strong> will <strong style="color:${ink};">not be returned</strong> after the fest under any circumstance.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">For incident reporting or assistance, visit the help desk at the entrance or check <strong style="color:${ink};">www.nsut.ac.in</strong>.</td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:16px 32px 0;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${parchmentDeep};">
                    <tr>
                      <td style="background:${parchmentDark};padding:8px 16px;border-bottom:1px solid ${parchmentDeep};">
                        <p style="margin:0;font-size:9px;letter-spacing:0.22em;color:${inkMid};font-family:Arial,Helvetica,sans-serif;font-weight:700;text-transform:uppercase;">Venue Map</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:12px 16px;text-align:center;">
                        <img src="${VENUE_MAP_URL}" alt="Moksha 2026 Venue Map" width="540" style="display:block;margin:0 auto;width:100%;max-width:540px;height:auto;border:0;outline:0;"/>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:16px 32px 0 32px;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${parchmentDeep};">
                    <tr><td style="height:1px;background:${parchmentDeep};font-size:0;line-height:0;">&nbsp;</td></tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:0 6px 6px;padding-top:16px;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${borderLight};">
                    <tr><td style="height:4px;background:${parchment};"></td></tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:14px 32px 22px;text-align:center;border-top:1px solid ${parchmentDeep};">
                  <p style="margin:0 0 5px;font-size:11px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;line-height:1.7;">This QR is for one-time use and is non-transferable.<br/>Present it at your designated gate along with a valid ID.</p>
                  <p style="margin:6px 0 4px;font-size:10px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;">Name: ${data.name} &nbsp;&#183;&nbsp; ${data.email}${data.rollNo ? ` &nbsp;&#183;&nbsp; Roll No: ${data.rollNo}` : ""}${data.departmentName ? ` &nbsp;&#183;&nbsp; ${data.departmentName}` : ""}</p>
                  <p style="margin:0;font-size:10px;color:${border};font-family:Arial,Helvetica,sans-serif;letter-spacing:0.1em;text-transform:uppercase;">Moksha 2026 &nbsp;&#9670;&nbsp; NSUT &nbsp;&#9670;&nbsp; Automated — do not reply</p>
                </td>
              </tr>

            </table>
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>

</body>
</html>`,
    };
}

export function buildEntryEmailInline(data: EntryEmailInlineData): { subject: string; html: string } {
    const validDateStr = format(data.validDate, "d MMMM yyyy");
    const dayLabel = format(data.validDate, "EEEE");
    const subject = `Moksha 2026 — QR Entry Pass · ${validDateStr}`;
    const qrImageUrl = buildQrImageUrl(data.qrToken, data.qrDarkColor, data.qrLightColor);

    const parchment     = "#E8DFC8";
    const parchmentDark = "#D6C9A8";
    const parchmentDeep = "#C8B88A";
    const ink           = "#1A1208";
    const inkMid        = "#3A2E1A";
    const inkLight      = "#6B5A3E";
    const border        = "#8A7248";
    const borderLight   = "#B09A6A";
    const white         = "#F5F0E4";

    return {
        subject,
        html: `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="UTF-8"/>
<meta name="viewport" content="width=device-width,initial-scale=1.0"/>
<title>Moksha 2026 — Entry Pass</title>
</head>
<body style="margin:0;padding:0;background:${parchmentDark};font-family:Georgia,'Times New Roman',serif;color:${ink};-webkit-font-smoothing:antialiased;">

<table width="100%" cellpadding="0" cellspacing="0" border="0" style="background:${parchmentDark};padding:32px 12px 48px;">
  <tr>
    <td align="center">
      <table width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:620px;">

        <tr>
          <td style="text-align:center;padding:0 0 20px;">
            <img src="${LOGO_URL}" alt="Moksha 2026" width="170" style="display:block;margin:0 auto;width:170px;height:auto;max-width:100%;"/>
          </td>
        </tr>

        <tr>
          <td style="padding:0;">
            <table width="100%" cellpadding="0" cellspacing="0" border="0"
              style="background:${parchment};border:2px solid ${border};border-radius:2px;box-shadow:0 4px 24px rgba(26,18,8,0.18),inset 0 0 60px rgba(200,184,138,0.3);">

              <tr>
                <td style="padding:6px 6px 0;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${borderLight};">
                    <tr><td style="height:4px;background:${parchment};"></td></tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:22px 32px 18px;text-align:center;border-bottom:1px solid ${parchmentDeep};">
                  <p style="margin:0 0 2px;font-size:10px;letter-spacing:0.26em;text-transform:uppercase;color:${inkLight};font-family:Arial,Helvetica,sans-serif;font-weight:700;">NSUT Annual Cultural Fest · 2026</p>
                  <h1 style="margin:6px 0 4px;font-size:30px;font-weight:700;color:${ink};letter-spacing:0.02em;font-family:Georgia,serif;text-transform:uppercase;">Entry Pass</h1>
                  <table cellpadding="0" cellspacing="0" border="0" style="margin:8px auto 0;">
                    <tr>
                      <td style="padding:0 10px;font-size:10px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;letter-spacing:0.12em;text-transform:uppercase;">${dayLabel}</td>
                      <td style="font-size:14px;color:${border};">&#9670;</td>
                      <td style="padding:0 10px;font-size:10px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;letter-spacing:0.12em;text-transform:uppercase;">${validDateStr}</td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:26px 32px 8px;text-align:center;">
                  <table cellpadding="0" cellspacing="0" border="0" style="margin:0 auto;">
                    <tr>
                      <td style="border:2px solid ${border};padding:3px;background:${white};box-shadow:0 2px 12px rgba(26,18,8,0.15);">
                        <img src="${qrImageUrl}" alt="Entry QR Code" width="186" height="186" style="display:block;width:186px;height:186px;border:0;outline:0;"/>
                      </td>
                    </tr>
                  </table>
                  <p style="margin:12px 0 0;font-size:10px;color:${inkLight};letter-spacing:0.14em;font-family:Arial,Helvetica,sans-serif;text-transform:uppercase;">One-time use &nbsp;&#9670;&nbsp; Non-transferable</p>
                </td>
              </tr>

              <tr>
                <td style="padding:20px 32px 0;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${parchmentDeep};">
                    <tr>
                      <td style="background:${parchmentDark};padding:8px 16px;border-bottom:1px solid ${parchmentDeep};">
                        <p style="margin:0;font-size:9px;letter-spacing:0.22em;color:${inkMid};font-family:Arial,Helvetica,sans-serif;font-weight:700;text-transform:uppercase;">Attendee Details</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:14px 16px;">
                        <table width="100%" cellpadding="0" cellspacing="0" border="0">
                          <tr>
                            <td style="padding:4px 0;font-size:12px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;width:96px;vertical-align:top;">Name</td>
                            <td style="padding:4px 0;font-size:12px;color:${ink};font-family:Arial,Helvetica,sans-serif;font-weight:700;">${data.name}</td>
                          </tr>
                          <tr>
                            <td style="padding:4px 0;font-size:12px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;vertical-align:top;">Email</td>
                            <td style="padding:4px 0;font-size:12px;color:${ink};font-family:Arial,Helvetica,sans-serif;">${data.email}</td>
                          </tr>
                          ${data.rollNo ? `<tr>
                            <td style="padding:4px 0;font-size:12px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;vertical-align:top;">Roll No.</td>
                            <td style="padding:4px 0;font-size:12px;color:${ink};font-family:Arial,Helvetica,sans-serif;">${data.rollNo}</td>
                          </tr>` : ""}
                          ${data.departmentName ? `<tr>
                            <td style="padding:4px 0;font-size:12px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;vertical-align:top;">Department</td>
                            <td style="padding:4px 0;font-size:12px;color:${ink};font-family:Arial,Helvetica,sans-serif;">${data.departmentName}</td>
                          </tr>` : ""}
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:16px 32px 24px;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${parchmentDeep};">
                    <tr>
                      <td style="background:${parchmentDark};padding:8px 16px;border-bottom:1px solid ${parchmentDeep};">
                        <p style="margin:0;font-size:9px;letter-spacing:0.22em;color:${inkMid};font-family:Arial,Helvetica,sans-serif;font-weight:700;text-transform:uppercase;">Entry Guidelines</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:14px 16px 10px;">
                        <table cellpadding="0" cellspacing="0" border="0" width="100%">
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">University gates close strictly at <strong style="color:${ink};">4:00 PM</strong>. No entry permitted after this time.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;"><strong style="color:${ink};">Boys</strong> — Entry only via <strong style="color:${ink};">North Gate (Gate No. 2)</strong>.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;"><strong style="color:${ink};">Girls</strong> — Entry only via <strong style="color:${ink};">Main Gate (Gate No. 1)</strong>.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">A <strong style="color:${ink};">valid college ID or government photo ID</strong> is mandatory for entry.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">Only <strong style="color:${ink};">sling bags or fanny packs</strong> are allowed. No bigger bags permitted.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">Water bottles or any outside liquids are <strong style="color:${ink};">not permitted</strong>. Water is available inside NSUT premises.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;"><strong style="color:${ink};">Strictly prohibited:</strong> Alcohol, perfumes, deodorants, cigarettes, e-cigarettes, vapes, mouth fresheners, matchboxes, lighters, sanitisers &amp; tobacco products. <strong style="color:${ink};">No item will be returned after the fest.</strong></td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">Any student found with prohibited items will be <strong style="color:${ink};">immediately removed from the premises</strong>.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;"><strong style="color:${ink};">No vehicles</strong> outside the NSUT campus service lane. Use public transport. Nearest metro: <strong style="color:${ink};">Dwarka Mor</strong> (tickets via DMRC app).</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">Participants carrying <strong style="color:${ink};">props or laptop bags</strong> must enter before <strong style="color:${ink};">10:00 AM</strong>.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">Items <strong style="color:${ink};">confiscated during checking</strong> will <strong style="color:${ink};">not be returned</strong> after the fest under any circumstance.</td>
                          </tr>
                          <tr>
                            <td style="padding:5px 0;vertical-align:top;width:16px;font-size:14px;color:${border};line-height:1.4;">&#8226;</td>
                            <td style="padding:5px 0;font-size:12.5px;color:${inkMid};font-family:Arial,Helvetica,sans-serif;line-height:1.6;">For incident reporting or assistance, visit the help desk at the entrance or check <strong style="color:${ink};">www.nsut.ac.in</strong>.</td>
                          </tr>
                        </table>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:16px 32px 0;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${parchmentDeep};">
                    <tr>
                      <td style="background:${parchmentDark};padding:8px 16px;border-bottom:1px solid ${parchmentDeep};">
                        <p style="margin:0;font-size:9px;letter-spacing:0.22em;color:${inkMid};font-family:Arial,Helvetica,sans-serif;font-weight:700;text-transform:uppercase;">Venue Map</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding:12px 16px;text-align:center;">
                        <img src="${VENUE_MAP_URL}" alt="Moksha 2026 Venue Map" width="540" style="display:block;margin:0 auto;width:100%;max-width:540px;height:auto;border:0;outline:0;"/>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:0 6px 6px;padding-top:16px;">
                  <table width="100%" cellpadding="0" cellspacing="0" border="0" style="border:1px solid ${borderLight};">
                    <tr><td style="height:4px;background:${parchment};"></td></tr>
                  </table>
                </td>
              </tr>

              <tr>
                <td style="padding:14px 32px 22px;text-align:center;border-top:1px solid ${parchmentDeep};">
                  <p style="margin:0 0 5px;font-size:11px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;line-height:1.7;">This QR is for one-time use and is non-transferable.<br/>Present it at your designated gate along with a valid ID.</p>
                  <p style="margin:6px 0 4px;font-size:10px;color:${inkLight};font-family:Arial,Helvetica,sans-serif;">Name: ${data.name} &nbsp;&#183;&nbsp; ${data.email}${data.rollNo ? ` &nbsp;&#183;&nbsp; Roll No: ${data.rollNo}` : ""}${data.departmentName ? ` &nbsp;&#183;&nbsp; ${data.departmentName}` : ""}</p>
                  <p style="margin:0;font-size:10px;color:${border};font-family:Arial,Helvetica,sans-serif;letter-spacing:0.1em;text-transform:uppercase;">Moksha 2026 &nbsp;&#9670;&nbsp; NSUT &nbsp;&#9670;&nbsp; Automated — do not reply</p>
                </td>
              </tr>

            </table>
          </td>
        </tr>

      </table>
    </td>
  </tr>
</table>

</body>
</html>`,
    };
}