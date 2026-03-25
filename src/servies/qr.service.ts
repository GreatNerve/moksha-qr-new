"use server";

import { isVipMode } from "@/constant/config";
import { buildEntryEmailInline } from "@/emails/entry.template";
import { buildSelfieRequestEmail } from "@/emails/selfie-request.template";
import { getThemeForDate } from "@/emails/theme";
import { buildQrPassEmail } from "@/emails/vip-qr-pass.template";
import { compressSelfie } from "@/lib/photo-utils";
import { createQrTokenFromEntryId, createSelfieToken, verifySelfieToken } from "@/lib/qr-token";
import { prisma } from "@/servies/db.service";
import { MailService } from "@/servies/mail.service";
import { QrEntryStatus } from "@prisma/client";
import { endOfDay, format, isSameDay, startOfDay } from "date-fns";
import { readFileSync } from "fs";
import { join } from "path";
import QRCode from "qrcode";
import sharp from "sharp";

const mail = MailService.getInstance();
const BASE_URL = process.env.NEXT_PUBLIC_BASE_URL ?? "http://localhost:3000";
const QR_SIZE = 400;
const QR_LOGO_SIZE = 72;
const QR_LOGO_PADDING = 6;

let cachedLogoBuffer: Buffer | null = null;

function getLogoBuffer(): Buffer {
  if (!cachedLogoBuffer) {
    cachedLogoBuffer = readFileSync(join(process.cwd(), "public", isVipMode ? "gold.png" : "logo.png"));
  }
  return cachedLogoBuffer;
}

async function buildQrImageBuffer(qrToken: string, validDate: Date): Promise<Buffer> {
  const theme = getThemeForDate(validDate);

  const qrPng = await QRCode.toBuffer(qrToken, {
    type: "png",
    width: QR_SIZE,
    margin: 2,
    errorCorrectionLevel: "H",
    color: { dark: theme.noteText, light: theme.qrBg },
  });

  try {
    const logoBuffer = getLogoBuffer();

    const logoResized = await sharp(logoBuffer)
      .resize(QR_LOGO_SIZE, QR_LOGO_SIZE, { fit: "contain", background: { r: 0, g: 0, b: 0, alpha: 0 } })
      .png()
      .toBuffer();

    const logoWithBg = await sharp({
      create: {
        width: QR_LOGO_SIZE + QR_LOGO_PADDING * 2,
        height: QR_LOGO_SIZE + QR_LOGO_PADDING * 2,
        channels: 4,
        background: { r: 253, g: 248, b: 205, alpha: 1 },
      },
    })
      .composite([{ input: logoResized, gravity: "center" }])
      .png()
      .toBuffer();

    const offset = Math.round((QR_SIZE - QR_LOGO_SIZE - QR_LOGO_PADDING * 2) / 2);

    return await sharp(qrPng)
      .composite([{ input: logoWithBg, left: offset, top: offset }])
      .png()
      .toBuffer();
  } catch {
    return qrPng;
  }
}

