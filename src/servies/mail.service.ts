import "server-only";
import { Resend } from "resend";

function sleep(ms: number) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

let resendInstance: Resend | undefined;
function getResendInstance(): Resend {
  if (!resendInstance) {
    resendInstance = new Resend(process.env.RESEND_API_KEY || "");
  }
  return resendInstance;
}

const MAIL_FROM = process.env.MAIL_FROM || "no-reply@example.com";
const MOCK_MAIL = process.env.MOCK_MAIL === "true";
const BATCH_SIZE = 90;
const BATCH_DELAY_MS = 1000;
const ATTACHMENT_DELAY_MS = 540;

export type Attachment = {
  filename: string;
  content: Buffer | string;
  contentType?: string;
  cid?: string;
};

interface BatchEmailParams {
  id: string;
  to: string;
  subject: string;
  html: string;
  cc?: string | string[];
  bcc?: string | string[];
}

interface BatchEmailWithAttachmentParams {
  id: string;
  to: string;
  subject: string;
  html: string;
  attachments?: Attachment[];
  cc?: string | string[];
  bcc?: string | string[];
}

interface BatchResult {
  id: string;
  email: string;
  resendId?: string;
  success: boolean;
  error?: string;
}

interface BatchSendResult {
  successful: number;
  failed: number;
  results: BatchResult[];
}

export class MailService {
  static instance: MailService;
  private from: string;

  private constructor() {
    if (!MAIL_FROM) {
      throw new Error("MAIL_FROM environment variable is required");
    }
    this.from = MAIL_FROM;
  }

  static getInstance(): MailService {
    if (!MailService.instance) {
      MailService.instance = new MailService();
    }
    return MailService.instance;
  }

  async sendMail(params: {
    to: string | string[];
    subject: string;
    html: string;
    attachments?: Attachment[];
    cc?: string | string[];
    bcc?: string | string[];
    replyTo?: string;
  }): Promise<{ id?: string }> {
    const { to, subject, html, attachments, cc, bcc, replyTo } = params;

    if (MOCK_MAIL) {
      console.log("[MOCK MAIL] sendMail", { to, subject, attachments: attachments?.map(a => a.filename) });
      return { id: `mock_${Date.now()}` };
    }

    await sleep(700);

    const payload: {
      from: string;
      to: string | string[];
      subject: string;
      html: string;
      cc?: string | string[];
      bcc?: string | string[];
      reply_to?: string;
      attachments?: Array<{
        filename: string;
        content: string;
        content_type?: string;
        contentId?: string;
      }>;
    } = {
      from: this.from,
      to,
      subject,
      html,
    };

    if (cc) payload.cc = cc;
    if (bcc) payload.bcc = bcc;
    if (replyTo) payload.reply_to = replyTo;
    if (attachments && attachments.length > 0) {
      payload.attachments = attachments.map(a => ({
        filename: a.filename,
        content: Buffer.isBuffer(a.content) ? a.content.toString("base64") : a.content,
        content_type: a.contentType,
        ...(a.cid ? { contentId: a.cid } : {}),
      }));
    }

    try {
      const response = await getResendInstance().emails.send(payload as any);
      return { id: response?.data?.id };
    } catch (err) {
      console.error("Failed to send email", {
        to,
        subject,
        error: err instanceof Error ? err.message : String(err),
      });
      throw err;
    }
  }

  async sendBcc(params: {
    to: string | string[];
    bcc: string | string[];
    subject: string;
    html: string;
  }): Promise<{ id?: string }> {
    const { to, bcc, subject, html } = params;

    if (MOCK_MAIL) {
      console.log("[MOCK MAIL] sendBcc", { to, bcc, subject });
      return { id: `mock_${Date.now()}` };
    }

    try {
      const response = await getResendInstance().emails.send({
        from: this.from,
        to,
        bcc,
        subject,
        html,
      } as any);
      return { id: response?.data?.id };
    } catch (err) {
      console.error("Failed to send bcc email", { to, bcc, subject, error: err instanceof Error ? err.message : String(err) });
      throw err;
    }
  }

