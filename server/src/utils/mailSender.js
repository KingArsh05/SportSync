import nodemailer from "nodemailer";
import { getEmailTemplate, EMAIL_PURPOSES } from "./emailTemplates/index.js";

const transporter = nodemailer.createTransport({
  host: "smtp.gmail.com",
  port: 465,
  secure: true,
  pool: true,
  maxConnections: 5,
  maxMessages: 100,
  auth: {
    user: process.env.EMAIL_USER?.trim(),
    pass: process.env.EMAIL_PASS?.replace(/\s+/g, ""),
  },
  tls: {
    rejectUnauthorized: false,
  },
  connectionTimeout: 10000,
  greetingTimeout: 10000,
  socketTimeout: 10000,
});

transporter.verify((err) => {
  if (err) {
    console.error("❌ Email Server Error:", err.message);
  } else {
    console.log("✅ Email Server Ready");
  }
});

export const mailSender = async (
  username,
  email,
  otp,
  purpose = "registration"
) => {
  if (!email) {
    throw new Error("RECIPIENT_EMAIL_REQUIRED");
  }

  if (!otp) {
    throw new Error("OTP_REQUIRED");
  }

  try {
    const { subject, html } = getEmailTemplate(purpose, otp, username);

    const info = await transporter.sendMail({
      from: `"AreNova" <${process.env.EMAIL_USER}>`,
      to: email,
      subject,
      html,
    });

    console.log(
      `✅ [AreNova Mail] Sent to ${email} (purpose: ${purpose}) | ID: ${info.messageId}`
    );
    return info;
  } catch (err) {
    console.error(`❌ [AreNova Mail] Failed for ${email}:`, err.message);
    throw new Error("EMAIL_SEND_FAILED");
  }
};

export { EMAIL_PURPOSES };