async function resolveDepartmentsBatch(
  deptSpecs: Array<{ id?: string; name?: string; code?: string }>
): Promise<Record<string, { id?: string; name?: string }>> {
  if (!deptSpecs.length) return {};

  const uniqueSpecs = Array.from(
    new Map(deptSpecs.map((s) => [JSON.stringify(s), s])).values()
  );

  const ids = uniqueSpecs.filter((s) => s.id).map((s) => s.id!);
  const codes = uniqueSpecs.filter((s) => s.code).map((s) => s.code!.toUpperCase());
  const names = uniqueSpecs.filter((s) => s.name).map((s) => s.name!);

  const results = await Promise.all([
    ids.length ? prisma.department.findMany({ where: { id: { in: ids } } }) : Promise.resolve([]),
    codes.length ? prisma.department.findMany({ where: { code: { in: codes } } }) : Promise.resolve([]),
    names.length ? prisma.department.findMany({ where: { name: { in: names } } }) : Promise.resolve([]),
  ]);

  const deptMap: Record<string, { id?: string; name?: string }> = {};
  const allDepts = [...results[0], ...results[1], ...results[2]];
  const deptByCode = new Map(allDepts.map((d) => [d.code, d]));
  const deptByName = new Map(allDepts.map((d) => [d.name.toLowerCase(), d]));

  for (const spec of uniqueSpecs) {
    const key = JSON.stringify(spec);
    if (spec.id) {
      const found = allDepts.find((d) => d.id === spec.id);
      if (found) deptMap[key] = { id: found.id, name: found.name };
      else deptMap[key] = { id: undefined, name: spec.name };
    } else if (spec.code) {
      const found = deptByCode.get(spec.code.toUpperCase());
      if (found) deptMap[key] = { id: found.id, name: found.name };
      else deptMap[key] = { id: undefined, name: spec.name };
    } else if (spec.name) {
      const found = deptByName.get(spec.name.toLowerCase());
      if (found) deptMap[key] = { id: found.id, name: found.name };
      else deptMap[key] = { id: undefined, name: spec.name };
    }
  }

  return deptMap;
}

async function getOrCreateDepartment(
  departmentName: string,
  departmentCode?: string
): Promise<{ id: string; name: string }> {
  const code = (departmentCode ?? departmentName.slice(0, 8))
    .toUpperCase()
    .replace(/\s+/g, "_");
  const existing =
    (await prisma.department.findUnique({ where: { code } })) ??
    (await prisma.department.findUnique({ where: { name: departmentName } }));
  if (existing) return { id: existing.id, name: existing.name };
  const created = await prisma.department.create({
    data: { name: departmentName, code, isPreset: false },
  });
  return { id: created.id, name: created.name };
}

export async function createQrEntry({
  name,
  email,
  rollNo,
  departmentId,
  departmentName,
  departmentCode,
  validDate,
  addedByName,
}: {
  name: string;
  email: string;
  rollNo?: string;
  departmentId?: string;
  departmentName?: string;
  departmentCode?: string;
  validDate: Date;
  addedByName: string;
}) {
  const dateOnly = startOfDay(validDate);

  let dept: { id?: string; name?: string } = { id: undefined, name: undefined };

  if (departmentId) {
    const found = await prisma.department.findUnique({ where: { id: departmentId } });
    if (found) dept = { id: found.id, name: found.name };
  } else if (departmentName) {
    dept = await getOrCreateDepartment(departmentName, departmentCode);
  }

  const entry = await prisma.qrEntry.create({
    data: {
      name,
      email,
      rollNo,
      departmentId: dept.id,
      departmentName: dept.name,
      validDate: dateOnly,
      addedByName,
      status: QrEntryStatus.PENDING,
    },
  });

  return entry;
}

export async function bulkCreateQrEntries({
  rows,
  addedByName,
  validDate,
}: {
  rows: {
    name: string;
    email: string;
    rollNo?: string;
    departmentName?: string;
    departmentCode?: string;
  }[];
  addedByName: string;
  validDate: Date;
}) {
  const results: { email: string; status: "created" | "duplicate" | "error"; error?: string }[] = [];

  if (rows.length === 0) return results;

  const dateOnly = startOfDay(validDate);

  const deptSpecs = rows
    .filter((r) => r.departmentName || r.departmentCode)
    .map((r) => ({ name: r.departmentName || r.departmentCode || "Unknown", code: r.departmentCode }));

  const deptMap: Record<string, { id: string; name: string }> = {};

  for (const spec of deptSpecs) {
    if (!deptMap[spec.name]) {
      deptMap[spec.name] = await getOrCreateDepartment(spec.name, spec.code);
    }
  }

  const createData = rows.map((row) => {
    const deptKey = row.departmentName || row.departmentCode || "Unknown";
    const dept = deptMap[deptKey];
    return {
      name: row.name,
      email: row.email,
      rollNo: row.rollNo,
      departmentId: dept?.id,
      departmentName: dept?.name,
      validDate: dateOnly,
      addedByName,
      status: QrEntryStatus.PENDING,
    };
  });

  try {
    await prisma.qrEntry.createMany({
      data: createData,
      skipDuplicates: true,
    });

    const created = await prisma.qrEntry.findMany({
      where: {
        email: { in: rows.map((r) => r.email) },
        validDate: dateOnly,
      },
      select: { email: true },
    });

    const createdEmails = new Set(created.map((c) => c.email));

    for (const row of rows) {
      if (createdEmails.has(row.email)) {
        results.push({ email: row.email, status: "created" });
      } else {
        results.push({ email: row.email, status: "duplicate", error: "Already exists for this date" });
      }
    }
  } catch (e: unknown) {
    const err = e as { code?: string; message?: string };
    for (const row of rows) {
      if (err?.code === "P2002") {
        results.push({ email: row.email, status: "duplicate", error: "Already exists for this date" });
      } else {
        results.push({ email: row.email, status: "error", error: err?.message ?? "Unknown error" });
      }
    }
  }

  return results;
}

