import { Injectable, Logger } from '@nestjs/common';
import { Resend } from 'resend';

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private resend: Resend;

  constructor() {
    this.resend = new Resend(process.env.RESEND_API_KEY || 're_placeholder');
  }

  async sendOtp(email: string, code: string): Promise<void> {
    this.logger.log(`📧 SENDING EMAIL OTP TO: ${email} | CODE: ${code}`);

    const fromEmail = process.env.RESEND_FROM_EMAIL || 'onboarding@resend.dev';
    try {
      await this.resend.emails.send({
        from: fromEmail,
        to: email,
        subject: 'SIAKAD - Kode OTP Verifikasi Anda',
        html: `
          <div style="font-family: sans-serif; padding: 20px; max-width: 600px; margin: 0 auto; border: 1px solid #eee; border-radius: 10px;">
            <h2 style="color: #3b82f6; text-align: center;">Verifikasi Kode OTP</h2>
            <p>Halo,</p>
            <p>Kami menerima permintaan untuk mereset kata sandi akun Anda. Gunakan kode OTP di bawah ini untuk melanjutkan:</p>
            <div style="text-align: center; margin: 30px 0;">
              <span style="font-size: 32px; font-weight: bold; letter-spacing: 5px; color: #1e3a8a; background: #eff6ff; padding: 10px 20px; border-radius: 5px; border: 1px dashed #3b82f6;">${code}</span>
            </div>
            <p>Kode ini berlaku selama 10 menit. Jika Anda tidak merasa melakukan permintaan ini, silakan abaikan email ini.</p>
            <hr style="border: 0; border-top: 1px solid #eee; margin: 20px 0;">
            <p style="font-size: 12px; color: #666; text-align: center;">SIAKAD Universitas Terpadu - Sistem Informasi Akademik</p>
          </div>
        `,
      });
      this.logger.log(`✔ Email OTP sent successfully via Resend to ${email}`);
    } catch (error) {
      this.logger.error(`❌ Failed to send email OTP via Resend:`, error);
    }
  }
}
