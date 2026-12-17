const nodemailer = require("nodemailer");
const { readNotificationSettingsRaw } = require("./notificationStore");

function escapeHtml(value) {
  return String(value ?? "")
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}

function collectRecipients(settings) {
  const list = [
    settings?.primaryGmail,
    settings?.secondaryEmail,
    settings?.thirdEmail,
  ]
    .map((e) => (typeof e === "string" ? e.trim().toLowerCase() : ""))
    .filter(Boolean);

  return Array.from(new Set(list));
}

function resolveSmtpCredentials(settings) {
  const user = (
    settings?.senderGmail ||
    process.env.GMAIL_USER ||
    process.env.SMTP_USER ||
    settings?.primaryGmail ||
    ""
  ).trim();

  const pass = (
    settings?.smtpPass ||
    process.env.GMAIL_APP_PASSWORD ||
    process.env.SMTP_PASS ||
    ""
  ).trim();

  return { user, pass };
}

function createMailerTransport(user, pass) {
  const timeoutOptions = {
    connectionTimeout: 10000,
    greetingTimeout: 10000,
    socketTimeout: 15000,
  };

  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user, pass },
      ...timeoutOptions,
    });
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
    ...timeoutOptions,
  });
}

async function sendOrderNotificationEmail(order) {
  const settings = await readNotificationSettingsRaw();
  if (!settings.enabled) {
    return { sent: false, reason: "Email notifications are disabled." };
  }

  const recipients = collectRecipients(settings);
  if (recipients.length === 0) {
    return {
      sent: false,
      reason: "No notification Gmail address is configured.",
    };
  }

  const { user, pass } = resolveSmtpCredentials(settings);
  if (!user || !pass) {
    return {
      sent: false,
      reason:
        "Gmail sender credentials (Sender Gmail & App Password) are not configured.",
    };
  }

  const transporter = createMailerTransport(user, pass);
  const serviceName = order.serviceTitle || order.serviceId || "Service Order";
  const subject = `New Service Order #${order.id} — ${serviceName} (${order.fullName})`;

  const text = [
    `New Client Service Order #${order.id}`,
    `----------------------------------------`,
    `Client Name : ${order.fullName}`,
    `Client Email: ${order.email}`,
    `Phone       : ${order.phone || "Not provided"}`,
    `Service     : ${serviceName}`,
    `Budget      : ${order.budget}`,
    `Timeline    : ${order.timeline}`,
    `Status      : New Order`,
    ``,
    `Project Brief:`,
    `${order.brief}`,
    ``,
    `Submitted at: ${new Date(order.createdAt || Date.now()).toLocaleString()}`,
  ].join("\n");

  const html = `
    <div style="font-family: Inter, -apple-system, BlinkMacSystemFont, 'Segoe UI', sans-serif; background:#f3f6ff; padding:24px; color:#16162c;">
      <div style="max-width:600px; margin:0 auto; background:#ffffff; border-radius:16px; border:1px solid #dce1f5; overflow:hidden;">
        <div style="background:#15172a; color:#f0eefd; padding:20px 24px;">
          <div style="font-size:11px; font-weight:700; letter-spacing:0.1em; text-transform:uppercase; color:#f49f77;">
            Triga Technology • New Order Alert
          </div>
          <h1 style="margin:6px 0 0; font-size:20px; font-weight:800;">
            Order #${escapeHtml(order.id)} — ${escapeHtml(serviceName)}
          </h1>
        </div>
        <div style="padding:24px; font-size:14px; line-height:1.6;">
          <table style="width:100%; border-collapse:collapse; margin-bottom:16px;">
            <tr>
              <td style="padding:6px 0; color:#5e668c; width:130px; font-weight:600;">Client Name</td>
              <td style="padding:6px 0; font-weight:700;">${escapeHtml(order.fullName)}</td>
            </tr>
            <tr>
              <td style="padding:6px 0; color:#5e668c; font-weight:600;">Email</td>
              <td style="padding:6px 0;"><a href="mailto:${escapeHtml(order.email)}" style="color:#2251a8; font-weight:600;">${escapeHtml(order.email)}</a></td>
            </tr>
            <tr>
              <td style="padding:6px 0; color:#5e668c; font-weight:600;">Phone</td>
              <td style="padding:6px 0;">${escapeHtml(order.phone || "Not provided")}</td>
            </tr>
            <tr>
              <td style="padding:6px 0; color:#5e668c; font-weight:600;">Service</td>
              <td style="padding:6px 0; font-weight:700;">${escapeHtml(serviceName)}</td>
            </tr>
            <tr>
              <td style="padding:6px 0; color:#5e668c; font-weight:600;">Budget</td>
              <td style="padding:6px 0;">${escapeHtml(order.budget)}</td>
            </tr>
            <tr>
              <td style="padding:6px 0; color:#5e668c; font-weight:600;">Timeline</td>
              <td style="padding:6px 0;">${escapeHtml(order.timeline)}</td>
            </tr>
          </table>

          <div style="background:#f8f9ff; border:1px solid #dcdff7; border-radius:12px; padding:14px 16px;">
            <div style="font-size:11px; font-weight:700; text-transform:uppercase; letter-spacing:0.06em; color:#5e668c; margin-bottom:6px;">
              Project Brief / Message
            </div>
            <div style="white-space:pre-wrap; color:#16162c;">${escapeHtml(order.brief)}</div>
          </div>
        </div>
      </div>
    </div>
  `;

  const info = await transporter.sendMail({
    from: `"Triga Technology Orders" <${user}>`,
    to: recipients.join(", "),
    replyTo: order.email,
    subject,
    text,
    html,
  });

  return {
    sent: true,
    recipients,
    messageId: info.messageId,
  };
}

async function sendTestNotificationEmail() {
  const settings = await readNotificationSettingsRaw();
  const recipients = collectRecipients(settings);
  if (recipients.length === 0) {
    const err = new Error("Please save your primary Gmail address first.");
    err.status = 400;
    throw err;
  }

  const { user, pass } = resolveSmtpCredentials(settings);
  if (!user || !pass) {
    const err = new Error(
      "Please set your Sender Gmail and Gmail App Password before sending a test email."
    );
    err.status = 400;
    throw err;
  }

  const transporter = createMailerTransport(user, pass);
  const info = await transporter.sendMail({
    from: `"Triga Technology Orders" <${user}>`,
    to: recipients.join(", "),
    subject: "Triga Technology — Order Email Notification Test",
    text: `Your order email notifications are configured and working.\n\nRecipients: ${recipients.join(", ")}`,
    html: `<div style="font-family:Inter,sans-serif;padding:20px;background:#f3f6ff;"><div style="max-width:520px;margin:0 auto;background:#fff;border-radius:14px;padding:24px;border:1px solid #dcdff7;"><h2 style="margin:0 0 8px;color:#15172a;">Order Email Notifications Active</h2><p style="margin:0;color:#4a5173;font-size:14px;">Test notification succeeded. Client order submissions will be delivered to:</p><p style="margin:12px 0 0;font-weight:700;color:#15172a;">${escapeHtml(recipients.join(", "))}</p></div></div>`,
  });

  return {
    sent: true,
    recipients,
    messageId: info.messageId,
  };
}

module.exports = {
  collectRecipients,
  resolveSmtpCredentials,
  sendOrderNotificationEmail,
  sendTestNotificationEmail,
};
