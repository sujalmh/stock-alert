import nodemailer, { Transporter } from 'nodemailer';
import { config } from '../config.js';

let transporterPromise: Promise<Transporter> | null = null;

async function createTransport(): Promise<Transporter> {
    if (config.smtp.host && config.smtp.user && config.smtp.pass && config.smtp.port) {
        return nodemailer.createTransport({
            host: config.smtp.host,
            port: config.smtp.port,
            secure: config.smtp.port === 465,
            auth: { user: config.smtp.user, pass: config.smtp.pass }
        });
    }
    // Dev fallback: Ethereal
    const testAcc = await nodemailer.createTestAccount();
    const transport = nodemailer.createTransport({
        host: 'smtp.ethereal.email',
        port: 587,
        secure: false,
        auth: { user: testAcc.user, pass: testAcc.pass }
    });
    console.log('Ethereal email account created:', testAcc.user);
    return transport;
}

async function getTransporter() {
    if (!transporterPromise) transporterPromise = createTransport();
    return transporterPromise;
}

export async function sendAlertEmail(to: string, subject: string, html: string) {
    const transporter = await getTransporter();
    const info = await transporter.sendMail({
        from: config.smtp.from,
        to,
        subject,
        html
    });
    const preview = nodemailer.getTestMessageUrl(info);
    if (preview) console.log('Ethereal preview URL:', preview);
}
