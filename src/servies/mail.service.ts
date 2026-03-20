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
const BATCH_SIZE = 90;
const BATCH_DELAY_MS = 1000;
const ATTACHMENT_DELAY_MS = 540;

type Attachment = {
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

    await sleep(700);

    const payload: {
      from: string;
      to: string | string[];
      subject: string;
      html: string;
      cc?: string | string[];
      bcc?: string | string[];
      reply_to?: string;
      attachments?: Array<{ filename: string; content: string | Buffer; type?: string }>;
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
        content: a.content,
        type: a.contentType,
        ...(a.cid ? { content_id: a.cid, inline: true } : {}),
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

        if (response?.data && Array.isArray(response.data)) {
          const responseData = response.data as Array<{ id?: string }>;
          batch.forEach((email, index) => {
            const resendId = responseData[index]?.id;
            results.push({
              id: email.id,
              email: email.to,
              resendId: resendId,
              success: true,
            });
            successful++;
          });
        } else {
          batch.forEach(email => {
            results.push({
              id: email.id,
              email: email.to,
              success: false,
              error: "Invalid response from Resend",
            });
            failed++;
          });
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        batch.forEach(email => {
          results.push({
            id: email.id,
            email: email.to,
            success: false,
            error: errMsg,
          });
          failed++;
        });
        console.error(`Failed to send batch ${Math.floor(i / BATCH_SIZE) + 1}:`, errMsg);
      }

      if (i + BATCH_SIZE < emails.length) {
        await sleep(BATCH_DELAY_MS);
      }
    }

    return {
      successful,
      failed,
      results,
    };
  }

  async sendBatchWithAttachments(emails: BatchEmailWithAttachmentParams[]): Promise<BatchSendResult> {
    const results: BatchResult[] = [];
    let successful = 0;
    let failed = 0;

    for (let i = 0; i < emails.length; i++) {
      const email = emails[i];

      try {
        const payload: {
          from: string;
          to: string;
          subject: string;
          html: string;
          cc?: string | string[];
          bcc?: string | string[];
          attachments?: Array<{ filename: string; content: string | Buffer; type?: string }>;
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
            content: att.content,
            type: att.contentType,
            ...(att.cid ? { content_id: att.cid, inline: true } : {}),
          }));
        }

        const response = await getResendInstance().emails.send(payload as any);

        if (response?.data?.id) {
          results.push({
            id: email.id,
            email: email.to,
            resendId: response.data.id,
            success: true,
          });
          successful++;
        } else {
          results.push({
            id: email.id,
            email: email.to,
            success: false,
            error: "Invalid response from Resend",
          });
          failed++;
        }
      } catch (err) {
        const errMsg = err instanceof Error ? err.message : String(err);
        results.push({
          id: email.id,
          email: email.to,
          success: false,
          error: errMsg,
        });
        failed++;
        console.error(`Failed to send email to ${email.to}:`, errMsg);
      }

      if (i < emails.length - 1) {
        await sleep(ATTACHMENT_DELAY_MS);
      }
    }

    return {
      successful,
      failed,
      results,
    };
  }
}

export default MailService.getInstance();