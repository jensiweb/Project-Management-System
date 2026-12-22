import nodemailer from "nodemailer";

export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    console.log("📧 Starting email sending...");

    const smtpUser = process.env.BREVO_SMTP_USER?.trim();
    const smtpKey = process.env.BREVO_SMTP_KEY?.trim();
    const senderEmail = process.env.EMAIL_USER?.trim();

    if (!smtpUser || !smtpKey || !senderEmail) {
      throw new Error("Brevo SMTP credentials or sender email missing");
    }

    const transporter = nodemailer.createTransport({
      host: "smtp-relay.brevo.com",
      port: 587,
      secure: false, // port 587 upgrades with STARTTLS
      requireTLS: true,
      auth: {
        user: "c9be6a001@smtp-brevo.com",
        pass: "xsmtpsib-88cff4bad9770aee2e6791bf5a53eb4b335fcbd5751ada23e7f3a525357df784-tgEiYLSZuuTnrtxl",
      },
    });

    console.log("🔌 Checking Brevo SMTP connection...");

    await transporter.verify();

    console.log("✅ Brevo SMTP connection successful");

    const info = await transporter.sendMail({
      from: `Global LLP<jensipatel0404@gmail.com>`,
      to,
      subject,
      ...(text ? { text } : {}),
      html,
    });

    console.log("✅ Email sent successfully");
    console.log("Message ID:", info.messageId);
    console.log("Recipient:", to);

    return info;
  } catch (error) {
    console.error("❌ Email sending failed!");
    console.error("Error code:", error.code);
    console.error("Error message:", error.message);

    throw error;
  }
};

export const sendOtpEmail = async ({
  to,
  subject,
  badge,
  recipientName,
  otp,
}) => {
  try {
    console.log("🔐 Preparing OTP email...");
    console.log("Recipient:", to);

    const result = await sendEmail({
      to,
      subject,
      text: `Hello ${recipientName},

Your ProjectPro ${badge.toLowerCase()} OTP is: ${otp}

This OTP is valid for 5 minutes.

Please do not share this OTP with anyone.

Thank you,
ProjectPro Team`,
    });

    console.log("✅ OTP email sent successfully");

    return result;
  } catch (error) {
    console.error("❌ OTP email failed:", error.message);
    throw error;
  }
};
