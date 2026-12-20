import nodemailer from "nodemailer";

const createEmailTransporter = () => {
  const emailUser = process.env.EMAIL_USER?.trim();
  const emailPass = process.env.EMAIL_PASS?.replace(/\s+/g, "");

  if (!emailUser || !emailPass) {
    throw new Error("EMAIL_USER or EMAIL_PASS is not configured");
  }

  const transporter = nodemailer.createTransport({
    host: "smtp.gmail.com",
    port: 465,
    secure: true,
    auth: {
      user: emailUser,
      pass: emailPass,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });

  return { transporter, emailUser };
};

const escapeHtml = (value = "") =>
  String(value)
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");

export const buildOtpEmailHtml = ({
  badge,
  title,
  recipientName,
  description,
  otp,
  securityNote,
}) => `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background-color:#f4f7f6;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#1f2937;">
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="background-color:#f4f7f6;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="max-width:520px;background-color:#ffffff;border-radius:16px;overflow:hidden;border:1px solid #e5e7eb;box-shadow:0 4px 16px rgba(4,68,52,0.08);">
          <!-- Header -->
          <tr>
            <td style="background-color:#044434;padding:24px 32px;text-align:left;">
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0">
                <tr>
                  <td>
                    <span style="display:inline-block;background-color:#10b981;color:#ffffff;font-weight:700;font-size:13px;padding:4px 10px;border-radius:6px;letter-spacing:0.4px;">
                      ProjectPro
                    </span>
                    <div style="color:#a7f3d0;font-size:11px;margin-top:6px;letter-spacing:0.5px;text-transform:uppercase;">
                      Management System
                    </div>
                  </td>
                  <td align="right" valign="middle">
                    <span style="display:inline-block;background-color:rgba(16,185,129,0.18);color:#ecfdf5;border:1px solid rgba(167,243,208,0.35);font-size:11px;font-weight:600;padding:5px 12px;border-radius:999px;">
                      ${escapeHtml(badge)}
                    </span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:32px;">
              <h1 style="margin:0 0 12px;font-size:22px;font-weight:700;color:#111827;">
                ${escapeHtml(title)}
              </h1>
              <p style="margin:0 0 16px;font-size:14px;line-height:1.6;color:#4b5563;">
                Hi <strong style="color:#111827;">${escapeHtml(recipientName)}</strong>,
              </p>
              <p style="margin:0 0 24px;font-size:14px;line-height:1.6;color:#4b5563;">
                ${escapeHtml(description)}
              </p>

              <!-- OTP Box -->
              <table role="presentation" width="100%" cellspacing="0" cellpadding="0" style="margin:0 0 24px;">
                <tr>
                  <td align="center" style="background-color:#ecfdf5;border:1.5px dashed #10b981;border-radius:12px;padding:20px 16px;">
                    <div style="font-size:11px;font-weight:700;text-transform:uppercase;letter-spacing:1.2px;color:#047857;margin-bottom:8px;">
                      Your Verification Code
                    </div>
                    <div style="font-size:34px;font-weight:800;letter-spacing:8px;color:#044434;font-family:'Courier New',Courier,monospace;">
                      ${escapeHtml(otp)}
                    </div>
                  </td>
                </tr>
              </table>

              <p style="margin:0 0 12px;font-size:13px;line-height:1.5;color:#6b7280;text-align:center;">
                This OTP is valid for <strong style="color:#044434;">5 minutes</strong>. Please do not share it with anyone.
              </p>

              <hr style="border:none;border-top:1px solid #f3f4f6;margin:24px 0 16px;" />

              <p style="margin:0;font-size:12px;line-height:1.6;color:#9ca3af;">
                ${escapeHtml(securityNote)}
              </p>
            </td>
          </tr>

          <!-- Footer -->
          <tr>
            <td style="background-color:#f9fafb;padding:16px 32px;border-top:1px solid #f3f4f6;text-align:center;">
              <p style="margin:0;font-size:11px;color:#9ca3af;letter-spacing:0.6px;text-transform:uppercase;">
                ProjectPro &bull; Plan &bull; Track &bull; Achieve
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
`;

/**
 * Send an email using Nodemailer.
 */
export const sendEmail = async ({ to, subject, text, html }) => {
  const { transporter, emailUser } = createEmailTransporter();

  const info = await transporter.sendMail({
    from: `"ProjectPro" <${emailUser}>`,
    to,
    subject,
    ...(text ? { text } : {}),
    html,
  });


  if (info.rejected?.length) {
    throw new Error(`Email rejected by SMTP server: ${info.rejected.join(", ")}`);
  }

  return info;
};

/**
 * Send a styled OTP verification email for registration or login.
 */
export const sendOtpEmail = async ({
  to,
  subject,
  badge,
  title,
  recipientName,
  description,
  otp,
  securityNote,
}) => {
  return sendEmail({
    to,
    subject,
    text: `Hi ${recipientName}, your ProjectPro ${badge.toLowerCase()} OTP is ${otp}. This code expires in 5 minutes.`,
    html: buildOtpEmailHtml({
      badge,
      title,
      recipientName,
      description,
      otp,
      securityNote,
    }),
  });
};