export async function importQrEntries({
  rows,
  addedByName,
}: {
  rows: {
    id: string;
    name: string;
    email: string;
    rollNo?: string;
    departmentName?: string;
    departmentCode?: string;
    validDate: string;
    photoBase64?: string;
    photoMimeType?: string;
    status?: QrEntryStatus;
    scanned?: boolean;
    scannedAt?: string;
    mailSent?: boolean;
    mailSentAt?: string;
    selfieMailSentAt?: string;
  }[];
  addedByName: string;
}) {
  const results: { email: string; status: "imported" | "duplicate" | "error"; error?: string }[] = [];

  if (rows.length === 0) return results;

  const normalized = rows.map((row) => {
    const dateOnly = startOfDay(new Date(row.validDate));
    const photoBlob = row.photoBase64 ? Buffer.from(row.photoBase64, "base64") : undefined;
    return { ...row, dateOnly, photoBlob };
  });

  const wherePairs = normalized.map((r) => ({ email: r.email, validDate: r.dateOnly }));
  const existingBefore = await prisma.qrEntry.findMany({
    where: { OR: wherePairs },
    select: { email: true, validDate: true },
  });

  const keyFor = (email: string, date: Date) => `${email}::${date.toISOString()}`;
  const existingSetBefore = new Set(existingBefore.map((e) => keyFor(e.email, e.validDate)));

  const alreadyExistingRows = normalized.filter((r) => existingSetBefore.has(keyFor(r.email, r.dateOnly)));
  const candidateRows = normalized.filter((r) => !existingSetBefore.has(keyFor(r.email, r.dateOnly)));

  for (const r of alreadyExistingRows) {
    results.push({ email: r.email, status: "duplicate", error: "Already exists for this date" });
  }

  if (candidateRows.length === 0) {
    return results;
  }

  const deptMap: Record<string, { id: string; name: string }> = {};
  const deptKeysNeeded = new Set<string>();

  for (const r of candidateRows) {
    if (r.departmentName || r.departmentCode) {
      const deptKey = r.departmentName || r.departmentCode || "Unknown";
      deptKeysNeeded.add(deptKey);
    }
  }

  for (const deptKey of deptKeysNeeded) {
    try {
      deptMap[deptKey] = await getOrCreateDepartment(deptKey);
    } catch (e: unknown) {
      deptMap[deptKey] = { id: "", name: deptKey };
    }
  }

  const createManyData = candidateRows.map((r) => {
    const deptKey = r.departmentName || r.departmentCode || "Unknown";
    const dept = deptMap[deptKey];
    return {
      id: r.id,
      name: r.name,
      email: r.email,
      rollNo: r.rollNo,
      departmentId: dept?.id || undefined,
      departmentName: dept?.name ?? r.departmentName,
      validDate: r.dateOnly,
      addedByName,
      photoBlob: r.photoBlob,
      photoMimeType: r.photoMimeType || (r.photoBlob ? "image/jpeg" : undefined),
      status: r.status ?? QrEntryStatus.PENDING,
      scanned: r.scanned ?? false,
      scannedAt: r.scannedAt ? new Date(r.scannedAt) : undefined,
      mailSent: r.mailSent ?? false,
      mailSentAt: r.mailSentAt ? new Date(r.mailSentAt) : undefined,
      selfieMailSentAt: r.selfieMailSentAt ? new Date(r.selfieMailSentAt) : undefined,
    } as any;
  });

  try {
    await prisma.qrEntry.createMany({
      data: createManyData,
      skipDuplicates: true,
    });

    const allPairsAfter = normalized.map((r) => ({ email: r.email, validDate: r.dateOnly }));
    const existingAfter = await prisma.qrEntry.findMany({
      where: { OR: allPairsAfter },
      select: { email: true, validDate: true },
    });
    const existingSetAfter = new Set(existingAfter.map((e) => keyFor(e.email, e.validDate)));

    for (const r of candidateRows) {
      if (existingSetAfter.has(keyFor(r.email, r.dateOnly))) {
        results.push({ email: r.email, status: "imported" });
      } else {
        results.push({ email: r.email, status: "error", error: "Failed to create (unknown reason)" });
      }
    }
  } catch (e: unknown) {
    for (const r of candidateRows) {
      try {
        const deptKey = r.departmentName || r.departmentCode || "Unknown";
        const dept = deptMap[deptKey];
        await prisma.qrEntry.create({
          data: {
            id: r.id,
            name: r.name,
            email: r.email,
            rollNo: r.rollNo,
            departmentId: dept?.id || undefined,
            departmentName: dept?.name ?? r.departmentName,
            validDate: r.dateOnly,
            addedByName,
            photoBlob: r.photoBlob,
            photoMimeType: r.photoMimeType || (r.photoBlob ? "image/jpeg" : undefined),
            status: r.status ?? QrEntryStatus.PENDING,
            scanned: r.scanned ?? false,
            scannedAt: r.scannedAt ? new Date(r.scannedAt) : undefined,
            mailSent: r.mailSent ?? false,
            mailSentAt: r.mailSentAt ? new Date(r.mailSentAt) : undefined,
            selfieMailSentAt: r.selfieMailSentAt ? new Date(r.selfieMailSentAt) : undefined,
          },
        });
        results.push({ email: r.email, status: "imported" });
      } catch (rowErr: unknown) {
        const err = rowErr as { message?: string };
        if ((err.message ?? "").toLowerCase().includes("unique") || (err.message ?? "").toLowerCase().includes("duplicate")) {
          results.push({ email: r.email, status: "duplicate", error: err.message });
        } else {
          results.push({ email: r.email, status: "error", error: err.message ?? "Unknown error" });
        }
      }
    }
  }

  return results;
}