  async sendBatch(emails: BatchEmailParams[]): Promise<BatchSendResult> {
    const results: BatchResult[] = [];
    let successful = 0;
    let failed = 0;

    for (let i = 0; i < emails.length; i += BATCH_SIZE) {
      const batch = emails.slice(i, i + BATCH_SIZE);

      console.log(`Sending batch ${Math.floor(i / BATCH_SIZE) + 1} with ${batch.length} emails...`);

      if (MOCK_MAIL) {
        batch.forEach((email, index) => {
          console.log("[MOCK MAIL] sendBatch", { to: email.to, subject: email.subject });
          results.push({ id: email.id, email: email.to, resendId: `mock_${i}_${index}`, success: true });
          successful++;
        });
        continue;
      }

      try {
        const batchPayload = batch.map(email => ({
          from: this.from,
          to: email.to,
          subject: email.subject,
          html: email.html,
          cc: email.cc,
          bcc: email.bcc,
        }));

        const response = await getResendInstance().batch.send(batchPayload as any);

        const responseData = Array.isArray(response?.data)
          ? (response.data as Array<{ id?: string }>)
          : [];
        batch.forEach((email, index) => {
          results.push({
            id: email.id,
            email: email.to,
            resendId: responseData[index]?.id,
            success: true,
          });
          successful++;
        });
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        batch.forEach(email => {
          results.push({ id: email.id, email: email.to, success: false, error: errMsg });
          failed++;
        });
        console.error(`Failed to send batch ${Math.floor(i / BATCH_SIZE) + 1}:`, errMsg);
      }

      if (i + BATCH_SIZE < emails.length) {
        await sleep(BATCH_DELAY_MS);
      }
    }

    return { successful, failed, results };
  }

  async sendBatchWithAttachments(emails: BatchEmailWithAttachmentParams[]): Promise<BatchSendResult> {
    const results: BatchResult[] = [];
    let successful = 0;
    let failed = 0;

    for (let i = 0; i < emails.length; i++) {
      const email = emails[i];

      console.log(`Sending email ${i + 1}/${emails.length} to ${email.to} with subject "${email.subject}" and ${email.attachments?.length || 0} attachments...`);

      if (MOCK_MAIL) {
        console.log("[MOCK MAIL] sendBatchWithAttachments", { to: email.to, subject: email.subject, attachments: email.attachments?.map(a => a.filename) });
        results.push({ id: email.id, email: email.to, resendId: `mock_${i}`, success: true });
        successful++;
        continue;
      }

      try {
        const payload: {
          from: string;
          to: string;
          subject: string;
          html: string;
          cc?: string | string[];
          bcc?: string | string[];
          attachments?: Array<{
            filename: string;
            content: string | Buffer;
            content_type?: string;
            contentId?: string;
          }>;
        } = {
          from: this.from,
          to: email.to,
          subject: email.subject,
          html: email.html,
        };

        if (email.cc) payload.cc = email.cc;
        if (email.bcc) payload.bcc = email.bcc;
        if (email.attachments && email.attachments.length > 0) {
          payload.attachments = email.attachments.map(att => ({
            filename: att.filename,
            content: Buffer.isBuffer(att.content) ? att.content.toString("base64") : att.content,
            content_type: att.contentType,
            ...(att.cid ? { contentId: att.cid } : {}),
          }));
        }

        const response = await getResendInstance().emails.send(payload as any);

        results.push({ id: email.id, email: email.to, resendId: response?.data?.id, success: true });
        successful++;
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        results.push({ id: email.id, email: email.to, success: false, error: errMsg });
        failed++;
        console.error(`Failed to send email to ${email.to}:`, errMsg);
      }

      if (i < emails.length - 1) {
        await sleep(ATTACHMENT_DELAY_MS);
      }
    }

    return { successful, failed, results };
  }
}

export default MailService.getInstance();