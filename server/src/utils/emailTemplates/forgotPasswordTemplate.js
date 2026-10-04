import { renderOtpBoxes } from "./baseTemplate.js";

/**
 * Generates the forgot password / password reset email template.
 * @param {string|number} otp - OTP verification code
 * @param {string} [username] - User's name or username
 * @returns {{ subject: string, html: string }}
 */
export const forgotPasswordTemplate = (otp, username) => {
  const subject = "AreNova - Password Reset Code";
  const greetingName = username ? `<span style="color: #fb923c;">${username}</span>` : "there";

  const html = `
  <!doctype html>
  <html lang="en">
    <head>
      <meta charset="UTF-8" />
      <meta name="viewport" content="width=device-width, initial-scale=1.0" />
      <title>${subject}</title>
    </head>
    <body style="margin: 0; padding: 0; background-color: #0b0f19; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif;">
      <table width="100%" cellpadding="0" cellspacing="0" style="background-color: #0b0f19; padding: 40px 16px;">
        <tr>
          <td align="center">
            <table width="100%" style="max-width: 500px; background: #111827; border: 1px solid #1f2937; border-radius: 20px; overflow: hidden; box-shadow: 0 20px 45px rgba(0, 0, 0, 0.6);">

              <!-- Security/Reset Header -->
              <tr>
                <td style="background: linear-gradient(135deg, #e11d48 0%, #ea580c 50%, #f59e0b 100%); padding: 36px 24px; text-align: center;">
                  <div style="font-size: 40px; line-height: 1; margin-bottom: 8px;">🔐</div>
                  <h1 style="margin: 0; color: #ffffff; font-size: 26px; font-weight: 800; letter-spacing: -0.5px;">AreNova</h1>
                  <p style="margin: 6px 0 0; color: rgba(255, 255, 255, 0.88); font-size: 13px; font-weight: 500; text-transform: uppercase; letter-spacing: 1px;">Password Reset Request</p>
                </td>
              </tr>

              <!-- Content Body -->
              <tr>
                <td style="padding: 32px 28px;">
                  <p style="margin: 0 0 16px; color: #f8fafc; font-size: 17px; font-weight: 600;">
                    Hello ${greetingName}! 👋
                  </p>
                  <p style="margin: 0 0 24px; color: #94a3b8; font-size: 14px; line-height: 1.6;">
                    We received a request to reset your <strong style="color: #f1f5f9;">AreNova</strong> account password. Use the verification code below to set a new password:
                  </p>

                  <!-- OTP Digits -->
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td align="center" style="padding: 16px 0 24px;">
                        <table cellpadding="0" cellspacing="0">
                          <tr>${renderOtpBoxes(otp)}</tr>
                        </table>
                      </td>
                    </tr>
                  </table>

                  <!-- Expiration Badge -->
                  <table width="100%" cellpadding="0" cellspacing="0">
                    <tr>
                      <td align="center" style="padding-bottom: 24px;">
                        <div style="display: inline-block; background: rgba(234, 179, 8, 0.12); border: 1px solid rgba(234, 179, 8, 0.3); border-radius: 9999px; padding: 7px 18px; font-size: 13px; color: #facc15; font-weight: 500;">
                          ⏱️ Valid for <strong>5 minutes</strong>
                        </div>
                      </td>
                    </tr>
                  </table>

                  <!-- Warning Alert -->
                  <div style="background: rgba(239, 68, 68, 0.1); border: 1px solid rgba(239, 68, 68, 0.25); border-radius: 12px; padding: 14px 16px; margin-bottom: 20px;">
                    <p style="margin: 0; color: #fca5a5; font-size: 13px; line-height: 1.5;">
                      ⚠️ <strong>Security Notice:</strong> Never share this code with anyone. AreNova administrators will never ask for your OTP.
                    </p>
                  </div>

                  <p style="margin: 0; color: #64748b; font-size: 12px; line-height: 1.5; text-align: center;">
                    🔒 If you did not request a password reset, you can safely ignore this email. Your account remains secure.
                  </p>
                </td>
              </tr>

              <!-- Footer -->
              <tr>
                <td style="background: #090d16; padding: 18px 28px; border-top: 1px solid #1f2937;">
                  <table width="100%">
                    <tr>
                      <td style="color: #64748b; font-size: 12px;">
                        <strong style="color: #94a3b8;">AreNova Team</strong><br />
                        GNDEC Sports Council
                      </td>
                      <td align="right" style="color: #475569; font-size: 11px;">
                        © ${new Date().getFullYear()} AreNova
                      </td>
                    </tr>
                  </table>
                </td>
              </tr>

            </table>
            <p style="margin: 20px 0 0; font-size: 11px; color: #475569; text-align: center;">
              This is an automated notification. Please do not reply directly to this email.
            </p>
          </td>
        </tr>
      </table>
    </body>
  </html>
  `;

  return { subject, html };
};
