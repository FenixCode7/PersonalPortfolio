import nodemailer from 'nodemailer';

const escape = (s) => String(s)
  .replace(/&/g, '&amp;')
  .replace(/</g, '&lt;')
  .replace(/>/g, '&gt;')
  .replace(/"/g, '&quot;');

const isEmail = (s) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(s);

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    res.setHeader('Allow', 'POST');
    return res.status(405).json({ ok: false, error: 'Method not allowed' });
  }

  const { GMAIL_USER, GMAIL_APP_PASSWORD, CONTACT_TO } = process.env;
  if (!GMAIL_USER || !GMAIL_APP_PASSWORD) {
    return res.status(500).json({ ok: false, error: 'Mail is not set up on the server yet' });
  }

  let body = req.body || {};
  if (typeof body === 'string') {
    try { body = JSON.parse(body); } catch { body = {}; }
  }

  if (body._honey) return res.status(200).json({ ok: true });

  const name = String(body.name || '').trim().slice(0, 80);
  const email = String(body.email || '').trim().slice(0, 120);
  const message = String(body.message || '').trim().slice(0, 4000);

  if (!name || !message || !isEmail(email)) {
    return res.status(400).json({ ok: false, error: 'Please fill in your name, a valid email and a message' });
  }

  const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: { user: GMAIL_USER, pass: GMAIL_APP_PASSWORD },
  });

  try {
    await transporter.sendMail({
      from: `"Portfolio" <${GMAIL_USER}>`,
      to: CONTACT_TO || GMAIL_USER,
      replyTo: `"${name.replace(/"/g, '')}" <${email}>`,
      subject: `Portfolio: new message from ${name}`,
      text: `${message}\n\n— ${name} <${email}>`,
      html: `
        <p style="font:15px/1.6 system-ui,sans-serif;white-space:pre-wrap;margin:0 0 16px">${escape(message)}</p>
        <p style="font:13px system-ui,sans-serif;color:#666;margin:0">From ${escape(name)} &lt;${escape(email)}&gt; via your portfolio</p>
      `,
    });
    return res.status(200).json({ ok: true });
  } catch (err) {
    console.error('sendMail failed:', err.message);
    return res.status(502).json({ ok: false, error: 'Could not send right now' });
  }
}
