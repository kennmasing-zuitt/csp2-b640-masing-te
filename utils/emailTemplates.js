const SHOP_URL = process.env.SHOP_URL || 'https://kennmasing-zuitt.github.io/pika-cha/';
const LOGO_URL =
    process.env.EMAIL_LOGO_URL ||
    'https://raw.githubusercontent.com/kennmasing-zuitt/pika-cha/main/src/assets/hero-bowl-light.jpg';

const escapeHtml = (value) =>
    String(value)
        .replace(/&/g, '&amp;')
        .replace(/</g, '&lt;')
        .replace(/>/g, '&gt;')
        .replace(/"/g, '&quot;')
        .replace(/'/g, '&#39;');

module.exports.welcomeEmail = (user) => {
    const firstName = escapeHtml(user.firstName);
    const email = escapeHtml(user.email);

    const subject = 'いらっしゃいませ! Irrashaimase!';

    const text = [
        'いらっしゃいませ! Irrashaimase!',
        '',
        `Hi ${user.firstName}, your Pika Cha account has been registered successfully.`,
        `You can now log in with ${user.email}.`,
        '',
        `Visit the shop: ${SHOP_URL}`,
        '',
        'Pika Cha · Matcha from Uji and Kyoto',
    ].join('\n');

    const html = `<!DOCTYPE html>
<html lang="en">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>${subject}</title>
<style>
@import url('https://fonts.googleapis.com/css2?family=Anton&family=Noto+Serif+JP:wght@900&display=swap');
</style>
</head>
<body style="margin:0;padding:0;background-color:#F3EFE4;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#F3EFE4;">
<tr>
<td align="center" style="padding:32px 16px;">
<table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#FBF9F4;border:1px solid #D9D3C4;border-radius:12px;overflow:hidden;">
<tr>
<td align="center" style="background-color:#1E3522;padding:18px 24px;">
<span style="font-family:Anton,Impact,'Arial Narrow Bold',sans-serif;font-size:30px;line-height:1;letter-spacing:0.02em;color:#F3EFE4;text-transform:uppercase;">Pika Cha</span>
<span style="font-family:'Noto Serif JP','Hiragino Mincho ProN','Yu Mincho',serif;font-size:17px;font-weight:900;line-height:1;color:#E289B3;padding-left:10px;">抹茶</span>
</td>
</tr>
<tr>
<td align="center" style="background-color:#E289B3;padding:28px 24px 0;">
<img src="${LOGO_URL}" width="280" alt="A bowl of matcha" style="display:block;width:280px;max-width:100%;height:auto;border:0;">
</td>
</tr>
<tr>
<td align="center" style="padding:32px 32px 8px;">
<p style="margin:0;font-family:'Noto Sans JP','Hiragino Sans','Yu Gothic',Meiryo,sans-serif;font-size:30px;font-weight:700;color:#345C36;">いらっしゃいませ!</p>
<p style="margin:6px 0 0;font-family:Anton,Impact,'Arial Narrow Bold',sans-serif;font-size:22px;letter-spacing:1px;color:#A3346A;text-transform:uppercase;">Irrashaimase!</p>
</td>
</tr>
<tr>
<td style="padding:16px 32px 8px;font-family:'Noto Sans JP',Helvetica,Arial,sans-serif;font-size:16px;line-height:1.6;color:#1E3522;">
<p style="margin:0 0 12px;">Hi ${firstName},</p>
<p style="margin:0 0 12px;">Your Pika Cha account has been registered successfully. You can now log in with <strong>${email}</strong>.</p>
</td>
</tr>
<tr>
<td align="center" style="padding:8px 32px 32px;">
<a href="${SHOP_URL}" style="display:inline-block;background-color:#345C36;color:#F3EFE4;font-family:Helvetica,Arial,sans-serif;font-size:16px;font-weight:700;text-decoration:none;padding:12px 28px;border-radius:999px;">Visit the shop</a>
</td>
</tr>
<tr>
<td align="center" style="background-color:#1E3522;padding:16px 24px;font-family:Helvetica,Arial,sans-serif;font-size:12px;color:#F3EFE4;">
Pika Cha · Matcha from Uji and Kyoto
</td>
</tr>
</table>
</td>
</tr>
</table>
</body>
</html>`;

    return { subject, text, html };
};