export async function sendSelfieMail(entryId: string) {
  const entry = await prisma.qrEntry.findUnique({ where: { id: entryId } });
  if (!entry) throw new Error("Entry not found");

  const selfieToken = createSelfieToken(entry.id);
  const selfieUrl = `${BASE_URL}/qr/selfie?token=${encodeURIComponent(selfieToken)}`;
  const { subject, html } = buildSelfieRequestEmail({
    name: entry.name,
    selfieUrl,
    validDate: entry.validDate,
  });

  await mail.sendMail({ to: entry.email, subject, html });

  await prisma.qrEntry.update({
    where: { id: entryId },
    data: { status: QrEntryStatus.SELFIE_SENT, selfieMailSentAt: new Date() },
  });
}

export async function bulkSendSelfieMails(entryIds: string[], overrideSend = false) {
  const results: { id: string; success: boolean; error?: string }[] = [];

  if (entryIds.length === 0) return results;

  const entries = await prisma.qrEntry.findMany({
    where: { id: { in: entryIds }, status: overrideSend ? undefined : QrEntryStatus.PENDING },
    select: { id: true, name: true, email: true, validDate: true },
  });

  const emailPayloads = entries.map((entry) => {
    const selfieToken = createSelfieToken(entry.id);
    const selfieUrl = `${BASE_URL}/qr/selfie?token=${encodeURIComponent(selfieToken)}`;
    const { subject, html } = buildSelfieRequestEmail({
      name: entry.name,
      selfieUrl,
      validDate: entry.validDate,
    });
    return { id: entry.id, to: entry.email, subject, html };
  });

  const batchResult = await mail.sendBatch(emailPayloads);

  const successIds = batchResult.results.filter((r) => r.success).map((r) => r.id);
  if (successIds.length > 0) {
    await prisma.qrEntry.updateMany({
      where: { id: { in: successIds } },
      data: { status: QrEntryStatus.SELFIE_SENT, selfieMailSentAt: new Date() },
    });
  }

  batchResult.results.forEach((r) =>
    results.push({ id: r.id, success: r.success, error: r.error })
  );

  const entryIdSet = new Set(entries.map((e) => e.id));
  for (const id of entryIds) {
    if (!entryIdSet.has(id)) {
      results.push({ id, success: false, error: "Entry not found or selfie not yet sent" });
    }
  }

  return results;
}

