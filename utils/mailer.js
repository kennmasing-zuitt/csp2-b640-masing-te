const nodemailer = require('nodemailer');

require('dotenv').config();

const sendWithMailgun = (to, subject, text, html) => {
    const baseUrl = process.env.MAILGUN_API_URL || 'https://api.mailgun.net';
    const auth = Buffer.from(`api:${process.env.MAILGUN_API_KEY}`).toString('base64');

    return fetch(`${baseUrl}/v3/${process.env.MAILGUN_DOMAIN}/messages`, {
        method: 'POST',
        headers: { Authorization: `Basic ${auth}` },
        body: new URLSearchParams({
            from: process.env.MAIL_FROM,
            to,
            subject,
            text,
            ...(html ? { html } : {}),
        }),
        signal: AbortSignal.timeout(10000),
    }).then((response) => {
        if (!response.ok) {
            return response.text().then((body) => {
                throw new Error(`Mailgun ${response.status}: ${body}`);
            });
        }
    });
};

const sendWithSmtp = (to, subject, text, html) => {
    const port = Number(process.env.SMTP_PORT) || 587;

    const transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: port,
        secure: port === 465,
        connectionTimeout: 10000,
        auth: process.env.SMTP_USER
            ? { user: process.env.SMTP_USER, pass: process.env.SMTP_PASS }
            : undefined,
    });

    return transporter.sendMail({
        from: process.env.MAIL_FROM || process.env.SMTP_USER,
        to,
        subject,
        text,
        html,
    });
};

module.exports.sendMail = (to, subject, text, html) => {
    let sending;

    if (process.env.MAILGUN_API_KEY && process.env.MAILGUN_DOMAIN) {
        sending = sendWithMailgun(to, subject, text, html);
    } else if (process.env.SMTP_HOST) {
        sending = sendWithSmtp(to, subject, text, html);
    } else {
        console.log(`Email to ${to} skipped: no mail service is configured`);
        return Promise.resolve();
    }

    return sending.catch((error) => console.log(`Email to ${to} failed: ${error.message}`));
};
