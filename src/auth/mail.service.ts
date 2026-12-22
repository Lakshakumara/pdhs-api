import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as nodemailer from 'nodemailer';
import mjml from 'mjml';
import type { Transporter } from 'nodemailer';

export interface PasswordResetEmailOptions {
  to: string;
  fullName: string;
  resetUrl: string;
  expiresMinutes: number;
}

/**
 * Sends password-reset email via Gmail SMTP (nodemailer).
 *
 * Env (all optional — without SMTP_HOST the service falls back to
 * logging the reset link to the console so local dev keeps working):
 *   SMTP_HOST=smtp.gmail.com
 *   SMTP_PORT=465
 *   SMTP_USER=you@gmail.com
 *   SMTP_PASSWORD=<Google App Password>   // requires 2-Step Verification
 *   SMTP_FROM="BIOMED-MS <you@gmail.com>"
 *   APP_URL=http://localhost:4200         // public origin for reset links
 */
@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private transporter: Transporter | null = null;
  private from: string;

  constructor(private config: ConfigService) {
    const host = this.config.get<string>('SMTP_HOST');
    const user = this.config.get<string>('SMTP_USER');
    const pass = this.config.get<string>('SMTP_PASSWORD');
    const port = Number(this.config.get<string>('SMTP_PORT') ?? 465);
    this.from =
      this.config.get<string>('SMTP_FROM') ??
      (user ? `BIOMED-MS <${user}>` : 'BIOMED-MS <noreply@localhost>');

    if (host && user && pass) {
      this.transporter = nodemailer.createTransport({
        host,
        port,
        secure: port === 465,
        auth: { user, pass },
      });
      this.logger.log(`Mail transport ready: ${host}:${port} as ${user}`);
    } else {
      this.logger.warn(
        'SMTP_HOST/SMTP_USER/SMTP_PASSWORD not set — password reset links will be logged to the console only.',
      );
    }
  }

  async sendPasswordResetEmail(opts: PasswordResetEmailOptions): Promise<void> {
    const html = await this.renderPasswordResetTemplate(opts);
    const text = [
      `Hello ${opts.fullName},`,
      '',
      'Reset your BIOMED-MS password using this link (valid for ' +
        `${opts.expiresMinutes} minutes):`,
      opts.resetUrl,
      '',
      'If you did not request this, you can safely ignore this email.',
    ].join('\n');

    if (!this.transporter) {
      // Dev fallback — no SMTP configured.
      console.log(
        `[DEV] Password reset for ${opts.to}: ${opts.resetUrl} (expires in ${opts.expiresMinutes}m)`,
      );
      return;
    }

    try {
      await this.transporter.sendMail({
        from: this.from,
        to: opts.to,
        subject: 'Reset your BIOMED-MS password',
        text,
        html,
      });
      this.logger.log(`Password reset email sent to ${opts.to}`);
    } catch (err) {
      // Never block the reset flow on mail failure — log loudly instead
      // so ops can see it; the token is still valid in the DB.
      this.logger.error(
        `Failed to send password reset email to ${opts.to}`,
        err instanceof Error ? err.stack : String(err),
      );
      console.log(
        `[DEV] Mail failed — password reset for ${opts.to}: ${opts.resetUrl}`,
      );
    }
  }

  /** Compiles the branded MJML template to responsive HTML. */
  private async renderPasswordResetTemplate(
    opts: PasswordResetEmailOptions,
  ): Promise<string> {
    const escape = (s: string) =>
      s
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;');

    const source = `
<mjml>
  <mj-head>
    <mj-title>Reset your BIOMED-MS password</mj-title>
    <mj-preview>Secure password reset link — valid for ${opts.expiresMinutes} minutes.</mj-preview>
  </mj-head>
  <mj-body background-color="#f4f4f5">
    <mj-section background-color="#ffffff" padding="32px 24px" border-radius="12px">
      <mj-column>
        <mj-image
          width="48px"
          src="https://upload.wikimedia.org/wikipedia/commons/5/5f/Emblem_of_Sri_Lanka.svg"
          alt="Emblem"
          padding-bottom="8px"
        />
        <mj-text
          font-size="20px"
          font-weight="700"
          color="#065f46"
          font-family="Helvetica, Arial, sans-serif"
          padding-bottom="4px"
        >
          BIOMED-MS
        </mj-text>
        <mj-text
          font-size="14px"
          color="#52525b"
          font-family="Helvetica, Arial, sans-serif"
          padding-bottom="16px"
        >
          Provincial Directorate of Health Services
        </mj-text>

        <mj-text
          font-size="18px"
          font-weight="700"
          color="#18181b"
          font-family="Helvetica, Arial, sans-serif"
          padding-bottom="12px"
        >
          Reset your password
        </mj-text>
        <mj-text font-size="14px" color="#3f3f46" font-family="Helvetica, Arial, sans-serif" padding-bottom="8px">
          Hello ${escape(opts.fullName)},
        </mj-text>
        <mj-text font-size="14px" color="#3f3f46" font-family="Helvetica, Arial, sans-serif" padding-bottom="20px">
          We received a request to reset the password for your BIOMED-MS account.
          Click the button below to choose a new password. This link expires in
          <strong>${opts.expiresMinutes} minutes</strong>.
        </mj-text>

        <mj-button
          href="${escape(opts.resetUrl)}"
          background-color="#059669"
          color="#ffffff"
          font-size="14px"
          font-weight="700"
          font-family="Helvetica, Arial, sans-serif"
          inner-padding="14px 28px"
          border-radius="10px"
          align="left"
        >
          Set new password
        </mj-button>

        <mj-text
          font-size="12px"
          color="#71717a"
          font-family="Helvetica, Arial, sans-serif"
          padding-top="24px"
          padding-bottom="4px"
        >
          If the button doesn't work, copy this link into your browser:
        </mj-text>
        <mj-text font-size="12px" color="#059669" font-family="Helvetica, Arial, sans-serif" padding-bottom="16px">
          ${escape(opts.resetUrl)}
        </mj-text>
        <mj-text font-size="12px" color="#a1a1aa" font-family="Helvetica, Arial, sans-serif">
          If you did not request this reset, you can safely ignore this email —
          your password will not change.
        </mj-text>
      </mj-column>
    </mj-section>
    <mj-section padding="16px 24px">
      <mj-column>
        <mj-text font-size="11px" color="#a1a1aa" font-family="Helvetica, Arial, sans-serif" align="center">
          &copy; 2026 BIOMED-MS Pilot v1.0 — Biomedical Equipment Management System
        </mj-text>
      </mj-column>
    </mj-section>
  </mj-body>
</mjml>`;

    return (await mjml(source)).html;
  }
}