export async function handleSelfieUpload({
  selfieToken,
  imageBuffer,
}: {
  selfieToken: string;
  imageBuffer: Buffer;
}) {
  const verifyResult = verifySelfieToken(selfieToken);
  if (!verifyResult.valid || !verifyResult.entryId) {
    throw new Error(verifyResult.error === "EXPIRED" ? "Link expired" : "Invalid or tampered link");
  }
  const entry = await prisma.qrEntry.findUnique({ where: { id: verifyResult.entryId } });
  if (!entry) throw new Error("Invalid token");
  if (entry.status === QrEntryStatus.QR_SENT || entry.status === QrEntryStatus.SCANNED) {
    throw new Error("QR already issued");
  }

  const { buffer, mimeType } = await compressSelfie(imageBuffer);

  await prisma.qrEntry.update({
    where: { id: entry.id },
    data: { photoBlob: buffer as any, photoMimeType: mimeType, status: QrEntryStatus.SELFIE_DONE },
  });

  return { success: true };
}

export async function sendVipQrMail(entryId: string) {
  const entry = await prisma.qrEntry.findUnique({
    where: { id: entryId },
    include: { department: true },
  });
  if (!entry) throw new Error("Entry not found");

  const hasPhoto = !!entry.photoBlob;
  const photoBuffer = hasPhoto ? Buffer.from(entry.photoBlob as Buffer) : null;
  const photoMime = entry.photoMimeType ?? "image/jpeg";
  const photoExt = photoMime.split("/")[1] ?? "jpg";

  const qrToken = createQrTokenFromEntryId(entry.id, entry.email, format(entry.validDate, "yyyy-MM-dd"));
  const qrImageBuffer = await buildQrImageBuffer(qrToken, entry.validDate);

  const { subject, html } = buildQrPassEmail({
    name: entry.name,
    email: entry.email,
    rollNo: entry.rollNo,
    departmentName: entry.departmentName,
    validDate: entry.validDate,
    hasPhoto,
  });

  const attachments: { filename: string; content: Buffer; contentType: string; cid: string }[] = [
    { filename: "qrcode.png", content: qrImageBuffer, contentType: "image/png", cid: "qr_code" },
  ];

  if (photoBuffer) {
    attachments.push({
      filename: `photo.${photoExt}`,
      content: photoBuffer,
      contentType: photoMime,
      cid: "selfie_photo",
    });
  }

  await mail.sendMail({ to: entry.email, subject, html, attachments });

  await prisma.qrEntry.update({
    where: { id: entryId },
    data: { status: QrEntryStatus.QR_SENT, mailSent: true, mailSentAt: new Date() },
  });
}

