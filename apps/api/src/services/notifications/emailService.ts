import nodemailer from "nodemailer";
import { env } from "../../config/env.js";

const transporter = nodemailer.createTransport({
  host: env.SMTP_HOST,
  port: parseInt(env.SMTP_PORT),
  auth: {
    user: env.SMTP_USER,
    pass: env.SMTP_PASS
  }
});

export const emailService = {
  sendEmail: async (to: string, subject: string, text: string, html?: string): Promise<boolean> => {
    try {
      await transporter.sendMail({
        from: '"SafeVision AI" <safety@safevision.ai>',
        to,
        subject,
        text,
        html
      });
      return true;
    } catch (err: any) {
      console.error(`❌ Email transport failed to ${to}:`, err.message);
      return false;
    }
  }
};
