import { registrationTemplate } from "./registrationTemplate.js";
import { forgotPasswordTemplate } from "./forgotPasswordTemplate.js";

export const EMAIL_PURPOSES = Object.freeze({
  REGISTRATION: "registration",
  FORGOT_PASSWORD: "forgot_password",
  EMAIL_UPDATE: "email_update",
});

export const getEmailTemplate = (purpose, otp, username) => {
  const normalizedPurpose = String(purpose || "").toLowerCase().trim();

  switch (normalizedPurpose) {
    case EMAIL_PURPOSES.REGISTRATION:
      return registrationTemplate(otp, username);

    case EMAIL_PURPOSES.FORGOT_PASSWORD:
      return forgotPasswordTemplate(otp, username);

    case EMAIL_PURPOSES.EMAIL_UPDATE:
    case "emailupdate":
      return {
        subject: "AreNova - Verify Your Official College Email Update",
        html: `
        <!doctype html>
        <html lang="en">
          <head>
            <meta charset="UTF-8" />
            <title>AreNova - Email Update Verification</title>
          </head>
          <body style="margin: 0; padding: 0; background-color: #0b0f19; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
            <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0b0f19; padding: 40px 16px;">
              <tr>
                <td align="center">
                  <table width="100%" style="max-width: 500px; background: #111827; border: 1px solid #1f2937; border-radius: 20px; overflow: hidden;">
                    <tr>
                      <td style="background: linear-gradient(135deg, #0284c7 0%, #2563eb 100%); padding: 32px 24px; text-align: center;">
                        <h1 style="margin: 0; color: #ffffff; font-size: 24px; font-weight: 800;">AreNova</h1>
                        <p style="margin: 4px 0 0; color: rgba(255, 255, 255, 0.9); font-size: 13px; text-transform: uppercase; letter-spacing: 1px;">Sports Management Platform</p>
                      </td>
                    </tr>
                    <tr>
                      <td style="padding: 28px;">
                        <p style="margin: 0 0 16px; color: #f8fafc; font-size: 16px; font-weight: 600;">
                          Hello, ${username || "Athlete"}! 👋
                        </p>
                        <p style="margin: 0 0 20px; color: #94a3b8; font-size: 14px; line-height: 1.6;">
                          We received a request to update and verify your official college email on AreNova. Use the 6-digit one-time code below to complete verification:
                        </p>
                        <div style="background: #0f172a; border: 1px dashed #38bdf8; border-radius: 12px; padding: 18px; text-align: center; margin-bottom: 24px;">
                          <span style="font-family: monospace; font-size: 32px; font-weight: 800; letter-spacing: 8px; color: #38bdf8;">${otp}</span>
                        </div>
                        <p style="margin: 0; color: #64748b; font-size: 12px; line-height: 1.5;">
                          This code will expire in 5 minutes. If you did not request this email update, please secure your account immediately.
                        </p>
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>
            </table>
          </body>
        </html>
        `,
      };

    default:
      console.warn(`[AreNova Mail] Unknown purpose "${purpose}", defaulting to registration template.`);
      return registrationTemplate(otp, username);
  }
};

export { registrationTemplate, forgotPasswordTemplate };