export async function sendEntryQrMail(entryId: string) {
  const entry = await prisma.qrEntry.findUnique({
    where: { id: entryId },
    include: { department: true },
  });
  if (!entry) throw new Error("Entry not found");

  const qrToken = createQrTokenFromEntryId(entry.id, entry.email, format(entry.validDate, "yyyy-MM-dd"));

  const { subject, html } = buildEntryEmailInline({
    name: entry.name,
    email: entry.email,
    rollNo: entry.rollNo,
    departmentName: entry.departmentName,
    validDate: entry.validDate,
    qrToken,
  });

  await mail.sendMail({ to: entry.email, subject, html });

  await prisma.qrEntry.update({
    where: { id: entryId },
    data: { status: QrEntryStatus.QR_SENT, mailSent: true, mailSentAt: new Date() },
  });
}

export async function sendQrMail(entryId: string) {
  if (isVipMode) {
    return sendVipQrMail(entryId);
  }
  return sendEntryQrMail(entryId);
}

export async function bulkSendVipQrMails(entryIds: string[], overrideSend = false) {
  const results: { id: string; success: boolean; error?: string }[] = [];

  if (entryIds.length === 0) return results;

  const entries = await prisma.qrEntry.findMany({
    where: { id: { in: entryIds }, status: overrideSend ? undefined : QrEntryStatus.SELFIE_DONE },
    include: { department: true },
  });

  const emailPayloads = await Promise.all(
    entries.map(async (entry) => {
      const hasPhoto = !!entry.photoBlob;
      const photoBuffer = hasPhoto ? Buffer.from(entry.photoBlob as Buffer) : null;
      const photoMime = entry.photoMimeType ?? "image/jpeg";
      const photoExt = photoMime.split("/")[1] ?? "jpg";

      const qrToken = createQrTokenFromEntryId(entry.id, entry.email, format(entry.validDate, "yyyy-MM-dd"));
      const qrImageBuffer = await buildQrImageBuffer(qrToken, entry.validDate);

      const { subject, html } = buildQrPassEmail({
        name: entry.name,
        email: entry.email,
        rollNo: entry.rollNo,
        departmentName: entry.departmentName,
        validDate: entry.validDate,
        hasPhoto,
      });

      const attachments: { filename: string; content: Buffer; contentType: string; cid: string }[] = [
        { filename: "qrcode.png", content: qrImageBuffer, contentType: "image/png", cid: "qr_code" },
      ];

      if (photoBuffer) {
        attachments.push({
          filename: `photo.${photoExt}`,
          content: photoBuffer,
          contentType: photoMime,
          cid: "selfie_photo",
        });
      }

      return { id: entry.id, to: entry.email, subject, html, attachments };
    })
  );

  const batchResult = await mail.sendBatchWithAttachments(emailPayloads);

  const successIds = batchResult.results.filter((r) => r.success).map((r) => r.id);
  if (successIds.length > 0) {
    await prisma.qrEntry.updateMany({
      where: { id: { in: successIds } },
      data: { status: QrEntryStatus.QR_SENT, mailSent: true, mailSentAt: new Date() },
    });
  }

  batchResult.results.forEach((r) =>
    results.push({ id: r.id, success: r.success, error: r.error })
  );

  const entryIdSet = new Set(entries.map((e) => e.id));
  for (const id of entryIds) {
    if (!entryIdSet.has(id)) {
      results.push({ id, success: false, error: "Entry not found or wrong status" });
    }
  }

  return results;
}

