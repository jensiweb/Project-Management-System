// Node 18+ (built-in fetch). No nodemailer needed.
// .env: BREVO_API_KEY=xkeysib-...   EMAIL_USER=your-verified-sender@example.com

export const sendEmail = async ({ to, subject, text, html }) => {
  try {
    console.log("📧 Starting email sending...");

    const apiKey =
      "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";
    const senderEmail = "jensipatel0404@gmail.com";

    if (!apiKey || !senderEmail) {
      throw new Error("Brevo API key or sender email missing");
    }

    const response = await fetch("https://api.brevo.com/v3/smtp/email", {
      method: "POST",
      headers: {
        accept: "application/json",
        "content-type": "application/json",
        "api-key": apiKey,
      },
      body: JSON.stringify({
        sender: { name: "Global LLP", email: senderEmail },
        to: (Array.isArray(to) ? to : [to]).map((email) => ({ email })),
        subject,
        ...(text ? { textContent: text } : {}),
        ...(html ? { htmlContent: html } : {}),
      }),
      signal: AbortSignal.timeout(15000),
    });

    const data = await response.json().catch(() => ({}));

    if (!response.ok) {
      const error = new Error(
        data.message || `Brevo API error ${response.status}`
      );
      error.code = data.code || response.status;
      throw error;
    }

    console.log("✅ Email accepted by Brevo");
    console.log("Message ID:", data.messageId);
    console.log("Recipient:", to);

    return data;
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
