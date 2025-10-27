import nodemailer from 'nodemailer';

const host = process.env.MAILTRAP_HOST ?? 'sandbox.smtp.mailtrap.io';
const port = process.env.MAILTRAP_PORT ? Number(process.env.MAILTRAP_PORT) : 2525;
const user = process.env.MAILTRAP_USER ?? '482df1895e5b8f';
const pass = process.env.MAILTRAP_PASS ?? '50226dafce293a';

export const mailer = nodemailer.createTransport({ host, port, auth: { user, pass } });

export async function sendMail(to: string, subject: string, html: string): Promise<void> {
  await mailer.sendMail({ from: 'no-reply@odgdelivery.local', to, subject, html });
}