export async function bulkSendEntryQrMails(entryIds: string[], overrideSend = false) {
  const results: { id: string; success: boolean; error?: string }[] = [];

  if (entryIds.length === 0) return results;

  const entries = await prisma.qrEntry.findMany({
    where: {
      id: { in: entryIds },
      status: overrideSend
        ? undefined
        : { in: [QrEntryStatus.SELFIE_DONE, QrEntryStatus.PENDING, QrEntryStatus.SELFIE_SENT] },
    },
    select: {
      id: true,
      name: true,
      email: true,
      rollNo: true,
      departmentName: true,
      validDate: true,
    },
  });

  const emailPayloads = entries.map((entry) => {
    const qrToken = createQrTokenFromEntryId(entry.id, entry.email, format(entry.validDate, "yyyy-MM-dd"));
    const { subject, html } = buildEntryEmailInline({
      name: entry.name,
      email: entry.email,
      rollNo: entry.rollNo,
      departmentName: entry.departmentName,
      validDate: entry.validDate,
      qrToken,
    });
    return { id: entry.id, to: entry.email, subject, html };
  });

  const batchResult = await mail.sendBatch(emailPayloads);

  const successIds = batchResult.results.filter((r) => r.success).map((r) => r.id);
  if (successIds.length > 0) {
    await prisma.qrEntry.updateMany({
      where: { id: { in: successIds } },
      data: { status: QrEntryStatus.QR_SENT, mailSent: true, mailSentAt: new Date() },
    });
  }

  batchResult.results.forEach((r) =>
    results.push({ id: r.id, success: r.success, error: r.error })
  );

  const entryIdSet = new Set(entries.map((e) => e.id));
  for (const id of entryIds) {
    if (!entryIdSet.has(id)) {
      results.push({ id, success: false, error: "Entry not found or wrong status" });
    }
  }

  return results;
}

export async function bulkSendQrMails(entryIds: string[], overrideSend = false) {
  if (isVipMode) {
    return bulkSendVipQrMails(entryIds, overrideSend);
  }
  return bulkSendEntryQrMails(entryIds, overrideSend);
}

export async function scanQrEntry({
  entryId,
  scannedById,
}: {
  entryId: string;
  scannedById: string;
}) {
  const entry = await prisma.qrEntry.findUnique({ where: { id: entryId } });
  if (!entry) return { success: false, error: "NOT_FOUND" as const };

  if (entry.status === QrEntryStatus.EXPIRED) {
    return { success: false, error: "WRONG_DATE" as const, entry };
  }

  if (entry.scanned) {
    return { success: false, error: "ALREADY_SCANNED" as const, entry, scannedAt: entry.scannedAt };
  }

  if (!isSameDay(entry.validDate, new Date())) {
    return { success: false, error: "WRONG_DATE" as const, entry };
  }

  const updated = await prisma.qrEntry.update({
    where: { id: entry.id },
    data: { scanned: true, scannedAt: new Date(), scannedById, status: QrEntryStatus.SCANNED },
  });

  return { success: true, entry: updated };
}

export async function getQrEntriesPaginated({
  date,
  page,
  pageSize,
  search,
  status,
  departmentName,
  isSuperAdmin = false,
}: {
  date: Date;
  page: number;
  pageSize: number;
  search?: string;
  status?: QrEntryStatus;
  departmentName?: string;
  isSuperAdmin?: boolean;
}) {
  type WhereClause = any;

  const base: WhereClause = {
    validDate: { gte: startOfDay(date), lte: endOfDay(date) },
  };

  if (status) base!.status = status;
  if (departmentName) base!.departmentName = departmentName;
  if (search?.trim()) {
    base!.OR = [
      { name: { contains: search, mode: "insensitive" } },
      { email: { contains: search, mode: "insensitive" } },
      { rollNo: { contains: search, mode: "insensitive" } },
      { departmentName: { contains: search, mode: "insensitive" } },
    ];
  }

  const [total, entries] = await Promise.all([
    prisma.qrEntry.count({ where: base }),
    prisma.qrEntry.findMany({
      where: base,
      select: {
        id: true,
        name: true,
        email: true,
        rollNo: true,
        departmentName: true,
        validDate: true,
        status: true,
        mailSent: true,
        mailSentAt: true,
        selfieMailSentAt: true,
        scanned: true,
        scannedAt: true,
        addedByName: true,
        createdAt: true,
        photoBlob: true,
        photoMimeType: true,
      },
      orderBy: { createdAt: "desc" },
      skip: (page - 1) * pageSize,
      take: pageSize,
    }),
  ]);

  const rows = entries.map((e) => ({
    id: e.id,
    name: e.name,
    email: e.email,
    rollNo: e.rollNo ?? null,
    departmentName: e.departmentName ?? null,
    validDate: e.validDate.toISOString(),
    status: e.status,
    mailSent: e.mailSent,
    mailSentAt: e.mailSentAt?.toISOString() ?? null,
    selfieMailSentAt: e.selfieMailSentAt?.toISOString() ?? null,
    scanned: e.scanned,
    scannedAt: e.scannedAt?.toISOString() ?? null,
    addedByName: e.addedByName ?? "",
    createdAt: e.createdAt.toISOString(),
    qrToken: isSuperAdmin ? createQrTokenFromEntryId(e.id, e.email, format(e.validDate, "yyyy-MM-dd")) : null,
    photoDataUrl: e.photoBlob
      ? `data:${e.photoMimeType};base64,${Buffer.from(e.photoBlob).toString("base64")}`
      : null,
  }));

  return { rows, total, totalPages: Math.ceil(total / pageSize) };
}

export async function getQrEntriesStats(date: Date) {
  const base = { validDate: { gte: startOfDay(date), lte: endOfDay(date) } };

  const stats = await prisma.qrEntry.groupBy({
    by: ["status"],
    where: base,
    _count: true,
  });

  const deptRows = await prisma.qrEntry.findMany({
    where: { ...base, departmentName: { not: null } },
    select: { departmentName: true },
    distinct: ["departmentName"],
    orderBy: { departmentName: "asc" },
  });

  const statsMap: Record<string, number> = {};
  for (const stat of stats) {
    statsMap[stat.status] = stat._count;
  }

  return {
    total: stats.reduce((sum, s) => sum + s._count, 0),
    scanned: statsMap[QrEntryStatus.SCANNED] ?? 0,
    qrSent: statsMap[QrEntryStatus.QR_SENT] ?? 0,
    selfieDone: statsMap[QrEntryStatus.SELFIE_DONE] ?? 0,
    pending: statsMap[QrEntryStatus.PENDING] ?? 0,
    expired: statsMap[QrEntryStatus.EXPIRED] ?? 0,
    departments: deptRows.map((d) => d.departmentName as string),
  };
}

export async function getQrEntriesForDate(date: Date) {
  return prisma.qrEntry.findMany({
    where: { validDate: { gte: startOfDay(date), lte: endOfDay(date) } },
    include: { department: true },
    orderBy: { createdAt: "desc" },
  });
}

export async function getExportDataForDate(date: Date) {
  const entries = await getQrEntriesForDate(date);
  return entries.map((e) => ({
    id: e.id,
    name: e.name,
    email: e.email,
    rollNo: e.rollNo ?? "",
    departmentName: e.departmentName ?? e.department?.name ?? "",
    departmentCode: e.department?.code ?? "",
    validDate: format(e.validDate, "yyyy-MM-dd"),
    status: e.status,
    scanned: e.scanned,
    scannedAt: e.scannedAt ? format(e.scannedAt, "yyyy-MM-dd'T'HH:mm:ssxxx") : "",
    mailSent: e.mailSent,
    mailSentAt: e.mailSentAt ? format(e.mailSentAt, "yyyy-MM-dd'T'HH:mm:ssxxx") : "",
    selfieMailSentAt: e.selfieMailSentAt ? format(e.selfieMailSentAt, "yyyy-MM-dd'T'HH:mm:ssxxx") : "",
    addedByName: e.addedByName ?? "",
    photoBase64: e.photoBlob ? Buffer.from(e.photoBlob).toString("base64") : "",
    photoMimeType: e.photoMimeType ?? "",
  }));
}